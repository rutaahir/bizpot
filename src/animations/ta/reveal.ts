import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

/**
 * EFFECT 7 + Global Motion Helpers:
 * - Image clip-path reveal + inner scale 1.3 -> 1 scrubbed
 * - Background decorative parallax drift & slow rotation on scroll
 * - Custom cursor (desktop pointer only) + 3D tilt + magnetic buttons
 */
export function initGlobalReveals(scope: HTMLElement, isMobile: boolean): () => void {
  const cleanupListeners: (() => void)[] = [];

  // 1. Scrubbed Image Clip-Path + Inner Scale 1.3 -> 1
  scope.querySelectorAll<HTMLElement>('[data-anim="img-reveal"]').forEach((wrap) => {
    const img = wrap.querySelector('img') || wrap;
    gsap.fromTo(
      wrap,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      {
        clipPath: 'inset(0% 0% 0% 0%)',
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 90%',
          end: 'top 45%',
          scrub: 0.9,
        },
      }
    );
    gsap.fromTo(
      img,
      { scale: 1.3 },
      {
        scale: 1,
        ease: 'none',
        scrollTrigger: {
          trigger: wrap,
          start: 'top 90%',
          end: 'top 35%',
          scrub: 0.9,
        },
      }
    );
  });

  // 2. Background Decorative Parallax & Slow Scroll Rotation
  scope.querySelectorAll<HTMLElement>('[data-ta-parallax]').forEach((el) => {
    const speed = Number(el.getAttribute('data-ta-parallax') || '-40');
    const rot = Number(el.getAttribute('data-ta-rotate') || '0');
    gsap.to(el, {
      y: speed,
      rotation: rot,
      ease: 'none',
      scrollTrigger: {
        trigger: el.parentElement || el,
        start: 'top bottom',
        end: 'bottom top',
        scrub: 1.1,
      },
    });
  });

  // 3. Scroll-Velocity Reactive Marquee
  const reactiveTracks = scope.querySelectorAll<HTMLElement>('[data-velocity-marquee]');
  if (reactiveTracks.length) {
    let resetTimer: number | undefined;
    const st = ScrollTrigger.create({
      onUpdate: (self) => {
        const vel = Math.min(3.2, 1 + Math.abs(self.getVelocity()) / 700);
        reactiveTracks.forEach((t) => {
          t.getAnimations().forEach((anim) => {
            anim.playbackRate = vel;
          });
        });
        window.clearTimeout(resetTimer);
        resetTimer = window.setTimeout(() => {
          reactiveTracks.forEach((t) => {
            t.getAnimations().forEach((anim) => {
              anim.playbackRate = 1;
            });
          });
        }, 160);
      },
    });
    cleanupListeners.push(() => {
      window.clearTimeout(resetTimer);
      st.kill();
    });
  }

  // 4. Desktop-Only 3D Tilt + Glare & Magnetic Buttons
  if (!isMobile) {
    scope.querySelectorAll<HTMLElement>('[data-ta-tilt]').forEach((card) => {
      const glare = card.querySelector<HTMLElement>('[data-ta-glare]');
      const onMove = (e: MouseEvent) => {
        const rect = card.getBoundingClientRect();
        const x = (e.clientX - rect.left) / rect.width - 0.5;
        const y = (e.clientY - rect.top) / rect.height - 0.5;
        gsap.to(card, {
          rotateX: -y * 10,
          rotateY: x * 10,
          y: -8,
          transformPerspective: 900,
          duration: 0.25,
          ease: 'power2.out',
        });
        if (glare) {
          glare.style.opacity = '1';
          glare.style.background = `radial-gradient(circle at ${(x + 0.5) * 100}% ${(y + 0.5) * 100}%, rgba(255,255,255,0.45), transparent 60%)`;
        }
      };
      const onLeave = () => {
        gsap.to(card, { rotateX: 0, rotateY: 0, y: 0, duration: 0.35, ease: 'power3.out' });
        if (glare) glare.style.opacity = '0';
      };
      card.addEventListener('mousemove', onMove);
      card.addEventListener('mouseleave', onLeave);
      cleanupListeners.push(() => {
        card.removeEventListener('mousemove', onMove);
        card.removeEventListener('mouseleave', onLeave);
      });
    });

    scope.querySelectorAll<HTMLElement>('[data-magnetic]').forEach((btn) => {
      const onMove = (e: MouseEvent) => {
        const rect = btn.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.24;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.24;
        gsap.to(btn, { x: dx, y: dy, duration: 0.25, ease: 'power2.out' });
      };
      const onLeave = () => {
        gsap.to(btn, { x: 0, y: 0, duration: 0.4, ease: 'elastic.out(1, 0.4)' });
      };
      btn.addEventListener('mousemove', onMove);
      btn.addEventListener('mouseleave', onLeave);
      cleanupListeners.push(() => {
        btn.removeEventListener('mousemove', onMove);
        btn.removeEventListener('mouseleave', onLeave);
      });
    });
  }

  return () => {
    cleanupListeners.forEach((fn) => fn());
  };
}
