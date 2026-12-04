import React from 'react';
import { motion } from 'motion/react';
import { BackgroundParticles, FloatingGradientOrbs } from './BackgroundSystem';

/**
 * Pure crafted vector SVG + CSS gradient scenic Indian riverfront heritage backdrop
 * for SignInPage & RegisterPage (zero photos, zero baked-in UI text).
 */
export function HeritageAuthBackdrop({
  showBottomStats = false,
}: {
  showBottomStats?: boolean;
}) {
  return (
    <div
      className="pointer-events-none fixed inset-0 overflow-hidden select-none bg-[#FFF9F0]"
      aria-hidden="true"
    >
      {/* 1. Golden-Hour Sky Gradient */}
      <div
        className="absolute inset-0"
        style={{
          background:
            'linear-gradient(155deg, #FFF9F0 0%, #FFEBD4 26%, #E3ECFB 54%, #FBE0BE 82%, #FFF5E6 100%)',
        }}
      />

      {/* Soft Ambient Orbs & Particles */}
      <FloatingGradientOrbs tone="peach" />
      <BackgroundParticles variant="warm" count={6} />

      {/* Subtle Top-Left & Top-Right Dot Grids */}
      <div className="hidden md:block bp-dot-grid absolute top-5 left-5 w-28 h-20 opacity-30" />
      <div className="hidden md:block bp-dot-grid absolute top-5 right-6 w-32 h-20 opacity-30" />

      {/* 2. Drifting Golden Sunset Clouds & Flying Birds */}
      <svg
        viewBox="0 0 1440 900"
        preserveAspectRatio="xMidYMid slice"
        className="absolute inset-0 w-full h-full"
      >
        <defs>
          <linearGradient id="hbSunGlow" x1="0.3" y1="0.2" x2="0.6" y2="0.8">
            <stop offset="0%" stopColor="#FFE1B8" stopOpacity="0.9" />
            <stop offset="55%" stopColor="#FFF0DF" stopOpacity="0.55" />
            <stop offset="100%" stopColor="#FFF9F0" stopOpacity="0" />
          </linearGradient>

          <linearGradient id="hbPalaceMain" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F5D5AE" />
            <stop offset="55%" stopColor="#E9BA86" />
            <stop offset="100%" stopColor="#D79F68" />
          </linearGradient>

          <linearGradient id="hbPalaceShade" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#DDA974" />
            <stop offset="100%" stopColor="#B87E4C" />
          </linearGradient>

          <linearGradient id="hbWater" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#F4D3AE" stopOpacity="0.88" />
            <stop offset="45%" stopColor="#E6EEF9" stopOpacity="0.82" />
            <stop offset="100%" stopColor="#FFF5E8" stopOpacity="0.96" />
          </linearGradient>

          <linearGradient id="hbTreeGold" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#E6B24C" />
            <stop offset="60%" stopColor="#A67C32" />
            <stop offset="100%" stopColor="#4F5D34" />
          </linearGradient>

          <linearGradient id="hbWaveOrange" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#FF9B42" stopOpacity="0.92" />
            <stop offset="48%" stopColor="#FFD29D" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#FF9B42" stopOpacity="0.45" />
          </linearGradient>

          <linearGradient id="hbWaveNavy" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="#122456" />
            <stop offset="60%" stopColor="#172D68" />
            <stop offset="100%" stopColor="#203C85" />
          </linearGradient>
        </defs>

        {/* Warm Sun Glow */}
        <circle cx="520" cy="310" r="310" fill="url(#hbSunGlow)" />

        {/* Soft Wispy Clouds */}
        <g opacity="0.58" fill="#FFFFFF">
          <ellipse cx="470" cy="145" rx="180" ry="34" />
          <ellipse cx="560" cy="160" rx="135" ry="26" />
          <ellipse cx="760" cy="120" rx="160" ry="28" />
          <ellipse cx="290" cy="215" rx="150" ry="24" opacity="0.6" />
        </g>

        {/* Flying Birds Silhouette */}
        <g fill="none" stroke="#6E5A50" strokeWidth="2.2" strokeLinecap="round" opacity="0.65">
          <path d="M465 182 Q473 173 481 180 Q489 173 497 182" />
          <path d="M510 198 Q516 191 522 197 Q528 191 534 198" />
          <path d="M556 172 Q563 163 570 170 Q577 163 584 172" />
          <path d="M598 186 Q604 180 610 185 Q616 180 622 186" />
        </g>

        {/* 3. Ornate Indian Sandstone Heritage Palace (Mid-Right Background) */}
        <g opacity="0.88">
          {/* Far Left Distant Ghats */}
          <rect x="290" y="535" width="90" height="45" fill="#E9C398" opacity="0.55" />
          <path d="M310 535 Q325 516 340 535 Z" fill="#E3B584" opacity="0.6" />

          {/* Main Palace Base */}
          <rect x="380" y="458" width="380" height="124" rx="3" fill="url(#hbPalaceMain)" />
          {/* Upper Terrace */}
          <rect x="410" y="422" width="320" height="38" fill="#F0C797" />
          {/* Central Grand Archway Wing */}
          <rect x="495" y="395" width="140" height="187" fill="#F7DAB4" />

          {/* Central Dome & Chhatris */}
          <path d="M528 395 Q565 342 602 395 Z" fill="#E9B882" />
          <rect x="563" y="346" width="4" height="14" fill="#C98D54" />
          <circle cx="565" cy="345" r="3" fill="#F47721" />

          {/* Left & Right Towers (Minarets) */}
          <rect x="435" y="365" width="36" height="217" fill="url(#hbPalaceShade)" />
          <path d="M431 365 Q453 336 475 365 Z" fill="#E6B27A" />
          <rect x="451" y="330" width="4" height="12" fill="#C98D54" />

          <rect x="655" y="352" width="42" height="230" fill="url(#hbPalaceShade)" />
          <path d="M650 352 Q676 318 702 352 Z" fill="#E6B27A" />
          <rect x="674" y="312" width="4" height="14" fill="#C98D54" />

          {/* Secondary Side Chhatris */}
          <path d="M488 422 Q504 398 520 422 Z" fill="#E3B17B" />
          <path d="M610 422 Q626 398 642 422 Z" fill="#E3B17B" />
          <path d="M715 458 Q733 434 751 458 Z" fill="#DFAA74" />

          {/* Palace Arched Windows */}
          <g fill="#8F5D38" opacity="0.45">
            <path d="M542 582 V505 Q565 478 588 505 V582 Z" />
            <path d="M506 582 V522 Q518 504 530 522 V582 Z" />
            <path d="M600 582 V522 Q612 504 624 522 V582 Z" />
            <path d="M398 582 V516 Q412 498 426 516 V582 Z" />
            <path d="M708 582 V516 Q722 498 736 516 V582 Z" />
            {/* Upper Row Arches */}
            <rect x="424" y="434" width="12" height="18" rx="6" />
            <rect x="448" y="434" width="12" height="18" rx="6" />
            <rect x="512" y="410" width="14" height="22" rx="7" />
            <rect x="536" y="410" width="14" height="22" rx="7" />
            <rect x="560" y="410" width="14" height="22" rx="7" />
            <rect x="584" y="410" width="14" height="22" rx="7" />
            <rect x="608" y="410" width="14" height="22" rx="7" />
          </g>
        </g>

        {/* 4. Calm River Water + Soft Palace Reflection */}
        <rect x="0" y="580" width="1440" height="210" fill="url(#hbWater)" />
        {/* Shimmering Palace Reflection */}
        <g opacity="0.22" fill="#D59A62">
          <rect x="400" y="592" width="340" height="75" rx="6" />
          <rect x="495" y="592" width="140" height="105" rx="6" />
        </g>
        {/* Gentle Water Ripple Lines */}
        <g stroke="#FFFFFF" strokeWidth="2" strokeLinecap="round" opacity="0.55">
          <line x1="360" y1="612" x2="540" y2="612" />
          <line x1="480" y1="636" x2="690" y2="636" />
          <line x1="290" y1="664" x2="460" y2="664" />
          <line x1="560" y1="686" x2="730" y2="686" />
        </g>

        {/* 5. Golden-Lit Trees on Far Left Bank */}
        <g opacity="0.92">
          <circle cx="48" cy="542" r="56" fill="url(#hbTreeGold)" />
          <circle cx="105" cy="558" r="46" fill="#7D8C3F" />
          <circle cx="152" cy="566" r="38" fill="#B5953B" />
          <circle cx="14" cy="575" r="44" fill="#5D6E33" />
          <circle cx="352" cy="568" r="24" fill="#6F7D3A" opacity="0.8" />
          <circle cx="404" cy="570" r="20" fill="#8A9644" opacity="0.8" />
        </g>

        {/* Soft Left Atmospheric Fade so Left Text Always Reads Crisp */}
        <rect x="0" y="0" width="540" height="720" fill="url(#hbSunGlow)" opacity="0.55" />

        {/* 6. Sweeping 3D Orange & Deep Navy Bottom Wave Ribbons */}
        <path
          d="M0,690 C210,615 440,750 760,728 C1080,706 1280,625 1440,665 L1440,900 L0,900 Z"
          fill="url(#hbWaveOrange)"
        />
        <path
          d="M0,745 C260,670 520,825 880,828 C1160,830 1320,768 1440,780 L1440,900 L0,900 Z"
          fill="url(#hbWaveNavy)"
        />
      </svg>

      {/* Bottom-Left Stats on the Navy Wave (for RegisterPage) */}
      {showBottomStats && (
        <div className="hidden lg:flex items-center gap-8 absolute bottom-5 left-10 xl:left-16 z-10 text-white">
          <div className="flex items-center gap-2.5 pr-6 border-r border-white/15">
            <span className="text-lg font-display font-extrabold text-[#FF9B42]">2,400+</span>
            <span className="text-[11px] text-white/80 leading-tight">
              Verified<br />Vendors
            </span>
          </div>
          <div className="flex items-center gap-2.5 pr-6 border-r border-white/15">
            <span className="text-lg font-display font-extrabold text-[#FF9B42]">12</span>
            <span className="text-[11px] text-white/80 leading-tight">
              Core<br />Categories
            </span>
          </div>
          <div className="flex items-center gap-2.5">
            <span className="text-lg font-display font-extrabold text-[#FF9B42]">100%</span>
            <span className="text-[11px] text-white/80 leading-tight">
              Free for<br />Users
            </span>
          </div>
        </div>
      )}

      {/* Subtle Bottom-Right Animated Light Sweep */}
      <motion.div
        animate={{ opacity: [0.25, 0.5, 0.25] }}
        transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
        className="absolute -bottom-24 right-1/4 w-96 h-64 rounded-full bg-[#FF9B42]/18 blur-3xl"
      />
    </div>
  );
}

