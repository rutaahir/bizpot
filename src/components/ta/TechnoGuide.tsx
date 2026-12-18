import React, { useCallback, useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import {
  ArrowRight,
  Check,
  Clock,
  Cloud,
  Code2,
  Copy,
  ExternalLink,
  Headset,
  Mail,
  MapPin,
  MessageCircle,
  Palette,
  Phone,
  RotateCcw,
  ShoppingBag,
  Smartphone,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { TECHNO_GUIDE_CONFIG } from '../../config/techno-guide.config';

type TabId = 'contact' | 'address' | 'tech';
type PresenterState = 'HIDDEN_PRE' | 'ENTERING' | 'PLAYING' | 'EXITING' | 'FAB_ONLY' | 'PANEL_OPEN';

declare global {
  interface Window {
    replayTechnoGuide?: () => void;
  }
}

export const TechnoGuide: React.FC = () => {
  if (!TECHNO_GUIDE_CONFIG.enabled) return null;

  const [mounted, setMounted] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [state, setState] = useState<PresenterState>('HIDDEN_PRE');
  const [fabVisible, setFabVisible] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [captionText, setCaptionText] = useState('');
  const [activeTab, setActiveTab] = useState<TabId>('contact');
  const [addressOpenedOnce, setAddressOpenedOnce] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const [tooltipVisible, setTooltipVisible] = useState(false);

  const presenterWrapRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const fabRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const tabIndicatorRef = useRef<HTMLSpanElement>(null);
  const tabRefs = useRef<Record<TabId, HTMLButtonElement | null>>({
    contact: null,
    address: null,
    tech: null,
  });

  const gsapCtxRef = useRef<gsap.Context | null>(null);
  const fabIdleTweensRef = useRef<gsap.core.Tween[]>([]);
  const safetyTimerRef = useRef<number | null>(null);
  const frameHandleRef = useRef<number | null>(null);
  const pointTriggeredRef = useRef(false);
  const reducedMotionRef = useRef(false);

  // Pre-allocated offscreen keying buffers (zero GC per frame)
  const keyBufRef = useRef<{
    w: number;
    h: number;
    visited: Uint8Array;
    stack: Int32Array;
  } | null>(null);

  const clearSafetyTimer = useCallback(() => {
    if (safetyTimerRef.current) {
      window.clearTimeout(safetyTimerRef.current);
      safetyTimerRef.current = null;
    }
  }, []);

  const stopFrameLoop = useCallback(() => {
    const vid = videoRef.current as (HTMLVideoElement & { cancelVideoFrameCallback?: (id: number) => void }) | null;
    if (frameHandleRef.current !== null) {
      if (vid && typeof vid.cancelVideoFrameCallback === 'function') {
        try {
          vid.cancelVideoFrameCallback(frameHandleRef.current);
        } catch {
          window.cancelAnimationFrame(frameHandleRef.current);
        }
      } else {
        window.cancelAnimationFrame(frameHandleRef.current);
      }
      frameHandleRef.current = null;
    }
  }, []);

  const unloadVideo = useCallback(() => {
    stopFrameLoop();
    const vid = videoRef.current;
    if (vid) {
      try {
        vid.pause();
        vid.removeAttribute('src');
        vid.load();
      } catch {
        // ignore cleanup errors
      }
    }
  }, [stopFrameLoop]);

  const startFabIdle = useCallback(() => {
    fabIdleTweensRef.current.forEach((tw) => tw.kill());
    fabIdleTweensRef.current = [];
    if (reducedMotionRef.current || !fabRef.current) return;
    fabIdleTweensRef.current.push(
      gsap.to(fabRef.current, { y: -5, duration: 1.7, repeat: -1, yoyo: true, ease: 'sine.inOut' }),
      gsap.to(fabRef.current, {
        rotation: 8,
        duration: 0.12,
        repeat: 3,
        yoyo: true,
        repeatDelay: 7.8,
        ease: 'power1.inOut',
      })
    );
  }, []);

  const stopFabIdle = useCallback(() => {
    fabIdleTweensRef.current.forEach((tw) => tw.kill());
    fabIdleTweensRef.current = [];
  }, []);

  const markSeen = useCallback(() => {
    try {
      window.sessionStorage.setItem(TECHNO_GUIDE_CONFIG.storageKey, '1');
    } catch {
      // ignore
    }
  }, []);

  const finishToFabOnly = useCallback(
    (immediate = false) => {
      clearSafetyTimer();
      markSeen();
      setAutoplayBlocked(false);

      const finalize = () => {
        unloadVideo();
        setState('FAB_ONLY');
        setFabVisible(true);
        window.requestAnimationFrame(() => {
          if (fabRef.current && !reducedMotionRef.current) {
            gsap.set(fabRef.current, { scale: 1, rotation: 0, opacity: 1 });
            startFabIdle();
          }
        });
      };

      if (immediate || reducedMotionRef.current || !presenterWrapRef.current) {
        finalize();
        return;
      }

      setState('EXITING');
      gsap.to(presenterWrapRef.current, {
        xPercent: 115,
        y: 28,
        opacity: 0,
        duration: TECHNO_GUIDE_CONFIG.timings.exitSec,
        ease: 'power3.in',
        onComplete: finalize,
      });
    },
    [clearSafetyTimer, markSeen, startFabIdle, unloadVideo]
  );

  /**
   * Real-time border flood-fill + green-halo despill on the cropped center of the 16:9 video.
   * Keeps his white t-shirt 100% opaque while making the exterior white studio background transparent.
   */
  const renderKeyedFrame = useCallback(() => {
    const vid = videoRef.current;
    const canvas = canvasRef.current;
    if (!vid || !canvas || vid.paused || vid.ended || vid.readyState < 2) return;

    const vw = vid.videoWidth;
    const vh = vid.videoHeight;
    if (!vw || !vh) return;

    const pw = canvas.width;
    const ph = canvas.height;
    const ctx = canvas.getContext('2d', { willReadFrequently: true });
    if (!ctx) return;

    // Crop center 32% of 16:9 frame where the boy stands
    const sx = Math.round(vw * 0.34);
    const sw = Math.round(vw * 0.32);
    ctx.drawImage(vid, sx, 0, sw, vh, 0, 0, pw, ph);

    const img = ctx.getImageData(0, 0, pw, ph);
    const data = img.data;
    const total = pw * ph;

    if (!keyBufRef.current || keyBufRef.current.w !== pw || keyBufRef.current.h !== ph) {
      keyBufRef.current = {
        w: pw,
        h: ph,
        visited: new Uint8Array(total),
        stack: new Int32Array(total),
      };
    }
    const { visited, stack } = keyBufRef.current;
    visited.fill(0);

    let sp = 0;
    const isBg = (idx4: number) => {
      const r = data[idx4];
      const g = data[idx4 + 1];
      const b = data[idx4 + 2];
      const max = r > g ? (r > b ? r : b) : g > b ? g : b;
      const min = r < g ? (r < b ? r : b) : g < b ? g : b;
      return r >= 236 && g >= 236 && b >= 236 && max - min < 28;
    };

    // Seed all 4 borders
    for (let x = 0; x < pw; x++) {
      const top = x;
      if (isBg(top * 4)) {
        visited[top] = 1;
        stack[sp++] = top;
      }
      const bot = (ph - 1) * pw + x;
      if (!visited[bot] && isBg(bot * 4)) {
        visited[bot] = 1;
        stack[sp++] = bot;
      }
    }
    for (let y = 0; y < ph; y++) {
      const left = y * pw;
      if (!visited[left] && isBg(left * 4)) {
        visited[left] = 1;
        stack[sp++] = left;
      }
      const right = y * pw + (pw - 1);
      if (!visited[right] && isBg(right * 4)) {
        visited[right] = 1;
        stack[sp++] = right;
      }
    }

    // Flood-fill exterior white pixels to alpha 0
    while (sp > 0) {
      const p = stack[--sp];
      data[p * 4 + 3] = 0;
      const x = p % pw;
      const y = (p - x) / pw;

      if (x > 0) {
        const n = p - 1;
        if (!visited[n] && isBg(n * 4)) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (x < pw - 1) {
        const n = p + 1;
        if (!visited[n] && isBg(n * 4)) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y > 0) {
        const n = p - pw;
        if (!visited[n] && isBg(n * 4)) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
      if (y < ph - 1) {
        const n = p + pw;
        if (!visited[n] && isBg(n * 4)) {
          visited[n] = 1;
          stack[sp++] = n;
        }
      }
    }

    // Edge despill + subtle 1px anti-halo feather
    for (let y = 1; y < ph - 1; y++) {
      for (let x = 1; x < pw - 1; x++) {
        const p = y * pw + x;
        if (visited[p]) continue;
        if (visited[p - 1] || visited[p + 1] || visited[p - pw] || visited[p + pw]) {
          const i4 = p * 4;
          const r = data[i4];
          let g = data[i4 + 1];
          const b = data[i4 + 2];
          if (g > r && g > b) {
            g = Math.min(g, ((r + b) * 0.52) | 0);
            data[i4 + 1] = g;
          }
          const lum = (r + g + b) / 3;
          if (lum > 224) {
            data[i4 + 3] = Math.max(0, Math.min(255, ((244 - lum) * 12) | 0));
          }
        }
      }
    }

    ctx.putImageData(img, 0, 0);
  }, []);

  const updateCaptionsAndPoint = useCallback(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const t = vid.currentTime;

    // Select active caption cue and reveal with smooth typewriter slice
    let activeCue = TECHNO_GUIDE_CONFIG.captions[0];
    let nextAt = TECHNO_GUIDE_CONFIG.durationSeconds;
    for (let i = 0; i < TECHNO_GUIDE_CONFIG.captions.length; i++) {
      if (t >= TECHNO_GUIDE_CONFIG.captions[i].at) {
        activeCue = TECHNO_GUIDE_CONFIG.captions[i];
        nextAt = TECHNO_GUIDE_CONFIG.captions[i + 1]?.at ?? TECHNO_GUIDE_CONFIG.durationSeconds;
      }
    }
    if (reducedMotionRef.current) {
      setCaptionText(activeCue.text);
    } else {
      const span = Math.max(0.6, Math.min(1.3, (nextAt - activeCue.at) * 0.65));
      const progress = Math.max(0, Math.min(1, (t - activeCue.at) / span));
      const chars = Math.max(1, Math.ceil(activeCue.text.length * progress));
      setCaptionText(activeCue.text.slice(0, chars));
    }

    // Reveal FAB at POINT_AT_SECONDS
    if (!pointTriggeredRef.current && t >= TECHNO_GUIDE_CONFIG.pointAtSeconds) {
      pointTriggeredRef.current = true;
      setFabVisible(true);
      window.requestAnimationFrame(() => {
        if (fabRef.current && !reducedMotionRef.current) {
          gsap.fromTo(
            fabRef.current,
            { scale: 0, rotation: -90, opacity: 0 },
            { scale: 1, rotation: 0, opacity: 1, duration: 0.58, ease: 'elastic.out(1, 0.55)' }
          );
        }
      });
    }
  }, []);

  const startPresenter = useCallback(
    async (withSoundRequested = true) => {
      clearSafetyTimer();
      stopFrameLoop();
      stopFabIdle();
      pointTriggeredRef.current = false;
      setFabVisible(false);
      setCaptionText(TECHNO_GUIDE_CONFIG.captions[0].text);
      setState('ENTERING');

      const vid = videoRef.current;
      if (!vid) {
        console.error('[TechnoGuide] Video element missing; falling back to FAB-only.');
        finishToFabOnly(true);
        return;
      }

      vid.src = TECHNO_GUIDE_CONFIG.videoSrc;
      vid.currentTime = 0;

      const storedMuted = (() => {
        try {
          return window.localStorage.getItem(TECHNO_GUIDE_CONFIG.muteStorageKey) === '1';
        } catch {
          return false;
        }
      })();

      const wantSound = withSoundRequested && !storedMuted && !reducedMotionRef.current;
      vid.muted = !wantSound;
      setIsMuted(vid.muted);

      // Entrance slide-in
      window.requestAnimationFrame(() => {
        if (presenterWrapRef.current) {
          gsapCtxRef.current?.revert();
          gsapCtxRef.current = gsap.context(() => {
            if (reducedMotionRef.current) {
              gsap.fromTo(presenterWrapRef.current, { opacity: 0 }, { opacity: 1, duration: 0.35 });
            } else {
              gsap.fromTo(
                presenterWrapRef.current,
                { xPercent: 120, opacity: 0 },
                { xPercent: 0, opacity: 1, duration: TECHNO_GUIDE_CONFIG.timings.enterSec, ease: 'back.out(1.4)' }
              );
            }
          });
        }
      });

      const scheduleNextFrame = () => {
        const v = videoRef.current as (HTMLVideoElement & {
          requestVideoFrameCallback?: (cb: () => void) => number;
        }) | null;
        if (!v || v.ended || v.paused) return;

        const tick = () => {
          renderKeyedFrame();
          updateCaptionsAndPoint();
          scheduleNextFrame();
        };

        if (typeof v.requestVideoFrameCallback === 'function') {
          frameHandleRef.current = v.requestVideoFrameCallback(tick);
        } else {
          frameHandleRef.current = window.requestAnimationFrame(tick);
        }
      };

      try {
        await vid.play();
        setAutoplayBlocked(false);
        setState('PLAYING');
        scheduleNextFrame();
      } catch (err) {
        if (wantSound) {
          // Autoplay with sound blocked -> play muted + show "Tap to hear Techno"
          try {
            vid.muted = true;
            setIsMuted(true);
            setAutoplayBlocked(true);
            await vid.play();
            setState('PLAYING');
            scheduleNextFrame();
          } catch (err2) {
            console.error('[TechnoGuide] Video playback failed:', TECHNO_GUIDE_CONFIG.videoSrc, err2);
            finishToFabOnly(true);
            return;
          }
        } else {
          console.error('[TechnoGuide] Video playback failed:', TECHNO_GUIDE_CONFIG.videoSrc, err);
          finishToFabOnly(true);
          return;
        }
      }

      // Safety timer = duration + 1s
      const dur = Number.isFinite(vid.duration) && vid.duration > 1 ? vid.duration : TECHNO_GUIDE_CONFIG.durationSeconds;
      safetyTimerRef.current = window.setTimeout(() => {
        finishToFabOnly(false);
      }, (dur + 1) * 1000);
    },
    [clearSafetyTimer, finishToFabOnly, renderKeyedFrame, stopFabIdle, stopFrameLoop, updateCaptionsAndPoint]
  );

  // First real user gesture restarts muted video from 0:00 WITH sound
  useEffect(() => {
    if (!autoplayBlocked || state !== 'PLAYING') return;
    const restartWithSound = () => {
      const vid = videoRef.current;
      if (!vid) return;
      setAutoplayBlocked(false);
      vid.currentTime = 0;
      vid.muted = false;
      vid.volume = 0.9;
      setIsMuted(false);
      pointTriggeredRef.current = false;
      setFabVisible(false);
      vid.play().catch(() => {
        // ignore if gesture wasn't accepted
      });
    };

    window.addEventListener('pointerdown', restartWithSound, { once: true, passive: true });
    window.addEventListener('keydown', restartWithSound, { once: true, passive: true });
    window.addEventListener('touchend', restartWithSound, { once: true, passive: true });
    return () => {
      window.removeEventListener('pointerdown', restartWithSound);
      window.removeEventListener('keydown', restartWithSound);
      window.removeEventListener('touchend', restartWithSound);
    };
  }, [autoplayBlocked, state]);

  // Mount & session trigger
  useEffect(() => {
    if (typeof window === 'undefined') return;
    setMounted(true);
    setIsMobile(window.innerWidth < 768);
    reducedMotionRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const onResize = () => setIsMobile(window.innerWidth < 768);
    window.addEventListener('resize', onResize);

    window.replayTechnoGuide = () => {
      void startPresenter(true);
    };

    let started = false;
    const triggerStart = () => {
      if (started) return;
      started = true;
      void startPresenter(true);
    };

    let loadTimer = 0;
    const onLoad = () => {
      loadTimer = window.setTimeout(triggerStart, TECHNO_GUIDE_CONFIG.timings.loadDelayMs);
    };
    if (document.readyState === 'complete') {
      onLoad();
    } else {
      window.addEventListener('load', onLoad, { once: true });
    }
    const hardTimer = window.setTimeout(triggerStart, TECHNO_GUIDE_CONFIG.timings.hardFallbackMs);

    return () => {
      window.clearTimeout(loadTimer);
      window.clearTimeout(hardTimer);
      window.removeEventListener('load', onLoad);
      window.removeEventListener('resize', onResize);
      clearSafetyTimer();
      stopFabIdle();
      unloadVideo();
      gsapCtxRef.current?.revert();
      delete window.replayTechnoGuide;
    };
  }, [clearSafetyTimer, startFabIdle, startPresenter, stopFabIdle, unloadVideo]);

  // Pause video & idle tweens when tab is hidden, resume on return
  useEffect(() => {
    if (!mounted) return;
    const onVis = () => {
      const vid = videoRef.current;
      if (document.hidden) {
        if (vid && state === 'PLAYING' && !vid.paused) vid.pause();
        fabIdleTweensRef.current.forEach((tw) => tw.pause());
      } else {
        if (vid && state === 'PLAYING' && vid.paused && !vid.ended) {
          vid.play().catch(() => {});
        }
        fabIdleTweensRef.current.forEach((tw) => tw.resume());
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [mounted, state]);

  const openPanel = useCallback(() => {
    setState('PANEL_OPEN');
    window.requestAnimationFrame(() => {
      if (panelRef.current && !reducedMotionRef.current) {
        gsap.fromTo(
          panelRef.current,
          { scale: 0.85, opacity: 0, y: 20, transformOrigin: 'bottom right' },
          { scale: 1, opacity: 1, y: 0, duration: 0.35, ease: 'back.out(1.4)' }
        );
      }
      closeBtnRef.current?.focus();
    });
  }, []);

  const closePanel = useCallback(() => {
    setState('FAB_ONLY');
    setFabVisible(true);
    window.requestAnimationFrame(() => {
      startFabIdle();
      fabRef.current?.focus();
    });
  }, [startFabIdle]);

  useEffect(() => {
    if (state !== 'PANEL_OPEN') return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closePanel();
    };
    const onClickOut = (e: MouseEvent) => {
      if (panelRef.current && !panelRef.current.contains(e.target as Node) && !fabRef.current?.contains(e.target as Node)) {
        closePanel();
      }
    };
    document.addEventListener('keydown', onKey);
    document.addEventListener('mousedown', onClickOut);
    return () => {
      document.removeEventListener('keydown', onKey);
      document.removeEventListener('mousedown', onClickOut);
    };
  }, [state, closePanel]);

  useEffect(() => {
    if (state !== 'PANEL_OPEN') return;
    if (activeTab === 'address') setAddressOpenedOnce(true);

    const btn = tabRefs.current[activeTab];
    const ind = tabIndicatorRef.current;
    if (btn && ind) {
      gsap.to(ind, {
        x: btn.offsetLeft,
        width: btn.offsetWidth,
        duration: reducedMotionRef.current ? 0 : 0.28,
        ease: 'power3.out',
      });
    }

    if (panelRef.current && !reducedMotionRef.current) {
      const items = panelRef.current.querySelectorAll('[data-tab-item]');
      if (items.length) {
        gsap.fromTo(
          items,
          { y: 12, opacity: 0 },
          { y: 0, opacity: 1, stagger: 0.05, duration: 0.26, ease: 'power2.out', clearProps: 'transform' }
        );
      }
    }
  }, [activeTab, state]);

  const toggleMute = () => {
    const vid = videoRef.current;
    if (!vid) return;
    const next = !isMuted;
    vid.muted = next;
    vid.volume = 0.9;
    setIsMuted(next);
    setAutoplayBlocked(false);
    try {
      window.localStorage.setItem(TECHNO_GUIDE_CONFIG.muteStorageKey, next ? '1' : '0');
    } catch {
      // ignore
    }
  };

  const handleCopy = async (key: string, val: string) => {
    try {
      await navigator.clipboard.writeText(val);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // ignore
    }
  };

  const handleTabKeyDown = (e: React.KeyboardEvent, idx: number) => {
    const order: TabId[] = ['contact', 'address', 'tech'];
    if (e.key === 'ArrowRight') {
      const next = order[(idx + 1) % order.length];
      setActiveTab(next);
      tabRefs.current[next]?.focus();
    } else if (e.key === 'ArrowLeft') {
      const prev = order[(idx - 1 + order.length) % order.length];
      setActiveTab(prev);
      tabRefs.current[prev]?.focus();
    }
  };

  if (!mounted) return null;

  const presenterActive = state === 'ENTERING' || state === 'PLAYING' || state === 'EXITING';
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(TECHNO_GUIDE_CONFIG.address)}`;
  const waUrl = `https://wa.me/${TECHNO_GUIDE_CONFIG.whatsappNumber}?text=${encodeURIComponent(TECHNO_GUIDE_CONFIG.whatsappPrefill)}`;

  return (
    <div className="fixed bottom-0 right-0 z-[45] pointer-events-none flex flex-col items-end print:hidden pb-[env(safe-area-inset-bottom)] pr-[env(safe-area-inset-right)]">
      {/* Hidden video element driving audio + real-time canvas keying */}
      <video
        ref={videoRef}
        preload="metadata"
        playsInline
        aria-hidden="true"
        onEnded={() => finishToFabOnly(false)}
        onError={(e) => {
          console.error('[TechnoGuide] Video failed to load:', TECHNO_GUIDE_CONFIG.videoSrc, e.currentTarget.error);
          finishToFabOnly(true);
        }}
        className="hidden"
      />

      {/* CONTACT HUB PANEL */}
      {state === 'PANEL_OPEN' && (
        <div
          ref={panelRef}
          id="techno-guide-hub"
          role="dialog"
          aria-modal="false"
          aria-label="TechnoAdviser Contact & Information Hub"
          className="pointer-events-auto mb-3 mr-4 sm:mr-6 w-[calc(100vw-2rem)] sm:w-[380px] max-h-[75vh] rounded-[24px] bg-white/95 backdrop-blur-xl border border-[#F26A1B]/20 shadow-[0_28px_65px_-12px_rgba(15,27,77,0.3)] flex flex-col overflow-hidden"
        >
          <div className="bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] px-5 py-4 text-white flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-white/85">
                {TECHNO_GUIDE_CONFIG.characterName} · Digital Guide
              </p>
              <h3 className="text-base font-extrabold leading-tight">Let’s Build Together</h3>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => void startPresenter(true)}
                className="px-2.5 py-1.5 rounded-full bg-white/20 hover:bg-white/30 text-[11px] font-bold flex items-center gap-1 transition-colors cursor-pointer"
              >
                <RotateCcw className="w-3 h-3" />
                <span>Watch welcome again</span>
              </button>
              <button
                ref={closeBtnRef}
                type="button"
                onClick={closePanel}
                aria-label="Close contact panel"
                className="w-8 h-8 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors active:scale-95 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div
            role="tablist"
            aria-label="Contact Hub Tabs"
            className="relative grid grid-cols-3 bg-[#FFF4EC] border-b border-[#F26A1B]/15 text-xs font-bold text-[#0F1B4D]"
          >
            {(
              [
                { id: 'contact', label: 'Contact' },
                { id: 'address', label: 'Address' },
                { id: 'tech', label: 'Technologies' },
              ] as const
            ).map((t, idx) => (
              <button
                key={t.id}
                ref={(el) => {
                  tabRefs.current[t.id] = el;
                }}
                type="button"
                role="tab"
                id={`tg-tab-${t.id}`}
                aria-selected={activeTab === t.id}
                aria-controls={`tg-panel-${t.id}`}
                tabIndex={activeTab === t.id ? 0 : -1}
                onClick={() => setActiveTab(t.id)}
                onKeyDown={(e) => handleTabKeyDown(e, idx)}
                className={`py-3 text-center transition-colors cursor-pointer ${
                  activeTab === t.id ? 'text-[#F26A1B]' : 'text-[#0F1B4D]/70 hover:text-[#0F1B4D]'
                }`}
              >
                {t.label}
              </button>
            ))}
            <span
              ref={tabIndicatorRef}
              aria-hidden="true"
              className="absolute bottom-0 left-0 h-[3px] bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] rounded-t-full"
              style={{ width: '33.33%' }}
            />
          </div>

          <div className="p-4 overflow-y-auto flex-1 space-y-3 bg-gradient-to-b from-white to-[#FFF9F4]">
            {activeTab === 'contact' && (
              <div role="tabpanel" id="tg-panel-contact" aria-labelledby="tg-tab-contact" className="space-y-2.5">
                <div
                  data-tab-item
                  className="group rounded-2xl bg-[#FFF4EC]/80 border border-[#F26A1B]/15 p-3 flex items-center justify-between gap-2 hover:border-[#F26A1B]/45 transition-colors"
                >
                  <a href={`tel:${TECHNO_GUIDE_CONFIG.phoneRaw}`} className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white flex items-center justify-center shrink-0 group-hover:rotate-12 transition-transform">
                      <Phone className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#F26A1B]">Call Now</p>
                      <p className="text-sm font-extrabold text-[#0F1B4D] truncate">{TECHNO_GUIDE_CONFIG.phoneDisplay}</p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('phone', TECHNO_GUIDE_CONFIG.phoneDisplay)}
                    aria-label="Copy phone number"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#0F1B4D]/10 text-[#0F1B4D] hover:text-[#F26A1B] text-[11px] font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                  >
                    {copiedKey === 'phone' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'phone' ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                <div
                  data-tab-item
                  className="group rounded-2xl bg-[#FFF4EC]/80 border border-[#F26A1B]/15 p-3 flex items-center justify-between gap-2 hover:border-[#F26A1B]/45 transition-colors"
                >
                  <a href={waUrl} target="_blank" rel="noopener noreferrer" className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-[#0F1B4D] text-white flex items-center justify-center shrink-0 group-hover:scale-105 transition-transform">
                      <MessageCircle className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#F26A1B]">WhatsApp</p>
                      <p className="text-sm font-extrabold text-[#0F1B4D] truncate">{TECHNO_GUIDE_CONFIG.phoneDisplay}</p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('wa', TECHNO_GUIDE_CONFIG.phoneDisplay)}
                    aria-label="Copy WhatsApp number"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#0F1B4D]/10 text-[#0F1B4D] hover:text-[#F26A1B] text-[11px] font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                  >
                    {copiedKey === 'wa' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'wa' ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                <div
                  data-tab-item
                  className="group rounded-2xl bg-[#FFF4EC]/80 border border-[#F26A1B]/15 p-3 flex items-center justify-between gap-2 hover:border-[#F26A1B]/45 transition-colors"
                >
                  <a href={`mailto:${TECHNO_GUIDE_CONFIG.email}`} className="flex items-center gap-3 min-w-0">
                    <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white flex items-center justify-center shrink-0 group-hover:-rotate-6 transition-transform">
                      <Mail className="w-4 h-4" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-[#F26A1B]">Email Us</p>
                      <p className="text-sm font-extrabold text-[#0F1B4D] truncate">{TECHNO_GUIDE_CONFIG.email}</p>
                    </div>
                  </a>
                  <button
                    type="button"
                    onClick={() => handleCopy('email', TECHNO_GUIDE_CONFIG.email)}
                    aria-label="Copy email address"
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-[#0F1B4D]/10 text-[#0F1B4D] hover:text-[#F26A1B] text-[11px] font-bold flex items-center gap-1 cursor-pointer active:scale-95"
                  >
                    {copiedKey === 'email' ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
                    <span>{copiedKey === 'email' ? 'Copied!' : 'Copy'}</span>
                  </button>
                </div>

                <div data-tab-item className="flex items-center gap-2 px-2 py-1 text-xs font-semibold text-[#0F1B4D]/75">
                  <Clock className="w-3.5 h-3.5 text-[#F26A1B] shrink-0" />
                  <span>{TECHNO_GUIDE_CONFIG.workingHours}</span>
                </div>

                <a
                  data-tab-item
                  href={TECHNO_GUIDE_CONFIG.quoteHref}
                  onClick={closePanel}
                  className="w-full py-3 rounded-2xl bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-sm font-extrabold flex items-center justify-center gap-2 shadow-[0_12px_24px_-6px_rgba(242,106,27,0.5)] hover:brightness-105 active:scale-[0.96] transition-all"
                >
                  <span>Get Free Quote</span>
                  <ArrowRight className="w-4 h-4" />
                </a>
              </div>
            )}

            {activeTab === 'address' && (
              <div role="tabpanel" id="tg-panel-address" aria-labelledby="tg-tab-address" className="space-y-3">
                <div data-tab-item className="rounded-2xl bg-[#FFF4EC] border border-[#F26A1B]/15 p-3.5 space-y-1.5">
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-[#F26A1B] shrink-0" />
                    <h4 className="text-sm font-extrabold text-[#0F1B4D]">{TECHNO_GUIDE_CONFIG.companyName}</h4>
                  </div>
                  <p className="text-xs text-[#0F1B4D]/80 leading-relaxed pl-6">{TECHNO_GUIDE_CONFIG.address}</p>
                </div>

                <div
                  data-tab-item
                  className="relative h-36 rounded-2xl overflow-hidden border border-[#F26A1B]/20 bg-[#FFF4EC] flex items-center justify-center"
                >
                  {addressOpenedOnce ? (
                    <iframe
                      title="TechnoAdviser Office Location"
                      loading="lazy"
                      src={`https://maps.google.com/maps?q=${encodeURIComponent(TECHNO_GUIDE_CONFIG.address)}&t=&z=14&ie=UTF8&iwloc=&output=embed`}
                      className="w-full h-full border-0"
                    />
                  ) : (
                    <div className="relative flex flex-col items-center">
                      <span className="w-10 h-10 rounded-full bg-[#F26A1B]/25 animate-ping absolute" />
                      <MapPin className="w-7 h-7 text-[#F26A1B] relative z-10" />
                    </div>
                  )}
                </div>

                <a
                  data-tab-item
                  href={mapsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 rounded-2xl bg-[#0F1B4D] text-white text-xs font-bold flex items-center justify-center gap-2 hover:bg-[#192A70] active:scale-[0.96] transition-all"
                >
                  <span>Get Directions</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            )}

            {activeTab === 'tech' && (
              <div role="tabpanel" id="tg-panel-tech" aria-labelledby="tg-tab-tech" className="space-y-3">
                {TECHNO_GUIDE_CONFIG.technologies.map((grp) => (
                  <div key={grp.group} data-tab-item className="space-y-1.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-widest text-[#F26A1B]">{grp.group}</p>
                    <div className="flex flex-wrap gap-1.5">
                      {grp.items.map((item) => {
                        const Icon =
                          item.icon === 'mobile'
                            ? Smartphone
                            : item.icon === 'shop'
                            ? ShoppingBag
                            : item.icon === 'cloud'
                            ? Cloud
                            : item.icon === 'design'
                            ? Palette
                            : Code2;
                        return (
                          <span
                            key={item.name}
                            className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-xl bg-white border border-[#0F1B4D]/10 text-[11px] font-bold text-[#0F1B4D] shadow-xs hover:-translate-y-0.5 hover:border-[#F26A1B] hover:shadow-[0_6px_14px_-4px_rgba(242,106,27,0.3)] transition-all"
                          >
                            <Icon className="w-3 h-3 text-[#F26A1B]" />
                            <span>{item.name}</span>
                          </span>
                        );
                      })}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="px-4 py-2.5 bg-[#FFF4EC]/70 border-t border-[#F26A1B]/15 flex items-center justify-between">
            <span className="text-[10px] font-bold text-[#0F1B4D]/65">Connect with us</span>
            <div className="flex items-center gap-2">
              {TECHNO_GUIDE_CONFIG.socials.map((soc) => (
                <a
                  key={soc.name}
                  href={soc.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={soc.name}
                  className="w-7 h-7 rounded-full bg-white border border-[#0F1B4D]/10 text-[#0F1B4D] hover:bg-[#F26A1B] hover:text-white hover:scale-110 transition-all flex items-center justify-center text-[11px] font-extrabold"
                >
                  {soc.kind === 'linkedin' ? 'in' : soc.kind === 'facebook' ? 'f' : soc.kind === 'instagram' ? 'ig' : '𝕏'}
                </a>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* LIVE CAPTION BUBBLE WHILE VIDEO PRESENTER PLAYS */}
      {presenterActive && captionText && (
        <div
          aria-live="polite"
          className="pointer-events-auto relative z-40 mr-6 mb-2 max-w-[280px] rounded-2xl bg-white/95 backdrop-blur-md border border-[#F26A1B]/25 shadow-[0_18px_40px_-10px_rgba(15,27,77,0.22)] px-4 py-3 text-left"
        >
          <div className="flex items-start justify-between gap-2">
            <div className="space-y-1">
              <p className="text-xs font-extrabold text-[#0F1B4D] leading-snug">{captionText}</p>
              {autoplayBlocked && (
                <button
                  type="button"
                  onClick={toggleMute}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#FFF4EC] text-[#F26A1B] text-[10px] font-extrabold animate-pulse cursor-pointer"
                >
                  <Volume2 className="w-3 h-3" />
                  <span>Tap to hear Techno</span>
                </button>
              )}
            </div>
            <button
              type="button"
              onClick={toggleMute}
              aria-label={isMuted ? 'Unmute Techno' : 'Mute Techno'}
              className="w-9 h-9 rounded-full bg-[#FFF4EC] text-[#F26A1B] hover:bg-[#F26A1B] hover:text-white flex items-center justify-center shrink-0 transition-colors cursor-pointer"
            >
              {isMuted ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
            </button>
          </div>
          <span
            aria-hidden="true"
            className="absolute -bottom-2 right-12 w-4 h-4 bg-white border-r border-b border-[#F26A1B]/25 rotate-45"
          />
        </div>
      )}

      {/* BOTTOM-RIGHT ROW: FAB + VIDEO PRESENTER CANVAS */}
      <div className="relative flex items-end justify-end">
        {/* 64px Floating Action Button */}
        {(fabVisible || state === 'FAB_ONLY' || state === 'PANEL_OPEN') && (
          <div className={`relative flex items-center mb-6 ${presenterActive ? 'mr-3' : 'mr-6'}`}>
            {tooltipVisible && state === 'FAB_ONLY' && (
              <div className="mr-2 px-3 py-1.5 rounded-xl bg-[#0F1B4D] text-white text-xs font-bold whitespace-nowrap shadow-lg">
                {TECHNO_GUIDE_CONFIG.tooltip}
              </div>
            )}
            <button
              ref={fabRef}
              type="button"
              onClick={() => (state === 'PANEL_OPEN' ? closePanel() : openPanel())}
              onMouseEnter={() => setTooltipVisible(true)}
              onMouseLeave={() => setTooltipVisible(false)}
              aria-label="Open contact details"
              aria-expanded={state === 'PANEL_OPEN'}
              aria-controls="techno-guide-hub"
              className="pointer-events-auto relative w-16 h-16 rounded-full bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white ring-4 ring-white/90 shadow-[0_18px_36px_-6px_rgba(15,27,77,0.45)] flex items-center justify-center active:scale-[0.94] transition-transform cursor-pointer focus:outline-none focus-visible:ring-4 focus-visible:ring-[#0F1B4D]/40"
            >
              <span
                aria-hidden="true"
                className="absolute inset-0 rounded-full border-2 border-[#FF8A3D] animate-ping opacity-40"
              />
              <Headset className="w-7 h-7 relative z-10" />
            </button>
          </div>
        )}

        {/* TRANSPARENT VIDEO PRESENTER CANVAS */}
        {presenterActive && (
          <div
            ref={presenterWrapRef}
            className="pointer-events-auto relative mr-4 sm:mr-6 flex items-end justify-center"
            style={{
              height: isMobile ? '300px' : '420px',
              width: isMobile ? '172px' : '240px',
            }}
          >
            {/* Skip / Close button */}
            <button
              type="button"
              onClick={() => finishToFabOnly(false)}
              aria-label="Skip intro video"
              className="absolute top-1 right-1 z-30 w-11 h-11 rounded-full bg-white/85 hover:bg-white text-[#0F1B4D] shadow-md flex items-center justify-center transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Ground shadow ellipse */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1 w-28 h-5 rounded-full bg-[#0F1B4D]/20 blur-sm"
            />

            <canvas
              ref={canvasRef}
              width={240}
              height={420}
              onClick={() => openPanel()}
              aria-hidden="true"
              className="w-full h-full object-contain cursor-pointer"
              style={{
                filter:
                  'drop-shadow(0 0 6px rgba(255,255,255,0.92)) drop-shadow(0 16px 26px rgba(15,27,77,0.28))',
              }}
            />
          </div>
        )}
      </div>
    </div>
  );
};

export default TechnoGuide;
