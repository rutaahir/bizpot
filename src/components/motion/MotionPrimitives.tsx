import React, { useEffect, useRef, useState } from 'react';
import { motion, useInView, useScroll, useSpring } from 'motion/react';
import { useLocation } from 'react-router-dom';
import { Briefcase, MapPin, Search, ShoppingBag, Star, Ticket } from 'lucide-react';
import { BIZPOT_LOGO } from '../../data/media';

// ---------- Scroll Progress Glow ----------
export function ScrollProgressGlow() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });
  return (
    <motion.div
      style={{ scaleX, transformOrigin: '0% 50%' }}
      className="fixed top-0 left-0 right-0 h-[3px] z-[95] bg-gradient-to-r from-[#FF9B42] via-[#E2682B] to-[#1E2A5E] pointer-events-none shadow-[0_0_10px_rgba(226,104,43,0.45)]"
    />
  );
}

// ---------- Scroll Reveal ----------
export function ScrollReveal({
  children,
  delay = 0,
  direction = 'up',
  className = '',
}: {
  children: React.ReactNode;
  delay?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'scale';
  className?: string;
}) {
  const initialMap = {
    up: { opacity: 0, y: 32, scale: 0.97 },
    down: { opacity: 0, y: -28, scale: 0.97 },
    left: { opacity: 0, x: 36, scale: 0.98 },
    right: { opacity: 0, x: -36, scale: 0.98 },
    scale: { opacity: 0, scale: 0.92 },
  };
  return (
    <motion.div
      initial={initialMap[direction]}
      whileInView={{ opacity: 1, x: 0, y: 0, scale: 1 }}
      viewport={{ once: true, amount: 0.08 }}
      transition={{ duration: 0.62, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ---------- Staggered Scroll Grid ----------
export function ScrollStaggerGroup({
  children,
  className = '',
  stagger = 0.06,
}: {
  children: React.ReactNode;
  className?: string;
  stagger?: number;
}) {
  return (
    <motion.div
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount: 0.08 }}
      variants={{
        hidden: {},
        visible: { transition: { staggerChildren: stagger } },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

export function ScrollStaggerItem({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <motion.div
      variants={{
        hidden: { opacity: 0, y: 24, scale: 0.96 },
        visible: {
          opacity: 1,
          y: 0,
          scale: 1,
          transition: { duration: 0.5, ease: [0.22, 1, 0.36, 1] },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

// ---------- CSS 3D Tilt Card ----------
export function Tilt3DCard({
  children,
  className = '',
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });

  const handleMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width - 0.5;
    const y = (e.clientY - rect.top) / rect.height - 0.5;
    setTilt({ rx: -y * 6, ry: x * 6 });
  };

  return (
    <div
      onMouseMove={handleMove}
      onMouseLeave={() => setTilt({ rx: 0, ry: 0 })}
      style={{
        transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg)`,
        transition: 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)',
      }}
      className={className}
    >
      {children}
    </div>
  );
}

// ---------- Animated Counter ----------
export function AnimatedCounter({ target, suffix = '' }: { target: number; suffix?: string }) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true });
  const [value, setValue] = useState(target);

  useEffect(() => {
    if (!inView) return;
    let frame = 0;
    const totalFrames = 26;
    const start = Math.floor(target * 0.45);
    const id = requestAnimationFrame(function step() {
      frame++;
      const progress = 1 - Math.pow(1 - frame / totalFrames, 3);
      setValue(Math.round(start + (target - start) * progress));
      if (frame < totalFrames) requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(id);
  }, [inView, target]);

  return (
    <span ref={ref} className="tabular-nums">
      {value.toLocaleString('en-IN')}
      {suffix}
    </span>
  );
}

// ---------- Route Progress Bar ----------
export function RouteProgressBar() {
  const location = useLocation();
  const [progress, setProgress] = useState(0);

  useEffect(() => {
    setProgress(35);
    const t1 = setTimeout(() => setProgress(82), 90);
    const t2 = setTimeout(() => setProgress(100), 210);
    const t3 = setTimeout(() => setProgress(0), 420);
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
    };
  }, [location.pathname, location.search]);

  if (progress === 0) return null;
  return (
    <div className="fixed top-0 left-0 right-0 z-[105] h-[3px] pointer-events-none">
      <div
        style={{ width: `${progress}%` }}
        className="h-full bg-gradient-to-r from-[#E2682B] via-[#F2B33D] to-[#3E9B6B] transition-all duration-200"
      />
    </div>
  );
}

// ---------- Page Transition ----------
export function PageTransition({ children }: { children: React.ReactNode }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ---------- Floating 3D-Style Hero Objects (layered SVG / CSS 3D) ----------
export function FloatingHero3DObjects() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
      {/* Clay Pot Emblem */}
      <div className="hidden xl:flex bp-float-1 absolute top-8 left-6 w-12 h-12 rounded-2xl bg-white/90 border border-[#EBE4DA] shadow-lg items-center justify-center">
        <svg viewBox="0 0 40 40" className="w-7 h-7">
          <ellipse cx="20" cy="11" rx="9" ry="3.2" fill="#E2682B" />
          <path d="M11 12 C8 19 8 29 14 33 L26 33 C32 29 32 19 29 12 Z" fill="#1E2A5E" />
          <path d="M9.5 18 Q20 22 30.5 18" stroke="#F2B33D" strokeWidth="2.4" fill="none" />
          <circle cx="20" cy="25" r="2.2" fill="#F59E4B" />
        </svg>
      </div>
      {/* Gold Star & Magnifier */}
      <div className="hidden xl:flex bp-float-2 absolute top-14 right-8 w-12 h-12 rounded-2xl bg-[#FDF4DC]/95 border border-[#F2B33D]/40 shadow-lg items-center justify-center text-[#C87A0B]">
        <Star className="w-5 h-5 fill-[#F2B33D] text-[#F2B33D]" />
      </div>
      {/* Location Pin */}
      <div className="hidden xl:flex bp-float-3 absolute bottom-12 left-10 w-11 h-11 rounded-2xl bg-[#FFF0E6]/95 border border-[#E2682B]/30 shadow-md items-center justify-center text-[#E2682B]">
        <MapPin className="w-5 h-5" />
      </div>
      {/* Shopping Bag / Briefcase / Ticket subtle accent */}
      <div className="hidden 2xl:flex bp-float-2 absolute bottom-10 right-12 gap-2">
        <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#EBE4DA] shadow-md flex items-center justify-center text-[#1E2A5E]">
          <ShoppingBag className="w-4 h-4" />
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#EBE4DA] shadow-md flex items-center justify-center text-[#3E9B6B]">
          <Briefcase className="w-4 h-4" />
        </div>
        <div className="w-10 h-10 rounded-xl bg-white/90 border border-[#EBE4DA] shadow-md flex items-center justify-center text-[#E2682B]">
          <Ticket className="w-4 h-4" />
        </div>
      </div>
    </div>
  );
}

// ---------- Auth Split-Screen 3D Neighborhood Scene ----------
export function Auth3DScene() {
  return (
    <div className="relative h-full w-full overflow-hidden rounded-[28px] bg-gradient-to-br from-[#FFF3E6] via-[#FFFBF6] to-[#EEF0FB] border border-[#EBE4DA] p-8 lg:p-10 flex flex-col justify-between">
      {/* Subtle warm radial glow blobs */}
      <div className="absolute -top-20 -right-20 w-72 h-72 rounded-full bg-[#F59E4B]/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -left-16 w-80 h-80 rounded-full bg-[#1E2A5E]/10 blur-3xl pointer-events-none" />

      <div className="relative z-10">
        <img src={BIZPOT_LOGO} alt="BizPot" className="h-12 w-auto object-contain" />
        <h2 className="mt-6 text-2xl lg:text-3xl font-display font-bold text-[#1E2A5E] leading-tight">
          Discover trusted shops, makers &amp; opportunities in your neighborhood.
        </h2>
        <p className="mt-3 text-sm text-[#5B6280] max-w-md leading-relaxed">
          Join thousands of residents and verified Indian vendors connecting across Ahmedabad, Gandhinagar, Vadodara, Calangute, and beyond.
        </p>
      </div>

      {/* Layered Isometric 3D-style Neighborhood Illustration */}
      <div className="relative z-10 my-8 flex items-center justify-center min-h-[260px]">
        <div className="relative w-full max-w-sm h-64" style={{ perspective: '1000px' }}>
          {/* Base isometric neighborhood tile */}
          <div
            className="absolute inset-x-4 bottom-2 h-36 rounded-[26px] bg-white/95 border border-[#EBE4DA] shadow-xl flex items-center justify-around px-4"
            style={{ transform: 'rotateX(22deg) rotateZ(-4deg)' }}
          >
            {/* Shop 1 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-14 rounded-2xl bg-gradient-to-b from-[#E2682B] to-[#F59E4B] shadow-md flex items-center justify-center text-white font-display font-bold text-xs">
                CAFE
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-[#1E2A5E]">Dining</span>
            </div>
            {/* Central Clay Pot Landmark */}
            <div className="flex flex-col items-center -mt-6">
              <div className="w-20 h-20 rounded-3xl bg-[#1E2A5E] shadow-xl flex items-center justify-center border-2 border-[#F2B33D]">
                <Search className="w-8 h-8 text-[#F2B33D]" />
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-[#1E2A5E]">BizPot Hub</span>
            </div>
            {/* Shop 2 */}
            <div className="flex flex-col items-center">
              <div className="w-16 h-14 rounded-2xl bg-gradient-to-b from-[#3E9B6B] to-[#57B885] shadow-md flex items-center justify-center text-white font-display font-bold text-xs">
                SPA
              </div>
              <span className="mt-1.5 text-[11px] font-semibold text-[#1E2A5E]">Wellness</span>
            </div>
          </div>

          {/* Floating badges */}
          <div className="bp-float-1 absolute top-2 left-2 rounded-2xl bg-white border border-[#EBE4DA] shadow-lg px-3.5 py-2.5 flex items-center gap-2">
            <MapPin className="w-4 h-4 text-[#E2682B]" />
            <div>
              <p className="text-xs font-bold text-[#1E2A5E]">Ahmedabad</p>
              <p className="text-[11px] text-[#5B6280]">Verified local pros</p>
            </div>
          </div>

          <div className="bp-float-2 absolute top-4 right-1 rounded-2xl bg-white border border-[#EBE4DA] shadow-lg px-3.5 py-2.5 flex items-center gap-2">
            <Star className="w-4 h-4 fill-[#F2B33D] text-[#F2B33D]" />
            <div>
              <p className="text-xs font-bold text-[#1E2A5E] tabular-nums">4.9 / 5.0</p>
              <p className="text-[11px] text-[#5B6280]">Real neighbor reviews</p>
            </div>
          </div>

          <div className="bp-float-3 absolute bottom-24 right-4 rounded-2xl bg-[#EEF0FB] border border-[#1E2A5E]/15 shadow-md px-3 py-2 flex items-center gap-1.5 text-xs font-semibold text-[#1E2A5E]">
            <Briefcase className="w-3.5 h-3.5 text-[#E2682B]" />
            <span>15+ Open Local Jobs</span>
          </div>
        </div>
      </div>

      {/* Bottom Trust Stats */}
      <div className="relative z-10 grid grid-cols-3 gap-3 pt-4 border-t border-[#EBE4DA]">
        <div>
          <p className="text-lg font-display font-bold text-[#1E2A5E] tabular-nums">2,400+</p>
          <p className="text-xs text-[#5B6280]">Verified Vendors</p>
        </div>
        <div>
          <p className="text-lg font-display font-bold text-[#E2682B] tabular-nums">12</p>
          <p className="text-xs text-[#5B6280]">Core Categories</p>
        </div>
        <div>
          <p className="text-lg font-display font-bold text-[#3E9B6B] tabular-nums">100%</p>
          <p className="text-xs text-[#5B6280]">Free for Users</p>
        </div>
      </div>
    </div>
  );
}
