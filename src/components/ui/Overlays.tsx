import React, { useEffect, useState } from 'react';
import { Lottie } from 'lottie-react';
import { AnimatePresence, motion } from 'motion/react';
import { CheckCircle2, Crown, Info, Lock, Sparkles, X, AlertTriangle } from 'lucide-react';
import {
  LOTTIE_BELL_WIGGLE,
  LOTTIE_CONFETTI,
  LOTTIE_EMPTY_RADAR,
  LOTTIE_LOCATION_PIN,
  LOTTIE_SUCCESS_CHECK,
} from '../../data/lottieAnimations';
import { useApp } from '../../context/AppContext';
import { Button } from './Primitives';

// ---------- Lottie Sticker Wrapper ----------
const LOTTIE_MAP = {
  success: LOTTIE_SUCCESS_CHECK,
  empty: LOTTIE_EMPTY_RADAR,
  location: LOTTIE_LOCATION_PIN,
  bell: LOTTIE_BELL_WIGGLE,
  confetti: LOTTIE_CONFETTI,
};

export function LottieSticker({
  kind,
  className = 'w-20 h-20',
}: {
  kind: keyof typeof LOTTIE_MAP;
  className?: string;
  loop?: boolean;
}) {
  const isSuccess = kind === 'success' || kind === 'confetti';
  return (
    <div className={`relative inline-flex items-center justify-center shrink-0 ${className}`} aria-hidden="true">
      <motion.span
        animate={{ scale: [1, 1.18, 1], opacity: [0.4, 0.14, 0.4] }}
        transition={{ duration: 2.2, repeat: Infinity, ease: 'easeInOut' }}
        className={`absolute inset-1 rounded-full ${isSuccess ? 'bg-[#3E9B6B]/25' : 'bg-[#F47721]/20'}`}
      />
      <motion.div
        initial={{ scale: 0.6, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ type: 'spring', stiffness: 260, damping: 18 }}
        className={`relative w-3/4 h-3/4 rounded-3xl flex items-center justify-center text-white shadow-lg ${
          isSuccess
            ? 'bg-gradient-to-br from-[#3E9B6B] to-[#2B7A50] shadow-[#3E9B6B]/30'
            : 'bg-gradient-to-br from-[#FF9B42] to-[#E2682B] shadow-[#E2682B]/30'
        }`}
      >
        {isSuccess ? (
          <svg viewBox="0 0 24 24" className="w-1/2 h-1/2 stroke-white fill-none" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round">
            <path d="M20 6 9 17l-5-5" />
          </svg>
        ) : (
          <svg viewBox="0 0 24 24" className="w-1/2 h-1/2 stroke-white fill-none" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
        )}
      </motion.div>
    </div>
  );
}

// ---------- Global Confetti Overlay ----------
export function ConfettiOverlay() {
  const { showConfetti } = useApp();
  return (
    <AnimatePresence>
      {showConfetti && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          className="fixed inset-0 pointer-events-none z-[120] flex items-center justify-center"
        >
          <div className="w-80 h-80">
            <Lottie src={LOTTIE_CONFETTI} autoplay loop={false} className="w-full h-full" />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------- Safe Image (Zero-Broken-Image Policy) ----------
export function SafeImage({
  src,
  alt,
  className = '',
  fallbackTitle,
}: {
  src: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
}) {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-[#FFF3E6] via-[#EEF0FB] to-[#FDF4DC] text-[#1E2A5E] p-4 text-center ${className}`}
      >
        <Sparkles className="w-7 h-7 text-[#E2682B] mb-1.5" />
        <span className="text-xs font-display font-semibold">{fallbackTitle || alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      loading="lazy"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className={className}
    />
  );
}

// ---------- Modal ----------
export function Modal({
  open,
  onClose,
  title,
  subtitle,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: React.ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[90] flex items-center justify-center p-4" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E2A5E]/35 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.96, y: 12 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.96, y: 12 }}
            transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
            className={`relative z-10 w-full ${maxWidth} max-h-[90vh] overflow-y-auto rounded-[24px] bg-[#FFFBF6] border border-[#EBE4DA] shadow-2xl p-6`}
          >
            <div className="flex items-start justify-between gap-4 mb-5">
              <div>
                <h2 className="text-lg font-display font-bold text-[#1E2A5E]">{title}</h2>
                {subtitle && <p className="text-xs text-[#5B6280] mt-1">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close modal"
                className="w-9 h-9 rounded-xl bg-white border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E] hover:bg-[#FFF3E6] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            {children}
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ---------- Drawer ----------
export function Drawer({
  open,
  onClose,
  title,
  subtitle,
  side = 'right',
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  side?: 'right' | 'left' | 'bottom';
  children: React.ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  const panelPos =
    side === 'left'
      ? 'inset-y-0 left-0 w-full max-w-sm rounded-r-[24px]'
      : side === 'bottom'
      ? 'inset-x-0 bottom-0 max-h-[85vh] rounded-t-[28px]'
      : 'inset-y-0 right-0 w-full max-w-md rounded-l-[24px]';

  const anim =
    side === 'left'
      ? { initial: { x: '-100%' }, animate: { x: 0 }, exit: { x: '-100%' } }
      : side === 'bottom'
      ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' } }
      : { initial: { x: '100%' }, animate: { x: 0 }, exit: { x: '100%' } };

  return (
    <AnimatePresence>
      {open && (
        <div className="fixed inset-0 z-[95]" role="dialog" aria-modal="true" aria-label={title}>
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#1E2A5E]/30 backdrop-blur-sm"
          />
          <motion.div
            {...anim}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className={`fixed ${panelPos} bg-[#FFFBF6] border border-[#EBE4DA] shadow-2xl flex flex-col overflow-hidden`}
          >
            <div className="flex items-start justify-between gap-3 px-6 py-5 border-b border-[#EBE4DA] bg-white">
              <div>
                <h2 className="text-base font-display font-bold text-[#1E2A5E]">{title}</h2>
                {subtitle && <p className="text-xs text-[#5B6280] mt-0.5">{subtitle}</p>}
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close drawer"
                className="w-9 h-9 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E] flex items-center justify-center cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-y-auto p-6">{children}</div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}

// ---------- Tabs ----------
export function Tabs({
  tabs,
  activeId,
  onChange,
  className = '',
}: {
  tabs: { id: string; label: string; count?: number }[];
  activeId: string;
  onChange: (id: string) => void;
  className?: string;
}) {
  return (
    <div
      role="tablist"
      className={`flex items-center gap-1 overflow-x-auto p-1.5 rounded-2xl bg-[#FFF3E6] border border-[#EBE4DA] ${className}`}
    >
      {tabs.map((tab) => {
        const active = tab.id === activeId;
        return (
          <button
            key={tab.id}
            role="tab"
            type="button"
            aria-selected={active}
            onClick={() => onChange(tab.id)}
            className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer min-h-[40px] flex items-center gap-2 ${
              active
                ? 'bg-white text-[#1E2A5E] shadow-sm'
                : 'text-[#5B6280] hover:text-[#1E2A5E]'
            }`}
          >
            <span>{tab.label}</span>
            {typeof tab.count === 'number' && (
              <span
                className={`text-xs tabular-nums ${
                  active ? 'text-[#E2682B]' : 'text-[#8E94AC]'
                }`}
              >
                {tab.count}
              </span>
            )}
          </button>
        );
      })}
    </div>
  );
}

// ---------- Toast Container ----------
export function ToastContainer() {
  const { toasts, dismissToast } = useApp();
  return (
    <div
      aria-live="polite"
      className="fixed bottom-20 md:bottom-6 right-4 z-[110] flex flex-col gap-2.5 max-w-sm w-[calc(100vw-2rem)] pointer-events-none"
    >
      <AnimatePresence>
        {toasts.map((t) => {
          const iconMap = {
            success: <CheckCircle2 className="w-5 h-5 text-[#3E9B6B] shrink-0" />,
            info: <Info className="w-5 h-5 text-[#1E2A5E] shrink-0" />,
            warning: <AlertTriangle className="w-5 h-5 text-[#D97706] shrink-0" />,
            error: <AlertTriangle className="w-5 h-5 text-[#C9423B] shrink-0" />,
          };
          return (
            <motion.div
              key={t.id}
              initial={{ opacity: 0, y: 18, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.96 }}
              className="pointer-events-auto rounded-2xl bg-white border border-[#EBE4DA] shadow-xl px-4 py-3.5 flex items-start gap-3"
            >
              {iconMap[t.variant]}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-[#1B2140]">{t.title}</p>
                {t.description && <p className="text-xs text-[#5B6280] mt-0.5">{t.description}</p>}
              </div>
              <button
                type="button"
                onClick={() => dismissToast(t.id)}
                aria-label="Dismiss notification"
                className="text-[#8E94AC] hover:text-[#1E2A5E] p-1 cursor-pointer"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </motion.div>
          );
        })}
      </AnimatePresence>
    </div>
  );
}

// ---------- Empty State (with Lottie) ----------
export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="bp-card rounded-[24px] p-10 text-center flex flex-col items-center justify-center max-w-lg mx-auto">
      <LottieSticker kind="empty" className="w-28 h-28 mb-2" />
      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{title}</h3>
      <p className="text-sm text-[#5B6280] mt-1.5 max-w-md">{description}</p>
      {actionLabel && onAction && (
        <Button variant="primary" className="mt-5" onClick={onAction}>
          {actionLabel}
        </Button>
      )}
    </div>
  );
}

// ---------- Lock / Blur Overlay ----------
export function LockBlurOverlay({
  locked,
  title,
  description,
  ctaLabel,
  onCta,
  children,
}: {
  locked: boolean;
  title: string;
  description: string;
  ctaLabel: string;
  onCta: () => void;
  children: React.ReactNode;
}) {
  if (!locked) return <>{children}</>;
  return (
    <div className="relative grid overflow-hidden rounded-[20px]">
      <div
        className="col-start-1 row-start-1 blur-[6px] select-none pointer-events-none opacity-65 min-h-full"
        aria-hidden="true"
      >
        {children}
      </div>
      <div className="col-start-1 row-start-1 z-10 bg-[#FFFBF6]/75 backdrop-blur-[2px] flex flex-col items-center justify-center text-center p-6 min-h-[220px]">
        <div className="w-12 h-12 rounded-2xl bg-[#FFF3E6] border border-[#E2682B]/25 text-[#E2682B] flex items-center justify-center mb-3 shadow-sm">
          <Lock className="w-5 h-5" />
        </div>
        <h4 className="text-base font-display font-bold text-[#1E2A5E]">{title}</h4>
        <p className="text-xs text-[#5B6280] mt-1 max-w-xs">{description}</p>
        <Button variant="primary" size="sm" className="mt-4" onClick={onCta}>
          {ctaLabel}
        </Button>
      </div>
    </div>
  );
}

// ---------- Upgrade Banner ----------
export function UpgradeBanner({
  title,
  description,
  ctaLabel = 'Upgrade plan',
  onUpgrade,
}: {
  title: string;
  description: string;
  ctaLabel?: string;
  onUpgrade: () => void;
}) {
  return (
    <div className="bp-gradient-border rounded-[22px] p-5 bg-gradient-to-r from-[#FFF3E6] via-white to-[#EEF0FB] flex flex-wrap items-center justify-between gap-4">
      <div className="flex items-start gap-3.5 max-w-2xl">
        <div className="w-11 h-11 rounded-2xl bg-[#FDF4DC] text-[#C87A0B] flex items-center justify-center shrink-0">
          <Crown className="w-5 h-5" />
        </div>
        <div>
          <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{title}</h3>
          <p className="text-xs text-[#5B6280] mt-1 leading-relaxed">{description}</p>
        </div>
      </div>
      <Button variant="primary" size="sm" onClick={onUpgrade}>
        {ctaLabel}
      </Button>
    </div>
  );
}
