import React from 'react';

export type SolutionStickerKind = 'inventory' | 'hospital' | 'travel' | 'appointment';

/**
 * Multi-layer glossy 3D SVG stickers (zero background) matching our 3D studio WebP style.
 */
export const SolutionSticker3D: React.FC<{ kind: SolutionStickerKind }> = ({ kind }) => {
  switch (kind) {
    case 'inventory':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_10px_14px_rgba(15,27,77,0.18)]" aria-hidden="true">
          <defs>
            <linearGradient id="invBoxTop" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FBBF24" />
              <stop offset="100%" stopColor="#F59E0B" />
            </linearGradient>
            <linearGradient id="invBoxSide" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#EA580C" />
              <stop offset="100%" stopColor="#C2410C" />
            </linearGradient>
            <linearGradient id="invTeal" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#2DD4BF" />
              <stop offset="100%" stopColor="#0D9488" />
            </linearGradient>
          </defs>
          {/* Back isometric box */}
          <polygon points="48,14 74,26 48,38 22,26" fill="url(#invTeal)" />
          <polygon points="22,26 48,38 48,64 22,52" fill="#0F766E" />
          <polygon points="74,26 48,38 48,64 74,52" fill="#14B8A6" />
          {/* Front orange parcel */}
          <polygon points="36,44 62,56 36,68 10,56" fill="url(#invBoxTop)" />
          <polygon points="10,56 36,68 36,86 10,74" fill="url(#invBoxSide)" />
          <polygon points="62,56 36,68 36,86 62,74" fill="#F97316" />
          {/* Tape strip */}
          <polygon points="28,50 44,58 39,60 23,52" fill="#FEF3C7" opacity="0.9" />
          {/* Checkmark badge */}
          <circle cx="72" cy="64" r="14" fill="#0F1B4D" />
          <circle cx="72" cy="64" r="11" fill="#10B981" />
          <path d="M67 64.5l3.2 3.2 6.8-7" fill="none" stroke="#fff" strokeWidth="2.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'hospital':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_10px_14px_rgba(220,38,38,0.2)]" aria-hidden="true">
          <defs>
            <linearGradient id="hospShield" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFFFFF" />
              <stop offset="100%" stopColor="#F1F5F9" />
            </linearGradient>
            <linearGradient id="hospRed" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FB7185" />
              <stop offset="100%" stopColor="#E11D48" />
            </linearGradient>
          </defs>
          {/* 3D glossy medical box */}
          <rect x="16" y="22" width="58" height="54" rx="16" fill="url(#hospShield)" stroke="#E2E8F0" strokeWidth="2" />
          <rect x="34" y="13" width="22" height="12" rx="5" fill="#0F1B4D" />
          {/* Glossy 3D Cross */}
          <rect x="40" y="34" width="10" height="30" rx="4" fill="url(#hospRed)" />
          <rect x="30" y="44" width="30" height="10" rx="4" fill="url(#hospRed)" />
          {/* Floating Heart Pulse Badge */}
          <circle cx="73" cy="68" r="14" fill="#F26A1B" />
          <path d="M64 68h4l2.5-5 3.5 10 2.5-5h4.5" fill="none" stroke="#fff" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );

    case 'travel':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_10px_14px_rgba(37,99,235,0.2)]" aria-hidden="true">
          <defs>
            <linearGradient id="travGlobe" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#60A5FA" />
              <stop offset="100%" stopColor="#1D4ED8" />
            </linearGradient>
            <linearGradient id="travCase" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FF8A3D" />
              <stop offset="100%" stopColor="#E0530A" />
            </linearGradient>
          </defs>
          {/* 3D Globe */}
          <circle cx="44" cy="48" r="28" fill="url(#travGlobe)" />
          <ellipse cx="44" cy="48" rx="14" ry="28" fill="none" stroke="#DBEAFE" strokeWidth="1.8" opacity="0.6" />
          <line x1="16" y1="48" x2="72" y2="48" stroke="#DBEAFE" strokeWidth="1.8" opacity="0.6" />
          {/* Orbiting Airplane */}
          <path d="M68 18l16 4-10 10 3 11-7-5-8 6 1-9-9-3 14-14z" fill="#FFFFFF" stroke="#0F1B4D" strokeWidth="1.5" strokeLinejoin="round" />
          {/* Orange Suitcase */}
          <rect x="52" y="54" width="28" height="24" rx="6" fill="url(#travCase)" />
          <rect x="61" y="48" width="10" height="7" rx="2.5" fill="none" stroke="#0F1B4D" strokeWidth="2.5" />
          <line x1="59" y1="54" x2="59" y2="78" stroke="#FDE68A" strokeWidth="2" />
          <line x1="73" y1="54" x2="73" y2="78" stroke="#FDE68A" strokeWidth="2" />
        </svg>
      );

    case 'appointment':
      return (
        <svg viewBox="0 0 96 96" className="w-full h-full drop-shadow-[0_10px_14px_rgba(124,58,237,0.2)]" aria-hidden="true">
          <defs>
            <linearGradient id="appHeader" x1="0" y1="0" x2="1" y2="0">
              <stop offset="0%" stopColor="#8B5CF6" />
              <stop offset="100%" stopColor="#6D28D9" />
            </linearGradient>
          </defs>
          {/* 3D Calendar */}
          <rect x="14" y="20" width="58" height="58" rx="14" fill="#FFFFFF" stroke="#E2E8F0" strokeWidth="2" />
          <path d="M14 34c0-7.7 6.3-14 14-14h30c7.7 0 14 6.3 14 14v6H14v-6z" fill="url(#appHeader)" />
          <rect x="27" y="13" width="6" height="12" rx="3" fill="#0F1B4D" />
          <rect x="53" y="13" width="6" height="12" rx="3" fill="#0F1B4D" />
          {/* Grid dots */}
          <rect x="24" y="48" width="9" height="8" rx="2" fill="#EDE9FE" />
          <rect x="38" y="48" width="9" height="8" rx="2" fill="#EDE9FE" />
          <rect x="52" y="48" width="9" height="8" rx="2" fill="#F26A1B" />
          <rect x="24" y="61" width="9" height="8" rx="2" fill="#EDE9FE" />
          <rect x="38" y="61" width="9" height="8" rx="2" fill="#EDE9FE" />
          {/* Floating Clock & Check */}
          <circle cx="71" cy="67" r="15" fill="#F26A1B" stroke="#FFFFFF" strokeWidth="2.5" />
          <path d="M71 59v8l5 3" fill="none" stroke="#FFFFFF" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      );
  }
};
