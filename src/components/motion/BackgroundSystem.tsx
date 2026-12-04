import React from 'react';

type Tone = 'warm' | 'navy' | 'peach' | 'lavender' | 'ivory' | 'cta';

interface OrbItem {
  className: string;
}

const ORB_PRESETS: Record<Tone, OrbItem[]> = {
  warm: [
    {
      className:
        'bp-orb-slow -top-24 -left-20 w-[360px] h-[360px] bg-gradient-to-br from-[#F47721]/18 via-[#FF9B42]/12 to-transparent',
    },
    {
      className:
        'bp-orb-reverse -bottom-24 -right-20 w-[400px] h-[400px] bg-gradient-to-tl from-[#172D68]/10 via-[#203C85]/8 to-transparent',
    },
  ],
  navy: [
    {
      className:
        'bp-orb-slow -top-28 right-1/4 w-[420px] h-[420px] bg-gradient-to-br from-[#203C85]/14 via-[#6378D6]/10 to-transparent',
    },
    {
      className:
        'bp-orb-reverse -bottom-20 -left-16 w-[340px] h-[340px] bg-gradient-to-tr from-[#F47721]/12 via-[#FF9B42]/8 to-transparent',
    },
  ],
  peach: [
    {
      className:
        'bp-orb-slow -top-20 right-[-6%] w-[380px] h-[380px] bg-gradient-to-bl from-[#FF9B42]/20 via-[#FFF0DF]/35 to-transparent',
    },
    {
      className:
        'bp-orb-reverse bottom-[-18%] left-[-4%] w-[320px] h-[320px] bg-gradient-to-tr from-[#F47721]/12 to-transparent',
    },
  ],
  lavender: [
    {
      className:
        'bp-orb-slow -top-24 left-[12%] w-[380px] h-[380px] bg-gradient-to-br from-[#203C85]/12 via-[#DCE6FF]/40 to-transparent',
    },
    {
      className:
        'bp-orb-reverse -bottom-24 right-[10%] w-[360px] h-[360px] bg-gradient-to-tl from-[#FF9B42]/14 via-[#FFF0DF]/25 to-transparent',
    },
  ],
  ivory: [
    {
      className:
        'bp-orb-slow top-0 left-1/2 -translate-x-1/2 w-[560px] h-[260px] bg-gradient-to-b from-[#FFF0DF]/55 to-transparent',
    },
  ],
  cta: [
    {
      className:
        'bp-orb-slow -top-24 -right-20 w-[380px] h-[380px] bg-gradient-to-bl from-[#F47721]/28 via-[#FF9B42]/15 to-transparent',
    },
    {
      className:
        'bp-orb-reverse -bottom-24 -left-20 w-[340px] h-[340px] bg-gradient-to-tr from-[#203C85]/45 via-[#4C7BFF]/20 to-transparent',
    },
  ],
};

/**
 * Slowly drifting, GPU-composited radial ambient gradient orbs.
 */
export function FloatingGradientOrbs({
  tone = 'warm',
  className = '',
}: {
  tone?: Tone;
  className?: string;
}) {
  const orbs = ORB_PRESETS[tone];
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {orbs.map((orb, idx) => (
        <div
          key={idx}
          className={`absolute rounded-full blur-3xl will-change-transform ${orb.className}`}
        />
      ))}
    </div>
  );
}

/**
 * Subtle animated mesh gradient layer with gentle light-sweep reflection.
 */
export function AnimatedMeshBackground({
  variant = 'cream-peach',
  withSweep = false,
  className = '',
}: {
  variant?: 'cream-peach' | 'ivory' | 'lavender' | 'saas' | 'cta-navy' | 'footer';
  withSweep?: boolean;
  className?: string;
}) {
  const styles: Record<string, string> = {
    'cream-peach':
      'bg-[radial-gradient(at_10%_15%,#FFF0DF_0%,transparent_52%),radial-gradient(at_90%_85%,#FFE6CA_0%,transparent_48%),linear-gradient(135deg,#FFF9F0_0%,#FFFCF7_55%,#FFF4E8_100%)]',
    ivory:
      'bg-[radial-gradient(at_80%_10%,#FFF0DF_0%,transparent_50%),radial-gradient(at_15%_90%,#EEF2FC_0%,transparent_45%),linear-gradient(180deg,#FFFCF7_0%,#FFF9F0_100%)]',
    lavender:
      'bg-[radial-gradient(at_18%_20%,#E2EAFC_0%,transparent_52%),radial-gradient(at_85%_80%,#FFF0DF_0%,transparent_48%),linear-gradient(180deg,#EDF2FC_0%,#F7F9FE_55%,#E8EEFB_100%)]',
    saas:
      'bg-[radial-gradient(at_15%_15%,#EDF2FC_0%,transparent_48%),radial-gradient(at_88%_82%,#FFF0DF_0%,transparent_48%),linear-gradient(160deg,#F7F9FE_0%,#FFFCF7_55%,#FFF9F0_100%)]',
    'cta-navy':
      'bg-[radial-gradient(at_85%_15%,rgba(244,119,33,0.28)_0%,transparent_48%),radial-gradient(at_12%_88%,rgba(32,60,133,0.55)_0%,transparent_55%),linear-gradient(135deg,#172D68_0%,#203C85_58%,#142659_100%)]',
    footer:
      'bg-[radial-gradient(at_85%_0%,rgba(255,155,66,0.14)_0%,transparent_50%),linear-gradient(180deg,#FFF6EB_0%,#FFFCF7_55%,#FFF9F0_100%)]',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${styles[variant]} ${className}`}
    >
      {withSweep && <div className="bp-light-sweep absolute inset-y-0 -left-1/2 w-1/2" />}
    </div>
  );
}

/**
 * Lightweight, CSS-animated decorative particles & geometric accents (no heavy JS loops).
 */
export function BackgroundParticles({
  variant = 'warm',
  count = 6,
  className = '',
}: {
  variant?: 'warm' | 'navy' | 'sparkles' | 'nodes';
  count?: 4 | 6 | 8;
  className?: string;
}) {
  const positions = [
    'top-[14%] left-[8%] w-2.5 h-2.5',
    'top-[24%] right-[11%] w-2 h-2',
    'top-[62%] left-[6%] w-2 h-2',
    'bottom-[18%] right-[9%] w-3 h-3',
    'top-[42%] left-[22%] w-1.5 h-1.5',
    'bottom-[28%] left-[48%] w-2 h-2',
    'top-[18%] left-[62%] w-2 h-2',
    'bottom-[14%] left-[18%] w-2.5 h-2.5',
  ].slice(0, count);

  const colorFor = (idx: number) => {
    if (variant === 'navy') return idx % 2 === 0 ? 'bg-[#203C85]/22' : 'bg-[#F47721]/28';
    if (variant === 'sparkles') return idx % 2 === 0 ? 'bg-[#FF9B42]/45' : 'bg-[#F47721]/30';
    if (variant === 'nodes') return idx % 2 === 0 ? 'bg-[#F47721]/40 ring-4 ring-[#F47721]/10' : 'bg-[#172D68]/30 ring-4 ring-[#172D68]/10';
    return idx % 2 === 0 ? 'bg-[#F47721]/30' : 'bg-[#172D68]/20';
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none hidden sm:block ${className}`}
    >
      {positions.map((pos, idx) => (
        <span
          key={idx}
          style={{ animationDelay: `${idx * 0.9}s` }}
          className={`absolute rounded-full ${pos} ${colorFor(idx)} ${
            idx % 2 === 0 ? 'bp-particle-a' : 'bp-particle-b'
          }`}
        />
      ))}
    </div>
  );
}

/**
 * Focused radial spotlight glow placed behind key elements (e.g. featured pricing or stats).
 */
export function SectionGlow({
  color = 'orange',
  position = 'center',
  className = '',
}: {
  color?: 'orange' | 'navy' | 'dual';
  position?: 'center' | 'top' | 'bottom' | 'left' | 'right';
  className?: string;
}) {
  const posMap: Record<string, string> = {
    center: 'top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2',
    top: '-top-24 left-1/2 -translate-x-1/2',
    bottom: '-bottom-24 left-1/2 -translate-x-1/2',
    left: 'top-1/2 -left-24 -translate-y-1/2',
    right: 'top-1/2 -right-24 -translate-y-1/2',
  };

  const bgMap: Record<string, string> = {
    orange: 'bg-[radial-gradient(circle,rgba(244,119,33,0.16)_0%,rgba(255,155,66,0.06)_45%,transparent_72%)]',
    navy: 'bg-[radial-gradient(circle,rgba(23,45,104,0.12)_0%,rgba(32,60,133,0.05)_48%,transparent_72%)]',
    dual: 'bg-[radial-gradient(circle,rgba(244,119,33,0.14)_0%,rgba(32,60,133,0.08)_46%,transparent_74%)]',
  };

  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute w-[540px] h-[340px] rounded-full blur-2xl bp-glow-pulse ${posMap[position]} ${bgMap[color]} ${className}`}
    />
  );
}

/**
 * Flowing SVG decorative wave — soft spread fill only (no hard stroke lines).
 */
export function AnimatedWave({
  flip = false,
  tone = 'peach',
  className = '',
}: {
  flip?: boolean;
  tone?: 'peach' | 'navy' | 'orange-line';
  className?: string;
}) {
  const fill =
    tone === 'navy'
      ? 'rgba(32, 60, 133, 0.09)'
      : tone === 'orange-line'
        ? 'rgba(255, 155, 66, 0.11)'
        : 'rgba(255, 155, 66, 0.14)';

  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 1440 120"
      preserveAspectRatio="none"
      className={`pointer-events-none w-full h-16 sm:h-24 select-none bp-wave-drift blur-[2px] ${
        flip ? 'rotate-180' : ''
      } ${className}`}
    >
      <path
        d="M0,48 C280,108 560,0 880,52 C1120,92 1310,36 1440,18 L1440,120 L0,120 Z"
        fill={fill}
      />
    </svg>
  );
}

/**
 * Smooth vertical gradient transition between adjacent sections.
 */
export function SectionTransition({
  edge = 'top',
  fromColor = 'rgba(255,252,247,0.9)',
  className = '',
}: {
  edge?: 'top' | 'bottom';
  fromColor?: string;
  className?: string;
}) {
  const dir = edge === 'top' ? 'to bottom' : 'to top';
  return (
    <div
      aria-hidden="true"
      style={{ background: `linear-gradient(${dir}, ${fromColor}, transparent)` }}
      className={`pointer-events-none absolute inset-x-0 ${
        edge === 'top' ? 'top-0' : 'bottom-0'
      } h-12 ${className}`}
    />
  );
}

/**
 * Unified composite wrapper combining mesh, orbs, optional particles and subtle patterns.
 */
export function AmbientBackground({
  mesh,
  orbTone = 'warm',
  particles,
  className = '',
}: {
  mesh?: 'cream-peach' | 'ivory' | 'lavender' | 'saas' | 'cta-navy' | 'footer';
  orbTone?: Tone;
  particles?: 'warm' | 'navy' | 'sparkles' | 'nodes';
  gridPattern?: boolean;
  className?: string;
}) {
  return (
    <div
      aria-hidden="true"
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
    >
      {mesh && <AnimatedMeshBackground variant={mesh} />}
      <FloatingGradientOrbs tone={orbTone} />
      {particles && <BackgroundParticles variant={particles} />}
    </div>
  );
}

