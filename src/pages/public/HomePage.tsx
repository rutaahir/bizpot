import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Briefcase,
  Building2,
  CalendarHeart,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clock,
  Crown,
  Filter,
  Globe,
  IndianRupee,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
  Store,
  Tag,
  TrendingUp,
  Users,
  UtensilsCrossed,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { INITIAL_TESTIMONIALS } from '../../data/mockData';
import { formatINR, rankListingsForCity } from '../../utils/bizpotRules';
import { Badge, Button, CategoryIcon } from '../../components/ui/Primitives';
import { SafeImage } from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';
import {
  AnimatedCounter,
  FloatingHero3DObjects,
  ScrollReveal,
  Tilt3DCard,
} from '../../components/motion/MotionPrimitives';
import { HowItWorksIllustration } from '../../components/motion/HowItWorksIllustration';
import {
  AmbientBackground,
  AnimatedMeshBackground,
  AnimatedWave,
  BackgroundParticles,
  FloatingGradientOrbs,
  SectionGlow,
  SectionTransition,
} from '../../components/motion/BackgroundSystem';

export function HomePage() {
  const {
    selectedCity,
    setCityModalOpen,
    categories,
    listings,
    offers,
    events,
    jobs,
    products,
    plans,
    marqueeItems,
    heroSlides,
    faqs,
    addToast,
  } = useApp();
  const navigate = useNavigate();

  // Synchronized Hero Banners (Left: Food & Dining, Right: Lifestyle & Spaces)
  const foodSlides = [
    { id: 'food-1', name: 'Gourmet Burger & Craft Grill', image: '/images/hero-food-burger.jpg' },
    { id: 'food-2', name: 'Kesar Courtyard Kitchen', image: '/images/food-dining-lounge.jpg' },
    { id: 'food-3', name: 'Saffron Royal Biryani House', image: '/images/food-indian-biryani.jpg' },
  ];
  const lifestyleSlides = [
    { id: 'life-1', alt: 'Urban Shopping & Lifestyle', image: '/images/hero-shopping-woman.jpg' },
    { id: 'life-2', alt: 'Boutique Cafe & Co-working Space', image: '/images/lifestyle-boutique-space.jpg' },
    { id: 'life-3', alt: 'Contemporary Living & Design Studio', image: '/images/lifestyle-modern-interior.jpg' },
  ];
  const [syncedIdx, setSyncedIdx] = useState(0);
  const [bannerPaused, setBannerPaused] = useState(false);

  // Smart Search Bar state
  const [what, setWhat] = useState('');
  const [where, setWhere] = useState(selectedCity);
  const [catSlug, setCatSlug] = useState('all');

  useEffect(() => {
    setWhere(selectedCity);
  }, [selectedCity]);

  useEffect(() => {
    if (bannerPaused) return;
    const syncTimer = setInterval(() => {
      setSyncedIdx((i) => (i + 1) % foodSlides.length);
    }, 4500);
    return () => clearInterval(syncTimer);
  }, [bannerPaused, foodSlides.length]);

  // Trending listings in selected city (local first, nearby fallback)
  const trending = useMemo(
    () => rankListingsForCity(listings.filter((l) => l.status === 'approved'), selectedCity, 6),
    [listings, selectedCity]
  );

  // "Half Events, Half Jobs" 3 auto-moving carousels
  const [evtCarIdx, setEvtCarIdx] = useState(0);
  const [remoteJobIdx, setRemoteJobIdx] = useState(0);
  const [localProdIdx, setLocalProdIdx] = useState(0);

  const remoteJobs = useMemo(
    () => jobs.filter((j) => j.type === 'Remote' || j.location.toLowerCase().includes('remote')),
    [jobs]
  );
  const localJobs = useMemo(
    () => jobs.filter((j) => j.type !== 'Remote').slice(0, 5),
    [jobs]
  );

  useEffect(() => {
    const id = setInterval(() => {
      setEvtCarIdx((i) => (i + 1) % Math.min(events.length, 5));
      setRemoteJobIdx((i) => (i + 1) % Math.max(remoteJobs.length, 1));
      setLocalProdIdx((i) => (i + 1) % Math.min(products.length, 5));
    }, 4800);
    return () => clearInterval(id);
  }, [events.length, products.length, remoteJobs.length]);

  // How It Works mode (User / Vendor)
  const [howMode, setHowMode] = useState<'user' | 'vendor'>('user');
  // Testimonials slider
  const [testiIdx, setTestiIdx] = useState(0);
  // FAQ Accordion
  const [openFaq, setOpenFaq] = useState<string | null>(faqs[0]?.id || null);
  // Newsletter band
  const [nlEmail, setNlEmail] = useState('');

  const handleSmartSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (what.trim()) params.set('q', what.trim());
    if (where && where !== 'All Cities') params.set('city', where);
    if (catSlug !== 'all') params.set('category', catSlug);
    navigate(`/listings?${params.toString()}`);
  };

  const activeOffers = offers.filter((o) => o.active);
  const activeMarquee = marqueeItems.filter((m) => m.active);
  const activeCategories = useMemo(() => categories.filter((c) => c.active), [categories]);
  const currentFood = foodSlides[syncedIdx % foodSlides.length];
  const currentLifestyle = lifestyleSlides[syncedIdx % lifestyleSlides.length];
  const currentRemoteJob = remoteJobs[remoteJobIdx];
  const currentLocalJob = localJobs[localProdIdx % Math.max(localJobs.length, 1)];

  const categoryStickerMap: Record<string, string> = {
    'cat-restaurants': '/images/cat-restaurants.png',
    'cat-beauty': '/images/cat-beauty.png',
    'cat-education': '/images/cat-education.png',
    'cat-events': '/images/cat-events.png',
    'cat-health': '/images/cat-health.png',
    'cat-home-services': '/images/cat-home.png',
    'cat-professional': '/images/cat-professional.png',
    'cat-real-estate': '/images/cat-real-estate.png',
    'cat-shopping': '/images/cat-fashion.png',
    'cat-tech': '/images/cat-electronics.png',
    'cat-travel': '/images/cat-travel.png',
    'cat-automotive': '/images/cat-automotive.png',
  };

  const goPrevSynced = () => setSyncedIdx((i) => (i - 1 + foodSlides.length) % foodSlides.length);
  const goNextSynced = () => setSyncedIdx((i) => (i + 1) % foodSlides.length);

  return (
    <div>
      {/* 1. HERO SECTION: Full-Viewport (Marquee + Dual Synced Sliders + Continuous Category Marquee) */}
      <section className="relative overflow-hidden bg-[radial-gradient(ellipse_at_top_left,_#FFF0DF_0%,_#FFF9F0_44%,_#EEF2FC_100%)] py-3 lg:py-3.5 lg:h-[calc(100dvh-73px)] lg:min-h-[560px] flex flex-col justify-between">
        {/* Animated 3D/4D Background Aurora Orbs, Dot Grid, Floating Bokeh & Sweeping Wave Ribbons */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <BackgroundParticles variant="warm" count={6} />
          {/* Drifting Aurora Glows */}
          <div className="bp-aurora-1 absolute -top-28 -left-24 w-[440px] h-[440px] rounded-full bg-gradient-to-br from-[#F59E4B]/28 via-[#F2B33D]/18 to-transparent blur-3xl" />
          <div className="bp-aurora-2 absolute -top-24 -right-24 w-[480px] h-[480px] rounded-full bg-gradient-to-bl from-[#1E2A5E]/16 via-[#6378D6]/14 to-transparent blur-3xl" />
          <div className="bp-aurora-1 absolute top-1/3 left-1/2 -translate-x-1/2 w-[520px] h-[280px] rounded-full bg-[#FFE2C2]/25 blur-3xl" />

          {/* Subtle Dot Grids */}
          <div className="hidden md:block bp-dot-grid absolute top-12 left-6 w-36 h-24 opacity-35" />
          <div className="hidden md:block bp-dot-grid absolute bottom-16 right-8 w-44 h-28 opacity-40" />

          {/* Floating Luminous Bokeh Accents */}
          <motion.span
            animate={{ y: [0, -14, 0], opacity: [0.35, 0.7, 0.35] }}
            transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
            className="hidden lg:block absolute top-20 left-[14%] w-3 h-3 rounded-full bg-[#F58220]/40 blur-[1px]"
          />
          <motion.span
            animate={{ y: [0, 12, 0], opacity: [0.3, 0.65, 0.3] }}
            transition={{ duration: 7.5, repeat: Infinity, ease: 'easeInOut', delay: 1 }}
            className="hidden lg:block absolute top-28 right-[18%] w-2.5 h-2.5 rounded-full bg-[#13204F]/30 blur-[1px]"
          />

          {/* Sweeping Bottom-Left Navy & Orange 3D Ribbon */}
          <svg
            viewBox="0 0 600 260"
            className="bp-wave-drift absolute -bottom-10 -left-20 w-[340px] sm:w-[460px] lg:w-[580px] h-auto opacity-95"
          >
            <defs>
              <linearGradient id="bpWaveOrangeL" x1="0" y1="0" x2="1" y2="1">
                <stop offset="0%" stopColor="#F7A942" stopOpacity="0.52" />
                <stop offset="100%" stopColor="#F58220" stopOpacity="0.18" />
              </linearGradient>
              <linearGradient id="bpWaveNavyL" x1="0" y1="0" x2="1" y2="0">
                <stop offset="0%" stopColor="#0B163F" />
                <stop offset="100%" stopColor="#1E3278" />
              </linearGradient>
            </defs>
            <path
              d="M0,125 C120,175 215,235 380,218 C465,208 535,238 600,260 L0,260 Z"
              fill="url(#bpWaveOrangeL)"
            />
            <path
              d="M0,155 C95,185 175,225 300,260 L0,260 Z"
              fill="url(#bpWaveNavyL)"
            />
          </svg>

          {/* Sweeping Bottom-Right Apricot & Navy 3D Ribbon */}
          <svg
            viewBox="0 0 600 260"
            className="bp-wave-drift absolute -bottom-10 -right-20 w-[340px] sm:w-[460px] lg:w-[580px] h-auto opacity-95"
            style={{ animationDelay: '-4s' }}
          >
            <defs>
              <linearGradient id="bpWaveOrangeR" x1="1" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F58220" stopOpacity="0.5" />
                <stop offset="100%" stopColor="#F7C27D" stopOpacity="0.2" />
              </linearGradient>
              <linearGradient id="bpWaveNavyR" x1="1" y1="0" x2="0" y2="0">
                <stop offset="0%" stopColor="#0B163F" />
                <stop offset="100%" stopColor="#1E3278" />
              </linearGradient>
            </defs>
            <path
              d="M600,110 C470,170 360,225 190,215 C110,210 55,235 0,260 L600,260 Z"
              fill="url(#bpWaveOrangeR)"
            />
            <path
              d="M600,150 C500,190 420,230 300,260 L600,260 Z"
              fill="url(#bpWaveNavyR)"
            />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-[1400px] mx-auto px-4 sm:px-6 flex-1 min-h-0 flex flex-col justify-between gap-2.5 lg:gap-3">
          {/* (a) Top Hero Continuous Marquee Bar */}
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
            className="shrink-0 rounded-full bg-white/95 backdrop-blur-md border border-[#EBE4DA]/90 shadow-[0_8px_24px_-10px_rgba(19,32,79,0.12)] px-2 py-1.5 flex items-center gap-2.5 overflow-hidden"
          >
            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#13204F] to-[#24367A] text-white px-3 py-1 text-[11px] font-bold tracking-wide shrink-0 shadow-xs">
              <Sparkles className="w-3 h-3 text-[#F7A942]" />
              <span>LIVE</span>
            </span>

            <div className="bp-marquee-wrap flex-1 min-w-0 overflow-hidden">
              <div className="bp-marquee-track-left gap-7 items-center">
                {[...activeMarquee, ...activeMarquee].map((m, idx) => (
                  <Link
                    key={`${m.id}-${idx}`}
                    to={m.link}
                    className="inline-flex items-center gap-2 text-xs font-semibold text-[#1E2A5E] hover:text-[#E2682B] whitespace-nowrap transition-colors"
                  >
                    <Badge variant="orange">{m.badge}</Badge>
                    <span>{m.text}</span>
                    <span className="text-[#D8CBB8] ml-3" aria-hidden="true">◆</span>
                  </Link>
                ))}
              </div>
            </div>

            <Link
              to="/offers"
              className="inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] hover:brightness-105 text-white text-[11px] sm:text-xs font-bold px-3.5 py-1.5 shadow-sm transition-all active:scale-95 shrink-0"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </motion.div>

          {/* (b) Synchronized Dual 3D Image Banner Sliders (Fill Remaining Viewport Height) */}
          <div
            onMouseEnter={() => setBannerPaused(true)}
            onMouseLeave={() => setBannerPaused(false)}
            className="flex-1 min-h-0 grid grid-cols-1 lg:grid-cols-2 gap-4 xl:gap-5 items-stretch"
          >
            {/* LEFT BANNER SLIDER: Food & Dining */}
            <Tilt3DCard className="h-full min-h-[250px] sm:min-h-[300px] lg:min-h-0">
              <div
                onClick={() => navigate('/categories/restaurants')}
                role="region"
                aria-label="Food and Dining banner slider"
                className="relative h-full w-full rounded-[24px] overflow-hidden shadow-[0_22px_50px_-14px_rgba(15,24,52,0.38)] border border-white/70 cursor-pointer group"
                style={{ perspective: '1200px' }}
              >
                <AnimatePresence mode="sync">
                  <motion.div
                    key={currentFood.id}
                    initial={{ opacity: 0, scale: 1.09, x: 32, rotateY: 5 }}
                    animate={{ opacity: 1, scale: 1, x: 0, rotateY: 0 }}
                    exit={{ opacity: 0, scale: 0.96, x: -32, rotateY: -5 }}
                    transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={currentFood.image}
                      alt={currentFood.name}
                      className="bp-ken-burns w-full h-full object-cover object-center"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Top & Bottom Vignettes for Crisp Name Pills */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-black/35 to-transparent" />
                <div className="pointer-events-none absolute inset-x-0 bottom-0 h-24 bg-gradient-to-t from-black/55 via-black/15 to-transparent" />

                {/* Top-Left Impressive Slider Title Badge: Food & Dining */}
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5 }}
                  className="absolute top-3.5 left-4 z-20 inline-flex items-center gap-2 rounded-full bg-[#0C1428]/72 backdrop-blur-xl text-white px-3.5 py-1.5 text-xs sm:text-sm font-display font-bold tracking-wide border border-white/25 shadow-[0_8px_24px_-6px_rgba(0,0,0,0.5)]"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] flex items-center justify-center shadow-inner">
                    <UtensilsCrossed className="w-3.5 h-3.5 text-white" />
                  </span>
                  <span>Food &amp; Dining</span>
                </motion.div>

                {/* Synchronized Left/Right Controls */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrevSynced();
                  }}
                  aria-label="Previous banner"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#13204F] shadow-lg flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNextSynced();
                  }}
                  aria-label="Next banner"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#13204F] shadow-lg flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Bottom-Left Food Name Pill + Pagination Dots */}
                <div className="absolute bottom-3.5 left-4 right-4 z-20 flex items-center justify-between gap-3">
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={currentFood.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -8 }}
                      transition={{ duration: 0.35 }}
                      className="inline-flex items-center gap-2 rounded-full bg-white/92 backdrop-blur-md text-[#13204F] px-3 py-1 text-xs font-display font-bold shadow-lg border border-white"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#F58220] animate-pulse" />
                      <span>{currentFood.name}</span>
                    </motion.span>
                  </AnimatePresence>

                  <div className="flex items-center gap-1.5">
                    {foodSlides.map((s, idx) => (
                      <button
                        key={s.id}
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setSyncedIdx(idx);
                        }}
                        aria-label={`Go to banner ${idx + 1}`}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          idx === syncedIdx ? 'w-6 bg-[#F58220]' : 'w-1.5 bg-white/70 hover:bg-white'
                        }`}
                      />
                    ))}
                  </div>
                </div>

                {/* Synchronized Animated Progress Bar */}
                <motion.div
                  key={`food-prog-${syncedIdx}-${bannerPaused}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: bannerPaused ? 0 : 1 }}
                  transition={{ duration: 4.5, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                  className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F58220] to-[#F2B33D] z-20"
                />
              </div>
            </Tilt3DCard>

            {/* RIGHT BANNER SLIDER: Lifestyle & Spaces */}
            <Tilt3DCard className="h-full min-h-[250px] sm:min-h-[300px] lg:min-h-0">
              <div
                onClick={() => navigate('/listings')}
                role="region"
                aria-label="Lifestyle and Spaces banner slider"
                className="relative h-full w-full rounded-[24px] overflow-hidden shadow-[0_22px_50px_-14px_rgba(19,32,79,0.24)] border border-white cursor-pointer group"
                style={{ perspective: '1200px' }}
              >
                <AnimatePresence mode="sync">
                  <motion.div
                    key={currentLifestyle.id}
                    initial={{ opacity: 0, scale: 1.09, x: 32, rotateY: 5 }}
                    animate={{ opacity: 1, scale: 1, x: 0, rotateY: 0 }}
                    exit={{ opacity: 0, scale: 0.96, x: -32, rotateY: -5 }}
                    transition={{ duration: 0.78, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute inset-0"
                  >
                    <img
                      src={currentLifestyle.image}
                      alt={currentLifestyle.alt}
                      className="bp-ken-burns w-full h-full object-cover object-center"
                    />
                  </motion.div>
                </AnimatePresence>

                {/* Subtle Top Vignette for Badge Readability */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-20 bg-gradient-to-b from-[#0D1B4C]/30 to-transparent" />

                {/* Top-Left Impressive Slider Title Badge: Lifestyle & Spaces */}
                <motion.div
                  initial={{ opacity: 0, x: -12 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ duration: 0.5, delay: 0.05 }}
                  className="absolute top-3.5 left-4 z-20 inline-flex items-center gap-2 rounded-full bg-[#13204F]/82 backdrop-blur-xl text-white px-3.5 py-1.5 text-xs sm:text-sm font-display font-bold tracking-wide border border-white/25 shadow-[0_8px_24px_-6px_rgba(19,32,79,0.5)]"
                >
                  <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F2B33D] to-[#F58220] flex items-center justify-center shadow-inner">
                    <Sparkles className="w-3.5 h-3.5 text-[#13204F]" />
                  </span>
                  <span>Lifestyle &amp; Spaces</span>
                </motion.div>

                {/* Synchronized Left/Right Controls */}
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goPrevSynced();
                  }}
                  aria-label="Previous banner"
                  className="absolute left-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#13204F] shadow-lg flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    goNextSynced();
                  }}
                  aria-label="Next banner"
                  className="absolute right-3 top-1/2 -translate-y-1/2 z-20 w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-white/90 hover:bg-white text-[#13204F] shadow-lg flex items-center justify-center opacity-85 group-hover:opacity-100 transition-all hover:scale-110 cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Bottom-Right Pagination Dots Only */}
                <div className="absolute bottom-3.5 right-4 z-20 flex items-center gap-1.5">
                  {lifestyleSlides.map((s, idx) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setSyncedIdx(idx);
                      }}
                      aria-label={`Go to banner ${idx + 1}`}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        idx === syncedIdx ? 'w-6 bg-[#F58220]' : 'w-1.5 bg-white/75 hover:bg-white'
                      }`}
                    />
                  ))}
                </div>

                {/* Synchronized Animated Progress Bar */}
                <motion.div
                  key={`life-prog-${syncedIdx}-${bannerPaused}`}
                  initial={{ scaleX: 0 }}
                  animate={{ scaleX: bannerPaused ? 0 : 1 }}
                  transition={{ duration: 4.5, ease: 'linear' }}
                  style={{ transformOrigin: 'left' }}
                  className="absolute bottom-0 left-0 right-0 h-1 bg-gradient-to-r from-[#13204F] via-[#F58220] to-[#F2B33D] z-20"
                />
              </div>
            </Tilt3DCard>
          </div>

          {/* (c) Continuous Moving "Shop by Category" Strip (All Categories from Categories Page) */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.55, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="shrink-0 relative rounded-[24px] bg-white/96 backdrop-blur-xl border border-white shadow-[0_18px_46px_-14px_rgba(19,32,79,0.16)] px-3 sm:px-5 py-2.5 sm:py-3 overflow-hidden"
          >
            {/* Centered Title with Horizontal Lines + View All */}
            <div className="flex items-center justify-between gap-3 mb-2 px-1">
              <span className="hidden sm:block h-px flex-1 bg-gradient-to-r from-transparent to-[#E5DFD5]" />
              <h2 className="text-base sm:text-lg font-display font-extrabold text-[#13204F] tracking-tight whitespace-nowrap">
                Shop by <span className="text-[#F06B22]">Category</span>
              </h2>
              <span className="hidden sm:block h-px flex-1 bg-gradient-to-l from-transparent to-[#E5DFD5]" />
              <Link
                to="/categories"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#E2682B] hover:text-[#13204F] transition-colors shrink-0"
              >
                <span>All {activeCategories.length}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>

            {/* Edge Fade Masks + Continuous Infinite Marquee */}
            <div className="relative bp-category-marquee-wrap overflow-hidden py-0.5">
              <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent z-10" />

              <div className="bp-category-marquee-track gap-3 items-stretch">
                {[...activeCategories, ...activeCategories].map((cat, idx) => {
                  const stickerSrc = categoryStickerMap[cat.id];
                  return (
                    <Link
                      key={`${cat.id}-${idx}`}
                      to={`/categories/${cat.slug}`}
                      className="group w-[116px] sm:w-[128px] shrink-0 rounded-2xl bg-[#FFF6EE] hover:bg-[#FFEBD9] border border-[#F4E6D8] hover:border-[#F58220]/50 p-2 flex flex-col items-center justify-between text-center transition-all duration-200 hover:-translate-y-1 hover:shadow-[0_12px_24px_-8px_rgba(240,107,34,0.28)]"
                    >
                      <div className="w-12 h-12 sm:w-14 sm:h-14 rounded-xl overflow-hidden flex items-center justify-center transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2">
                        {stickerSrc ? (
                          <img
                            src={stickerSrc}
                            alt={cat.name}
                            className={`w-full h-full ${
                              cat.id === 'cat-restaurants'
                                ? 'object-cover rounded-xl shadow-sm'
                                : 'object-contain drop-shadow-xs'
                            }`}
                          />
                        ) : (
                          <div
                            style={{
                              background: `linear-gradient(135deg, ${cat.color}, #13204F)`,
                            }}
                            className="w-11 h-11 rounded-xl text-white flex items-center justify-center shadow-[0_8px_18px_-6px_rgba(19,32,79,0.4)]"
                          >
                            <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                          </div>
                        )}
                      </div>
                      <div className="mt-1.5 w-full flex items-center justify-center gap-1">
                        <span className="text-[11px] font-display font-bold text-[#13204F] group-hover:text-[#E25A1D] truncate">
                          {cat.name}
                        </span>
                        <span className="w-3.5 h-3.5 rounded-full bg-white shadow-xs flex items-center justify-center text-[#13204F] group-hover:bg-[#F06B22] group-hover:text-white transition-colors shrink-0">
                          <ArrowRight className="w-2 h-2" />
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. SMART NEIGHBORHOOD SEARCH BAR */}
      <section aria-label="Smart neighborhood search" className="relative overflow-hidden bg-[#FFFCF7] py-5">
        <AnimatedMeshBackground variant="ivory" withSweep />
        <FloatingGradientOrbs tone="ivory" />
        <BackgroundParticles variant="warm" count={4} />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6">
          <form
            onSubmit={handleSmartSearch}
            className="rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] shadow-sm p-2.5 grid grid-cols-1 md:grid-cols-12 gap-2 items-center"
          >
            <div className="md:col-span-5 relative">
              <Search className="w-4 h-4 text-[#E2682B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                value={what}
                onChange={(e) => setWhat(e.target.value)}
                placeholder="What are you looking for? (e.g. cafe, spa, dentist, solar...)"
                aria-label="Search keyword"
                className="w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-white border border-[#EBE4DA] text-xs sm:text-sm text-[#1B2140] focus:border-[#E2682B] outline-none"
              />
            </div>

            <div className="md:col-span-3 relative">
              <MapPin className="w-4 h-4 text-[#E2682B] absolute left-3.5 top-1/2 -translate-y-1/2" />
              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="w-full min-h-[42px] pl-10 pr-3 rounded-xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 text-left text-xs sm:text-sm font-medium text-[#1E2A5E] flex items-center justify-between cursor-pointer"
              >
                <span className="truncate">{where}</span>
                <ChevronDown className="w-4 h-4 text-[#5B6280] shrink-0" />
              </button>
            </div>

            <div className="md:col-span-2">
              <select
                value={catSlug}
                onChange={(e) => setCatSlug(e.target.value)}
                aria-label="Filter by category"
                className="w-full min-h-[42px] px-3 rounded-xl bg-white border border-[#EBE4DA] text-xs sm:text-sm text-[#1E2A5E] outline-none focus:border-[#E2682B] cursor-pointer"
              >
                <option value="all">All Categories</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="md:col-span-2">
              <Button type="submit" variant="primary" size="md" className="w-full min-h-[42px]">
                <Search className="w-4 h-4" />
                <span>Discover</span>
              </Button>
            </div>
          </form>
        </div>
      </section>

      {/* 4. TRENDING LISTINGS IN SELECTED CITY (Local first, then nearby) */}
      <section className="relative overflow-hidden py-14 bg-gradient-to-br from-[#FFF9F0] via-[#FFF4E6] to-[#FFFCF7]">
        <FloatingGradientOrbs tone="peach" />
        <SectionTransition edge="top" fromColor="rgba(255,252,247,0.85)" />
        <SectionTransition edge="bottom" fromColor="rgba(255,249,240,0.85)" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#E2682B]">
                  {trending.includesNearby
                    ? `Local in ${selectedCity} (${trending.localCount}) + top picks from nearby cities`
                    : `Handpicked favorites in ${selectedCity}`}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#1E2A5E]">
                  Trending in {selectedCity}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <Button variant="secondary" size="sm" onClick={() => setCityModalOpen(true)}>
                  <MapPin className="w-3.5 h-3.5 text-[#E2682B]" />
                  Change city
                </Button>
                <Link
                  to={`/listings?city=${encodeURIComponent(selectedCity)}`}
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E2A5E] hover:text-[#E2682B]"
                >
                  <span>See all</span>
                  <ArrowRight className="w-4 h-4" />
                </Link>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {trending.items.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 5. FEATURED OFFERS & PROMOTIONS ROW */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#FFF9F0] via-[#FFF0DF]/65 to-[#FFFCF7] py-14">
        <FloatingGradientOrbs tone="peach" />
        <SectionGlow color="orange" position="right" />
        <SectionGlow color="orange" position="left" className="opacity-65" />
        <BackgroundParticles variant="sparkles" count={6} />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-semibold text-[#E2682B]">Weekend Mega Offers · Spotlight · New Arrivals</p>
              <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#1E2A5E]">
                Featured Offers &amp; Promotions
              </h2>
            </div>
            <Link to="/offers" className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#1E2A5E] hover:text-[#E2682B]">
              <span>View all offers</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { label: 'Weekend Mega Offers', offer: activeOffers.find((o) => o.spotlightType === 'weekend') || activeOffers[0], accent: '#E2682B' },
              { label: 'Featured Business Spotlight', offer: activeOffers.find((o) => o.spotlightType === 'spotlight') || activeOffers[1], accent: '#1E2A5E' },
              { label: 'New Arrival Promotions', offer: activeOffers.find((o) => o.spotlightType === 'new-arrival') || activeOffers[2], accent: '#3E9B6B' },
            ].map(({ label, offer, accent }) =>
              offer ? (
                <article key={offer.id} className="bp-card bp-card-hover rounded-[22px] overflow-hidden flex flex-col">
                  <div className="relative h-44 overflow-hidden">
                    <SafeImage src={offer.image} alt={offer.title} className="w-full h-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#1E2A5E]/75 via-transparent to-transparent" />
                    <span
                      style={{ backgroundColor: accent }}
                      className="absolute top-3 left-3 text-white text-[11px] font-bold px-3 py-1 rounded-xl"
                    >
                      {label}
                    </span>
                    <span className="absolute bottom-3 left-3 text-white font-display font-bold text-sm">
                      {offer.badge} · {offer.city}
                    </span>
                  </div>
                  <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                    <div>
                      <p className="text-xs font-semibold text-[#5B6280]">{offer.vendorName}</p>
                      <h3 className="mt-1 text-base font-display font-bold text-[#1E2A5E]">{offer.title}</h3>
                      <p className="mt-1.5 text-xs text-[#5B6280] leading-relaxed">{offer.subtitle}</p>
                    </div>
                    <div className="flex items-center justify-between pt-3 border-t border-[#EBE4DA]">
                      <span className="font-mono-num text-xs font-bold text-[#E2682B]">Code: {offer.code}</span>
                      <Link to={`/listings/${offer.listingId}`} className="text-xs font-semibold text-[#1E2A5E] hover:text-[#E2682B]">
                        View offer &rarr;
                      </Link>
                    </div>
                  </div>
                </article>
              ) : null
            )}
          </div>
        </ScrollReveal>
        </div>
      </section>

      {/* 6. "EVENTS · JOBS · LOCAL HIRING" — 3D Frosted Showcase (Device Height + 40/30/30 Split) */}
      <section className="relative overflow-hidden py-8 sm:py-10 lg:py-5 lg:h-[calc(100dvh-73px)] lg:min-h-[600px] flex flex-col justify-between bg-gradient-to-b from-[#EDF2FC] via-[#F7F9FE] to-[#E6ECFA]">
        {/* Animated 3D/4D Background Skyline, Aurora Glows, Dot Grids, Floating 3D Objects & Sweeping Waves */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <img
            src="/images/media-skyline.jpg"
            alt=""
            className="absolute right-0 top-0 h-72 w-1/2 object-cover opacity-[0.07] mix-blend-multiply"
          />
          <div className="bp-aurora-1 absolute -top-24 left-1/4 w-[420px] h-[420px] rounded-full bg-[#DCE6FF]/70 blur-3xl" />
          <div className="bp-aurora-2 absolute bottom-10 right-1/4 w-[380px] h-[380px] rounded-full bg-[#FFE2C2]/45 blur-3xl" />
          <div className="hidden md:block bp-dot-grid absolute top-24 left-6 w-28 h-20 opacity-45" />
          <div className="hidden md:block bp-dot-grid absolute top-32 right-6 w-28 h-20 opacity-45" />
          <div className="hidden md:block bp-dot-grid absolute bottom-12 right-[22%] w-24 h-16 opacity-35" />
          <BackgroundParticles variant="navy" count={6} />

          {/* Floating 3D Megaphone (Top Left) */}
          <div className="bp-float-1 hidden lg:block absolute top-14 left-8 xl:left-14 w-20 h-20 drop-shadow-[0_14px_24px_rgba(19,32,79,0.22)]">
            <svg viewBox="0 0 96 96" className="w-full h-full">
              <g transform="rotate(-18 48 48)">
                <path d="M22 40 L62 22 L62 70 L22 52 Z" fill="#1E2F6F" />
                <ellipse cx="62" cy="46" rx="9" ry="24" fill="#E8EEF9" stroke="#13204F" strokeWidth="3" />
                <rect x="14" y="39" width="12" height="14" rx="5" fill="#F58220" />
                <path d="M28 53 L34 72 L24 74 L19 54 Z" fill="#F58220" />
                <path d="M76 34 L86 28 M78 46 L90 46 M76 58 L86 64" stroke="#F58220" strokeWidth="3.5" strokeLinecap="round" />
              </g>
            </svg>
          </div>

          {/* Floating 3D Orange Location Pin (Top Right) */}
          <div className="bp-float-2 hidden lg:block absolute top-12 right-10 xl:right-16 w-14 h-14 drop-shadow-[0_12px_20px_rgba(226,104,43,0.3)]">
            <svg viewBox="0 0 64 64" className="w-full h-full">
              <path
                d="M32 6 C20 6 11 15 11 27 C11 42 32 58 32 58 C32 58 53 42 53 27 C53 15 44 6 32 6 Z"
                fill="url(#oppPinGrad)"
              />
              <circle cx="32" cy="26" r="8.5" fill="#FFFFFF" />
              <defs>
                <linearGradient id="oppPinGrad" x1="0" y1="0" x2="1" y2="1">
                  <stop offset="0%" stopColor="#F7A942" />
                  <stop offset="100%" stopColor="#E25A1D" />
                </linearGradient>
              </defs>
            </svg>
          </div>

          {/* Floating 3D Miniature Storefront (Bottom Right) */}
          <div className="bp-float-3 hidden lg:block absolute bottom-4 right-8 xl:right-14 w-24 h-24 drop-shadow-[0_16px_28px_rgba(19,32,79,0.28)] z-10">
            <svg viewBox="0 0 96 96" className="w-full h-full">
              <rect x="20" y="42" width="56" height="36" rx="6" fill="#FFFFFF" stroke="#DCE4F5" strokeWidth="2" />
              <path d="M16 42 L26 26 H70 L80 42 Z" fill="#F58220" />
              <path d="M26 26 L31 42 M40 26 L42 42 M56 26 L54 42 M70 26 L65 42" stroke="#FFF3E6" strokeWidth="3" />
              <rect x="30" y="54" width="16" height="24" rx="3" fill="#1E3278" />
              <rect x="52" y="52" width="16" height="14" rx="3" fill="#DDE7FA" />
              <path d="M62 12 C56 12 51 17 51 23 C51 31 62 40 62 40 C62 40 73 31 73 23 C73 17 68 12 62 12 Z" fill="#E04A38" />
              <circle cx="62" cy="22" r="4" fill="#FFFFFF" />
            </svg>
          </div>

          {/* Sweeping Bottom-Left Navy & Orange Wave Ribbon */}
          <svg viewBox="0 0 600 220" className="bp-wave-drift absolute -bottom-8 -left-16 w-[360px] sm:w-[480px] lg:w-[600px] h-auto">
            <path d="M0,90 C130,145 230,195 400,175 C490,165 550,195 600,220 L0,220 Z" fill="#F7A942" fillOpacity="0.48" />
            <path d="M0,125 C110,160 200,195 340,220 L0,220 Z" fill="#0D1B4C" />
          </svg>

          {/* Sweeping Bottom-Right Apricot & Navy Wave Ribbon */}
          <svg
            viewBox="0 0 600 220"
            className="bp-wave-drift absolute -bottom-8 -right-16 w-[360px] sm:w-[480px] lg:w-[600px] h-auto"
            style={{ animationDelay: '-4s' }}
          >
            <path d="M600,75 C470,135 350,190 180,180 C95,175 45,200 0,220 L600,220 Z" fill="#F5A45B" fillOpacity="0.52" />
            <path d="M600,120 C490,165 400,200 270,220 L600,220 Z" fill="#0D1B4C" />
          </svg>
        </div>

        <div className="relative z-10 w-full max-w-[1380px] mx-auto px-4 sm:px-6 flex-1 min-h-0 flex flex-col justify-between">
          <ScrollReveal className="flex-1 min-h-0 flex flex-col justify-between gap-3">
            {/* Section Header with Top-Right Link */}
            <div className="relative text-center max-w-3xl mx-auto md:max-w-none shrink-0">
              <div className="max-w-3xl mx-auto">
                <div className="inline-flex items-center gap-2 rounded-full bg-white/90 backdrop-blur-md border border-white shadow-[0_6px_20px_-6px_rgba(19,32,79,0.16)] px-3.5 py-1 text-xs font-bold text-[#13204F] mb-2">
                  <Sparkles className="w-3.5 h-3.5 text-[#F58220]" />
                  <span>Discover Opportunities</span>
                  <ChevronRight className="w-3.5 h-3.5 text-[#8E94AC]" />
                </div>

                <div className="flex items-center justify-center gap-3 sm:gap-5">
                  {/* Decorative Left Rays */}
                  <svg viewBox="0 0 48 36" className="hidden sm:block w-9 h-7 shrink-0" aria-hidden="true">
                    <path d="M6 6 L38 14 M2 18 L40 20 M10 30 L38 26" stroke="#F58220" strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                  <h2 className="text-2xl sm:text-3xl lg:text-[36px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-tight">
                    Events <span className="text-[#F58220]">•</span> Jobs <span className="text-[#F58220]">•</span> Local Hiring
                  </h2>
                  {/* Decorative Right Rays */}
                  <svg viewBox="0 0 48 36" className="hidden sm:block w-9 h-7 shrink-0" aria-hidden="true">
                    <path d="M42 6 L10 14 M46 18 L8 20 M38 30 L10 26" stroke="#F58220" strokeWidth="3.2" strokeLinecap="round" />
                  </svg>
                </div>

                <p className="mt-1.5 text-xs sm:text-sm text-[#4A5374] font-medium">
                  Stay informed, find opportunities and grow locally with BizPot
                </p>
              </div>

              <Link
                to="/listings"
                className="mt-3 md:mt-0 md:absolute md:right-0 md:top-1 inline-flex items-center gap-1.5 rounded-full bg-white/92 hover:bg-white backdrop-blur-md border border-white shadow-[0_6px_20px_-6px_rgba(19,32,79,0.16)] px-4 py-1.5 text-xs font-bold text-[#13204F] hover:text-[#E2682B] transition-all hover:scale-[1.03]"
              >
                <span>Explore all opportunities</span>
                <ArrowRight className="w-3.5 h-3.5 text-[#F58220]" />
              </Link>
            </div>

            {/* 3-Card Frosted Glass Stage (40% Events / 30% Remote Jobs / 30% Local Hiring) */}
            <div className="relative flex-1 min-h-0 flex flex-col justify-center">
              <button
                type="button"
                onClick={() => {
                  setEvtCarIdx((i) => (i - 1 + Math.min(events.length, 5)) % Math.min(events.length, 5));
                  setRemoteJobIdx((i) => (i - 1 + remoteJobs.length) % remoteJobs.length);
                  setLocalProdIdx((i) => (i - 1 + Math.min(products.length, 5)) % Math.min(products.length, 5));
                }}
                aria-label="Previous opportunities"
                className="hidden xl:flex absolute -left-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#13204F] shadow-xl border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => {
                  setEvtCarIdx((i) => (i + 1) % Math.min(events.length, 5));
                  setRemoteJobIdx((i) => (i + 1) % remoteJobs.length);
                  setLocalProdIdx((i) => (i + 1) % Math.min(products.length, 5));
                }}
                aria-label="Next opportunities"
                className="hidden xl:flex absolute -right-5 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#13204F] shadow-xl border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
              >
                <ChevronRight className="w-5 h-5" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-[4fr_3fr_3fr] gap-5 items-stretch h-full">
                {/* CARD 1: Upcoming Events */}
                {events[evtCarIdx] && (
                  <Tilt3DCard className="h-full">
                    <div className="h-full rounded-[30px] bg-white/65 backdrop-blur-xl p-2.5 border border-white/90 shadow-[0_24px_56px_-16px_rgba(19,32,79,0.18)] flex flex-col">
                      <div className="flex-1 rounded-[24px] bg-white p-4 flex flex-col justify-between shadow-xs border border-[#EEF1F8]">
                        <div>
                          {/* Banner Image + Floating Pill + Date Badge */}
                          <div className="relative h-44 rounded-2xl overflow-hidden group">
                            <AnimatePresence mode="wait">
                              <motion.div
                                key={events[evtCarIdx].id}
                                initial={{ opacity: 0.4, scale: 1.05 }}
                                animate={{ opacity: 1, scale: 1 }}
                                exit={{ opacity: 0.4 }}
                                transition={{ duration: 0.5 }}
                                className="w-full h-full"
                              >
                                <SafeImage
                                  src={events[evtCarIdx].image}
                                  alt={events[evtCarIdx].title}
                                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                />
                              </motion.div>
                            </AnimatePresence>
                            <div className="absolute inset-0 bg-gradient-to-t from-black/35 via-transparent to-black/15" />

                            <span className="absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white px-3 py-1 text-[11px] font-bold shadow-md">
                              <CalendarHeart className="w-3.5 h-3.5" />
                              <span>Upcoming Events</span>
                            </span>

                            <Link
                              to="/events"
                              aria-label="Open events"
                              className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#13204F] shadow-md flex items-center justify-center transition-transform hover:scale-110"
                            >
                              <ArrowRight className="w-3.5 h-3.5" />
                            </Link>

                            {/* Date Box Badge */}
                            <div className="absolute bottom-3 right-3 rounded-xl bg-white/95 backdrop-blur-md px-2.5 py-1.5 text-center shadow-lg border border-white">
                              <p className="text-sm font-display font-extrabold text-[#13204F] leading-none">
                                {events[evtCarIdx].date.split(' ')[0] || '12'}
                              </p>
                              <p className="text-[10px] font-bold text-[#E2682B] uppercase mt-0.5">
                                {events[evtCarIdx].date.split(' ')[1] || 'Dec'}
                              </p>
                            </div>
                          </div>

                          {/* Meta + Title + Description */}
                          <div className="mt-3.5 flex items-center gap-3 text-[11px] font-semibold text-[#5B6280]">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3.5 h-3.5 text-[#E2682B]" />
                              {events[evtCarIdx].city}
                            </span>
                            <span className="text-[#D8CBB8]">|</span>
                            <span className="inline-flex items-center gap-1">
                              <Clock className="w-3.5 h-3.5 text-[#E2682B]" />
                              9:00 AM
                            </span>
                          </div>

                          <h3 className="mt-2 text-base font-display font-bold text-[#0F1B44] leading-snug line-clamp-2">
                            {events[evtCarIdx].title}
                          </h3>
                          <p className="mt-1.5 text-xs text-[#5B6280] leading-relaxed line-clamp-2">
                            {events[evtCarIdx].description}
                          </p>
                        </div>

                        {/* Footer */}
                        <div className="mt-4 pt-3 border-t border-[#F0F2F7] flex items-center justify-between">
                          <span className="inline-flex items-center rounded-full bg-[#E8F7EE] text-[#227D4C] px-3 py-1 text-xs font-bold tabular-nums">
                            {events[evtCarIdx].price === 0 ? 'Free Entry' : formatINR(events[evtCarIdx].price)}
                          </span>
                          <Link
                            to="/events"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#13204F] hover:text-[#E2682B] transition-colors"
                          >
                            <span>View Event</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                )}

                {/* CARD 2: Remote Jobs (Photo-free Structured Job Details + 3D Briefcase) */}
                {currentRemoteJob && (
                  <Tilt3DCard className="h-full relative">
                    {/* Floating 3D Navy Briefcase on Top-Right */}
                    <div className="bp-float-2 pointer-events-none hidden sm:block absolute -top-6 -right-3 z-30 w-16 h-16 drop-shadow-[0_14px_22px_rgba(19,32,79,0.38)]" aria-hidden="true">
                      <svg viewBox="0 0 72 72" className="w-full h-full">
                        <g transform="rotate(10 36 36)">
                          <path d="M26 20 V15 C26 12 28.5 10 31.5 10 H40.5 C43.5 10 46 12 46 15 V20" fill="none" stroke="#13204F" strokeWidth="4" strokeLinecap="round" />
                          <rect x="10" y="20" width="52" height="38" rx="9" fill="#1D3682" />
                          <path d="M10 30 Q36 38 62 30 L62 24 Q36 20 10 24 Z" fill="#2A49A8" />
                          <rect x="31" y="31" width="10" height="8" rx="2.5" fill="#F59E4B" />
                        </g>
                      </svg>
                    </div>

                    <div className="h-full lg:-translate-y-2 rounded-[30px] bg-white/85 backdrop-blur-xl p-2.5 border-2 border-[#4C6EF5]/45 shadow-[0_30px_70px_-14px_rgba(37,65,178,0.35)] flex flex-col">
                      <div className="flex-1 rounded-[24px] bg-gradient-to-b from-white to-[#F6F8FF] p-4 sm:p-5 flex flex-col justify-between border border-[#E1E8FA]">
                        <div>
                          {/* Header Badges */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#1D3FA6] to-[#2955D9] text-white px-3 py-1 text-[11px] font-bold shadow-sm">
                              <Briefcase className="w-3.5 h-3.5" />
                              <span>Remote Jobs</span>
                            </span>
                            <span className="rounded-full bg-[#E8EEFC] text-[#1D3B96] px-2.5 py-0.5 text-[10px] font-bold tabular-nums">
                              {currentRemoteJob.applicantsCount} applicants
                            </span>
                          </div>

                          <AnimatePresence mode="wait">
                            <motion.div
                              key={currentRemoteJob.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.3 }}
                              className="mt-3"
                            >
                              {/* Post Name & Company */}
                              <h3 className="text-base sm:text-[17px] font-display font-extrabold text-[#0F1B44] leading-snug line-clamp-2">
                                {currentRemoteJob.title}
                              </h3>
                              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#2955D9]">
                                <Building2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{currentRemoteJob.companyName}</span>
                              </p>

                              {/* Structured 2x2 Job Details Grid */}
                              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                                <div className="rounded-xl bg-white border border-[#E3E9F8] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <Globe className="w-3 h-3 text-[#2955D9]" /> Location
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentRemoteJob.location}</p>
                                </div>
                                <div className="rounded-xl bg-white border border-[#E3E9F8] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-[#2955D9]" /> Timing
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentRemoteJob.type}</p>
                                </div>
                                <div className="rounded-xl bg-white border border-[#E3E9F8] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <Briefcase className="w-3 h-3 text-[#2955D9]" /> Experience
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentRemoteJob.experience}</p>
                                </div>
                                <div className="rounded-xl bg-[#EEF2FF] border border-[#D4DFFA] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#2955D9] flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3" /> Salary / mo
                                  </p>
                                  <p className="mt-0.5 font-mono-num font-bold text-[#13204F] truncate">
                                    {formatINR(currentRemoteJob.salaryMin)}–{formatINR(currentRemoteJob.salaryMax)}
                                  </p>
                                </div>
                              </div>

                              <p className="mt-2.5 text-xs text-[#5B6280] leading-relaxed line-clamp-2">
                                {currentRemoteJob.description}
                              </p>

                              {/* Skills */}
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {currentRemoteJob.skills.slice(0, 3).map((skill) => (
                                  <span
                                    key={skill}
                                    className="rounded-md bg-[#E8EEFC] text-[#1D3B96] px-2 py-0.5 text-[10px] font-semibold"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="mt-3 pt-2.5 border-t border-[#E3E9F8] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[#6B7494]">
                            Posted {currentRemoteJob.postedDate}
                          </span>
                          <Link
                            to="/jobs"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#13204F] hover:text-[#2955D9] transition-colors shrink-0"
                          >
                            <span>Apply Now</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                )}

                {/* CARD 3: Local Jobs & Hiring (Photo-free Structured Job Details) */}
                {currentLocalJob && (
                  <Tilt3DCard className="h-full">
                    <div className="h-full rounded-[30px] bg-white/75 backdrop-blur-xl p-2.5 border border-white/95 shadow-[0_24px_56px_-16px_rgba(19,32,79,0.18)] flex flex-col">
                      <div className="flex-1 rounded-[24px] bg-gradient-to-b from-white to-[#F4FBF7] p-4 sm:p-5 flex flex-col justify-between border border-[#DCEFE4]">
                        <div>
                          {/* Header Badges */}
                          <div className="flex items-center justify-between gap-2">
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#2E9E6B] to-[#1E7E53] text-white px-3 py-1 text-[11px] font-bold shadow-sm">
                              <MapPin className="w-3.5 h-3.5" />
                              <span>Local Hiring</span>
                            </span>
                            <span className="rounded-full bg-[#E8F7EE] text-[#227D4C] px-2.5 py-0.5 text-[10px] font-bold tabular-nums">
                              {currentLocalJob.applicantsCount} applicants
                            </span>
                          </div>

                          <AnimatePresence mode="wait">
                            <motion.div
                              key={currentLocalJob.id}
                              initial={{ opacity: 0, y: 8 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: -8 }}
                              transition={{ duration: 0.3 }}
                              className="mt-3"
                            >
                              {/* Post Name & Company */}
                              <h3 className="text-base sm:text-[17px] font-display font-extrabold text-[#0F1B44] leading-snug line-clamp-2">
                                {currentLocalJob.title}
                              </h3>
                              <p className="mt-1 inline-flex items-center gap-1.5 text-xs font-semibold text-[#1E7E53]">
                                <Building2 className="w-3.5 h-3.5 shrink-0" />
                                <span className="truncate">{currentLocalJob.companyName}</span>
                              </p>

                              {/* Structured 2x2 Job Details Grid */}
                              <div className="mt-3 grid grid-cols-2 gap-2 text-[11px]">
                                <div className="rounded-xl bg-white border border-[#DCEFE4] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <MapPin className="w-3 h-3 text-[#2E9E6B]" /> Location
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentLocalJob.location}</p>
                                </div>
                                <div className="rounded-xl bg-white border border-[#DCEFE4] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <Clock className="w-3 h-3 text-[#2E9E6B]" /> Timing
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentLocalJob.type}</p>
                                </div>
                                <div className="rounded-xl bg-white border border-[#DCEFE4] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#6B7494] flex items-center gap-1">
                                    <Briefcase className="w-3 h-3 text-[#2E9E6B]" /> Experience
                                  </p>
                                  <p className="mt-0.5 font-bold text-[#0F1B44] truncate">{currentLocalJob.experience}</p>
                                </div>
                                <div className="rounded-xl bg-[#E8F7EE] border border-[#C6E9D5] px-2.5 py-2">
                                  <p className="text-[10px] font-medium text-[#1E7E53] flex items-center gap-1">
                                    <IndianRupee className="w-3 h-3" /> Salary / mo
                                  </p>
                                  <p className="mt-0.5 font-mono-num font-bold text-[#0F1B44] truncate">
                                    {formatINR(currentLocalJob.salaryMin)}–{formatINR(currentLocalJob.salaryMax)}
                                  </p>
                                </div>
                              </div>

                              <p className="mt-2.5 text-xs text-[#5B6280] leading-relaxed line-clamp-2">
                                {currentLocalJob.description}
                              </p>

                              {/* Skills */}
                              <div className="mt-2.5 flex flex-wrap gap-1.5">
                                {currentLocalJob.skills.slice(0, 3).map((skill) => (
                                  <span
                                    key={skill}
                                    className="rounded-md bg-[#E8F7EE] text-[#1E7E53] px-2 py-0.5 text-[10px] font-semibold"
                                  >
                                    {skill}
                                  </span>
                                ))}
                              </div>
                            </motion.div>
                          </AnimatePresence>
                        </div>

                        {/* Footer */}
                        <div className="mt-3 pt-2.5 border-t border-[#DCEFE4] flex items-center justify-between gap-2">
                          <span className="text-[11px] font-medium text-[#6B7494]">
                            Posted {currentLocalJob.postedDate}
                          </span>
                          <Link
                            to="/jobs"
                            className="inline-flex items-center gap-1 text-xs font-bold text-[#13204F] hover:text-[#1E7E53] transition-colors shrink-0"
                          >
                            <span>Apply Locally</span>
                            <ArrowRight className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </div>
                    </div>
                  </Tilt3DCard>
                )}
              </div>
            </div>

            {/* Bottom Sync Dots + Grow Pill */}
            <div className="shrink-0 w-full flex items-center justify-center relative py-1">
              <div className="hidden lg:inline-flex items-center gap-2 rounded-full bg-[#0D1B4C]/92 text-white px-4 py-1.5 text-xs font-semibold shadow-lg border border-white/15 absolute left-0">
                <TrendingUp className="w-3.5 h-3.5 text-[#F58220]" />
                <span>Grow · Connect · Thrive</span>
              </div>

              <div className="flex items-center gap-2">
                {[0, 1, 2].map((dot) => (
                  <button
                    key={dot}
                    type="button"
                    onClick={() => {
                      setEvtCarIdx(dot % Math.min(events.length, 5));
                      setRemoteJobIdx(dot % Math.max(remoteJobs.length, 1));
                      setLocalProdIdx(dot % Math.min(products.length, 5));
                    }}
                    aria-label={`Opportunity slide ${dot + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${
                      evtCarIdx % 3 === dot ? 'w-6 bg-[#F58220]' : 'w-2 bg-[#B8C4E0] hover:bg-[#8FA2CC]'
                    }`}
                  />
                ))}
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. HOW BIZPOT WORKS (3D Frosted Stepper + Path Toggle) */}
      <section className="relative overflow-hidden py-10 sm:py-12 lg:py-14 bg-[#FFFCF7]">
        {/* Animated Background Waves, Dot Grids, Paper Plane & Rising Bars */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <AmbientBackground mesh="ivory" orbTone="warm" particles="nodes" />
          <div className="bp-aurora-1 absolute -top-24 -left-24 w-[420px] h-[420px] rounded-full bg-[#FFE2C2]/45 blur-3xl" />
          <div className="bp-aurora-2 absolute top-1/4 -right-24 w-[440px] h-[440px] rounded-full bg-[#DCE6FF]/65 blur-3xl" />
          <div className="hidden md:block bp-dot-grid absolute top-10 left-8 w-28 h-20 opacity-40" />
          <div className="hidden md:block bp-dot-grid absolute top-10 right-8 w-28 h-20 opacity-40" />
          <div className="hidden md:block bp-dot-grid absolute bottom-12 left-8 w-24 h-16 opacity-35" />

          {/* Floating 3D Paper Plane + Dashed Flight Trail (Top Right) */}
          <div className="bp-float-2 hidden lg:block absolute top-10 right-12 xl:right-20 w-36 h-28">
            <svg viewBox="0 0 150 110" className="w-full h-full">
              <path
                d="M110 28 C135 45 140 85 95 98"
                fill="none"
                stroke="#F58220"
                strokeWidth="2.2"
                strokeDasharray="5 5"
                strokeLinecap="round"
              />
              <g transform="translate(68, 6) rotate(-8)">
                <path d="M6 20 L56 4 L34 38 L24 24 Z" fill="#4C7BFF" />
                <path d="M56 4 L24 24 L26 36 Z" fill="#1E3A8A" />
                <path d="M56 4 L34 38 L24 24 Z" fill="#7BA0FF" fillOpacity="0.45" />
              </g>
            </svg>
          </div>

          {/* Floating 3D Rising Bar Chart (Bottom Right) */}
          <div className="bp-float-3 hidden lg:block absolute bottom-4 right-10 xl:right-16 w-28 h-20 drop-shadow-[0_12px_20px_rgba(19,32,79,0.22)] z-10">
            <svg viewBox="0 0 120 80" className="w-full h-full">
              <rect x="14" y="48" width="16" height="24" rx="4" fill="#A5B8F5" />
              <rect x="38" y="36" width="16" height="36" rx="4" fill="#6E8CEB" />
              <rect x="62" y="24" width="16" height="48" rx="4" fill="#3B62DE" />
              <rect x="86" y="10" width="16" height="62" rx="4" fill="#1E3A8A" />
            </svg>
          </div>

          {/* Sweeping Bottom-Left Navy & Orange Wave Ribbon */}
          <svg viewBox="0 0 540 190" className="bp-wave-drift absolute -bottom-8 -left-16 w-[320px] sm:w-[440px] h-auto">
            <path d="M0,70 C110,125 210,165 380,150 C450,145 500,170 540,190 L0,190 Z" fill="#F7A942" fillOpacity="0.45" />
            <path d="M0,105 C95,140 180,170 300,190 L0,190 Z" fill="#0D1B4C" />
          </svg>

          {/* Sweeping Bottom-Right Orange & Navy Wave Ribbon */}
          <svg
            viewBox="0 0 540 190"
            className="bp-wave-drift absolute -bottom-8 -right-16 w-[320px] sm:w-[440px] h-auto"
            style={{ animationDelay: '-4s' }}
          >
            <path d="M540,65 C430,120 320,165 160,155 C85,150 40,170 0,190 L540,190 Z" fill="#F58220" fillOpacity="0.42" />
            <path d="M540,115 C450,150 370,175 260,190 L540,190 Z" fill="#0D1B4C" />
          </svg>
        </div>

        <div className="relative z-10 max-w-[1240px] mx-auto px-4 sm:px-6">
          <ScrollReveal>
            {/* Centered Section Header */}
            <div className="text-center max-w-2xl mx-auto mb-5">
              <div className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-[#EBE4DA] shadow-[0_6px_20px_-6px_rgba(19,32,79,0.14)] px-3.5 py-1 text-xs font-bold text-[#13204F] mb-2.5">
                <Rocket className="w-3.5 h-3.5 text-[#F58220]" />
                <span>Simple Steps</span>
              </div>
              <h2 className="text-2xl sm:text-3xl lg:text-[38px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-tight">
                How <span className="text-[#F06B22]">BizPot</span> Works
              </h2>
              <p className="mt-1.5 text-xs sm:text-sm text-[#4A5374] font-medium">
                Get started in just a few simple steps and unlock endless opportunities in your local area.
              </p>
            </div>

            {/* Interactive Path Switcher */}
            <div className="flex flex-col items-center justify-center mb-8">
              <div className="relative inline-flex p-1.5 rounded-full bg-white/90 backdrop-blur-md border border-[#EBE4DA] shadow-md">
                {[
                  { id: 'user' as const, label: 'For Shoppers & Neighbors', icon: MapPin },
                  { id: 'vendor' as const, label: 'For Local Vendors', icon: Store },
                ].map((tab) => {
                  const Icon = tab.icon;
                  const active = howMode === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setHowMode(tab.id)}
                      className={`relative z-10 inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${
                        active ? 'text-[#E25A1D]' : 'text-[#5B6280] hover:text-[#13204F]'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="how-mode-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-[#FFF0E3] border border-[#F58220]/30 -z-10 shadow-xs"
                        />
                      )}
                      <Icon className="w-3.5 h-3.5" />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* 4 Frosted Glass 3D Cards */}
            <AnimatePresence mode="wait">
              <motion.div
                key={howMode}
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.3 }}
                className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 lg:gap-5 pt-4 relative"
              >
                {(howMode === 'user'
                  ? [
                      {
                        step: '01' as const,
                        title: 'Pick your city',
                        desc: 'Choose Ahmedabad, Vadodara, Calangute, Nicobar, or let BizPot detect your neighborhood.',
                        cta: 'Get Started',
                        to: '/listings',
                      },
                      {
                        step: '02' as const,
                        title: 'Compare verified spots',
                        desc: 'Read 100% open customer reviews, check real working hours, and compare up to 3 listings.',
                        cta: 'Explore',
                        to: '/categories',
                      },
                      {
                        step: '03' as const,
                        title: 'Inquire or apply directly',
                        desc: 'Sign in once to unlock direct WhatsApp, send service inquiries, or apply for local jobs.',
                        cta: 'Apply Now',
                        to: '/jobs',
                      },
                      {
                        step: '04' as const,
                        title: 'Save & share reviews',
                        desc: 'Bookmark your favorite makers, set search alerts, and help neighbors with honest feedback.',
                        cta: 'Start Growing',
                        to: '/bookmarks',
                      },
                    ]
                  : [
                      {
                        step: '01' as const,
                        title: 'Create your free profile',
                        desc: 'Register as a Vendor, add your story, gallery, working hours, amenities, and brochure.',
                        cta: 'Get Started',
                        to: '/register?type=vendor',
                      },
                      {
                        step: '02' as const,
                        title: 'Publish services & store',
                        desc: 'List services with INR pricing, products with offers, open jobs, and local events.',
                        cta: 'Explore',
                        to: '/add-listing',
                      },
                      {
                        step: '03' as const,
                        title: 'Receive warm local leads',
                        desc: 'Get instant inquiry and job application notifications directly in your Vendor Dashboard.',
                        cta: 'Open Portal',
                        to: '/vendor',
                      },
                      {
                        step: '04' as const,
                        title: 'Upgrade to grow faster',
                        desc: 'Activate Gold or Platinum to unlock full customer contacts, verified badge, and spotlight placement.',
                        cta: 'Start Growing',
                        to: '/pricing',
                      },
                    ]
                ).map((s, idx) => (
                  <div key={s.step} className="relative flex flex-col">
                    {/* Glowing > Connector Arrow Between Cards (Desktop) */}
                    {idx < 3 && (
                      <div
                        className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-30 w-7 h-7 rounded-full bg-white border border-[#FFE0C7] shadow-[0_6px_16px_rgba(245,130,32,0.28)] items-center justify-center text-[#F58220]"
                        aria-hidden="true"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </div>
                    )}

                    <Tilt3DCard className="h-full">
                      <div className="relative h-full rounded-[22px] bg-white/88 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.16)] pt-7 pb-4 px-4 flex flex-col items-center justify-between text-center group hover:border-[#F58220]/40 hover:-translate-y-1 transition-all duration-300">
                        {/* Floating Glowing Orange Sphere Step Badge */}
                        <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-9 h-9 rounded-full bg-gradient-to-br from-[#F7A942] via-[#F58220] to-[#E25A1D] text-white font-display font-extrabold text-xs flex items-center justify-center shadow-[0_8px_20px_-4px_rgba(245,130,32,0.75)] ring-4 ring-white">
                          {s.step}
                        </div>

                        <div>
                          {/* Transparent 3D Isometric Illustration */}
                          <div className="mb-2.5 transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
                            <HowItWorksIllustration step={s.step} mode={howMode} />
                          </div>

                          <h3 className="text-[15px] font-display font-extrabold text-[#0F1B44]">
                            {s.title}
                          </h3>
                          <p className="mt-1.5 text-[11.5px] text-[#5B6280] leading-relaxed line-clamp-2">
                            {s.desc}
                          </p>
                        </div>

                        <Link
                          to={s.to}
                          className="mt-3.5 inline-flex items-center gap-1.5 rounded-full bg-[#FFF5EC] hover:bg-gradient-to-r hover:from-[#F58220] hover:to-[#E25A1D] border border-[#F8D8BC] hover:border-transparent px-3.5 py-1 text-[11px] font-bold text-[#13204F] hover:text-white shadow-xs transition-all"
                        >
                          <span>{s.cta}</span>
                          <ArrowRight className="w-3 h-3 text-[#F06B22] group-hover:text-current transition-colors" />
                        </Link>
                      </div>
                    </Tilt3DCard>
                  </div>
                ))}
              </motion.div>
            </AnimatePresence>

            {/* Bottom Trust Pill + 4-Dot Indicator */}
            <div className="mt-9 flex flex-col sm:flex-row items-center justify-center relative gap-4">
              <Link
                to="/register"
                className="inline-flex items-center gap-2.5 rounded-full bg-white/95 hover:bg-white border border-white shadow-[0_10px_28px_-8px_rgba(19,32,79,0.16)] pl-3 pr-2 py-1.5 text-xs font-semibold text-[#13204F] transition-transform hover:scale-[1.02] lg:absolute lg:left-0"
              >
                <Users className="w-4 h-4 text-[#2955D9]" />
                <span>Join thousands of happy users across India</span>
                <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center">
                  <ArrowRight className="w-3 h-3" />
                </span>
              </Link>

              <div className="flex items-center gap-2" aria-hidden="true">
                <span className="w-5 h-2 rounded-full bg-[#F58220]" />
                <span className="w-2 h-2 rounded-full bg-[#CBD5EC]" />
                <span className="w-2 h-2 rounded-full bg-[#CBD5EC]" />
                <span className="w-2 h-2 rounded-full bg-[#CBD5EC]" />
              </div>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 8. ANIMATED STATS COUNTER BAND */}
      <section className="relative overflow-hidden bg-gradient-to-b from-[#FFFCF7] to-[#FFF9F0] py-10 sm:py-12">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6">
          <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-r from-[#FFFCF7] via-[#FFF9F0] to-[#FFF0DF]/75 border border-[#EBE4DA] shadow-[0_14px_40px_rgba(23,45,104,0.06)] p-8 sm:p-10 grid grid-cols-2 lg:grid-cols-4 gap-6 text-center">
            <FloatingGradientOrbs tone="warm" />
            <SectionGlow color="orange" position="center" />
            <div aria-hidden="true" className="bp-light-sweep pointer-events-none absolute inset-y-0 -left-1/2 w-1/2" />
          <div>
            <p className="text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">
              <AnimatedCounter target={2480} suffix="+" />
            </p>
            <p className="text-xs font-semibold text-[#5B6280] mt-1">Verified Indian Vendors</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-display font-extrabold text-[#E2682B]">
              <AnimatedCounter target={38} suffix="+" />
            </p>
            <p className="text-xs font-semibold text-[#5B6280] mt-1">Cities &amp; Towns Covered</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-display font-extrabold text-[#3E9B6B]">
              <AnimatedCounter target={18400} suffix="+" />
            </p>
            <p className="text-xs font-semibold text-[#5B6280] mt-1">Real Neighbor Reviews</p>
          </div>
          <div>
            <p className="text-3xl sm:text-4xl font-display font-extrabold text-[#C87A0B]">
              <AnimatedCounter target={42900} suffix="+" />
            </p>
            <p className="text-xs font-semibold text-[#5B6280] mt-1">Inquiries &amp; Hires Facilitated</p>
          </div>
          </div>
        </div>
      </section>

      {/* 9. BUILT FOR VENDORS AND SHOPPERS ALIKE */}
      <section className="relative overflow-hidden py-12 sm:py-14">
        <AmbientBackground mesh="saas" orbTone="navy" particles="navy" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6">
        <ScrollReveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-xs font-semibold text-[#E2682B]">Why neighborhoods trust BizPot</p>
            <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#1E2A5E]">
              Built for vendors and shoppers alike
            </h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              {
                icon: ShieldCheck,
                tint: '#ECF8F1',
                color: '#3E9B6B',
                title: 'Verified vendors',
                desc: 'Every featured business passes address, ownership, and phone verification so you inquire with total confidence.',
              },
              {
                icon: Filter,
                tint: '#FFF0E6',
                color: '#E2682B',
                title: 'Blazing fast smart filters',
                desc: 'Filter by neighborhood city, minimum rating, open status, verified badge, distance, and compare up to 3 listings instantly.',
              },
              {
                icon: Star,
                tint: '#FDF4DC',
                color: '#C87A0B',
                title: 'Real reviews',
                desc: 'Every single review from local customers is open to read — even before you create an account — with direct vendor replies.',
              },
            ].map((feat) => {
              const Icon = feat.icon;
              return (
                <div key={feat.title} className="bp-card bp-card-hover rounded-[24px] p-7">
                  <div
                    style={{ backgroundColor: feat.tint, color: feat.color }}
                    className="w-12 h-12 rounded-2xl flex items-center justify-center mb-5"
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{feat.title}</h3>
                  <p className="mt-2 text-sm text-[#5B6280] leading-relaxed">{feat.desc}</p>
                </div>
              );
            })}
          </div>
        </ScrollReveal>
        </div>
      </section>

      {/* 10. PRICING TEASER */}
      <section className="relative overflow-hidden py-14 bg-[#FFFCF7]">
        <FloatingGradientOrbs tone="navy" />
        <SectionGlow color="orange" position="center" />
        <SectionTransition edge="top" fromColor="rgba(255,252,247,0.85)" />
        <SectionTransition edge="bottom" fromColor="rgba(255,249,240,0.85)" />
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#E2682B]">Transparent INR pricing</p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#1E2A5E]">
                  Plans designed for growing Indian businesses
                </h2>
              </div>
              <Link to="/pricing" className="text-sm font-semibold text-[#1E2A5E] hover:text-[#E2682B]">
                Compare all plans &rarr;
              </Link>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {plans.filter((p) => p.status === 'active').slice(0, 3).map((plan) => (
                <div
                  key={plan.id}
                  className={`rounded-[24px] p-6 bg-white flex flex-col justify-between ${
                    plan.isPopular ? 'bp-gradient-border shadow-xl' : 'border border-[#EBE4DA] shadow-sm'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{plan.name}</h3>
                      {plan.isPopular && <Badge variant="orange">Most Popular</Badge>}
                    </div>
                    <p className="mt-1.5 text-xs text-[#5B6280]">{plan.description}</p>
                    <div className="mt-5 flex items-baseline gap-1.5 tabular-nums">
                      <span className="text-3xl font-display font-extrabold text-[#1E2A5E]">
                        {formatINR(plan.pricing.monthly)}
                      </span>
                      <span className="text-xs text-[#5B6280]">/ month</span>
                    </div>
                    <p className="text-xs text-[#3E9B6B] font-semibold mt-1 tabular-nums">
                      Yearly {formatINR(plan.pricing.yearly)} · {plan.trialDays}-day free trial
                    </p>
                    <ul className="mt-5 space-y-2 text-xs text-[#1B2140]">
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Up to {plan.limits.products} products &amp; {plan.limits.services} services</li>
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Up to {plan.limits.jobs} job posts &amp; {plan.limits.events} events</li>
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Full customer inquiry &amp; contact access</li>
                      <li className="flex items-center gap-2"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Brochure download &amp; review replies</li>
                    </ul>
                  </div>
                  <Button
                    variant={plan.isPopular ? 'primary' : 'secondary'}
                    className="w-full mt-6"
                    onClick={() => navigate('/pricing')}
                  >
                    Choose {plan.name}
                  </Button>
                </div>
              ))}
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 11. TESTIMONIALS SLIDER & FAQ ACCORDION */}
      <section className="relative overflow-hidden py-16 bg-gradient-to-br from-[#FFF9F0] via-[#FFFCF7] to-[#FFF0DF]/65">
        <FloatingGradientOrbs tone="peach" />
        <SectionTransition edge="top" fromColor="rgba(255,252,247,0.85)" />
        <BackgroundParticles variant="warm" count={4} />
        <div aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 opacity-65">
          <AnimatedWave tone="peach" />
        </div>
        <div className="relative z-10 max-w-[1380px] mx-auto px-4 sm:px-6 grid grid-cols-1 lg:grid-cols-12 gap-10">
        {/* Testimonials */}
        <div className="lg:col-span-6">
          <p className="text-xs font-semibold text-[#E2682B]">Community stories</p>
          <h2 className="mt-1 text-2xl font-display font-bold text-[#1E2A5E]">
            Loved by local owners &amp; residents
          </h2>
          <div className="mt-6 bp-card rounded-[24px] p-7 bg-gradient-to-br from-white to-[#FFF3E6]/40">
            <div className="flex items-center gap-1 mb-4">
              {Array.from({ length: INITIAL_TESTIMONIALS[testiIdx].rating }).map((_, i) => (
                <Star key={i} className="w-4 h-4 fill-[#F2B33D] text-[#F2B33D]" />
              ))}
            </div>
            <blockquote className="text-base text-[#1B2140] leading-relaxed font-medium">
              “{INITIAL_TESTIMONIALS[testiIdx].quote}”
            </blockquote>
            <p className="mt-3 text-xs font-semibold text-[#3E9B6B]">
              Outcome: {INITIAL_TESTIMONIALS[testiIdx].outcome}
            </p>
            <div className="mt-6 pt-5 border-t border-[#EBE4DA] flex items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-2xl bg-[#1E2A5E] text-white font-display font-bold text-sm flex items-center justify-center">
                  {INITIAL_TESTIMONIALS[testiIdx].initials}
                </div>
                <div>
                  <p className="text-sm font-display font-bold text-[#1E2A5E]">
                    {INITIAL_TESTIMONIALS[testiIdx].name}
                  </p>
                  <p className="text-xs text-[#5B6280]">
                    {INITIAL_TESTIMONIALS[testiIdx].role}, {INITIAL_TESTIMONIALS[testiIdx].organization} · {INITIAL_TESTIMONIALS[testiIdx].city}
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setTestiIdx((i) => (i - 1 + INITIAL_TESTIMONIALS.length) % INITIAL_TESTIMONIALS.length)}
                  aria-label="Previous testimonial"
                  className="w-9 h-9 rounded-xl bg-white border border-[#EBE4DA] flex items-center justify-center hover:border-[#E2682B] cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setTestiIdx((i) => (i + 1) % INITIAL_TESTIMONIALS.length)}
                  aria-label="Next testimonial"
                  className="w-9 h-9 rounded-xl bg-white border border-[#EBE4DA] flex items-center justify-center hover:border-[#E2682B] cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* FAQ Accordion */}
        <div className="lg:col-span-6">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-xs font-semibold text-[#E2682B]">Quick answers</p>
              <h2 className="mt-1 text-2xl font-display font-bold text-[#1E2A5E]">
                Frequently asked questions
              </h2>
            </div>
            <Link to="/faq" className="text-xs font-semibold text-[#E2682B] hover:underline">
              All FAQs &rarr;
            </Link>
          </div>
          <div className="mt-6 space-y-3">
            {faqs.slice(0, 4).map((f) => {
              const isOpen = openFaq === f.id;
              return (
                <div key={f.id} className="bp-card rounded-2xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setOpenFaq(isOpen ? null : f.id)}
                    aria-expanded={isOpen}
                    className="w-full px-5 py-4 flex items-center justify-between gap-3 text-left cursor-pointer"
                  >
                    <span className="text-sm font-display font-bold text-[#1E2A5E]">{f.question}</span>
                    <ChevronDown
                      className={`w-4 h-4 text-[#E2682B] shrink-0 transition-transform ${
                        isOpen ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {isOpen && (
                    <div className="px-5 pb-4 text-xs text-[#5B6280] leading-relaxed border-t border-[#EBE4DA]/70 pt-3">
                      {f.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
        </div>
      </section>

      {/* 12. APP / NEWSLETTER BAND & BIG VENDOR CTA */}
      <section className="relative overflow-hidden bg-[#FFFCF7] pt-6 pb-4">
        <div className="max-w-[1380px] mx-auto px-4 sm:px-6 space-y-6">
          {/* Newsletter Band */}
          <div className="relative overflow-hidden rounded-[24px] bg-[#EEF2FC]/90 border border-[#172D68]/10 p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6">
            <FloatingGradientOrbs tone="lavender" />
            <div className="relative z-10">
            <h3 className="text-lg font-display font-bold text-[#1E2A5E]">
              Get the weekly {selectedCity} neighborhood pulse
            </h3>
            <p className="text-xs text-[#5B6280] mt-1">
              Curated new store openings, weekend deals, and local hiring alerts — zero spam.
            </p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!nlEmail.includes('@')) {
                addToast('Enter a valid email address', undefined, 'warning');
                return;
              }
              setNlEmail('');
              addToast('You are on the list!', `Weekly ${selectedCity} highlights subscribed.`, 'success');
            }}
            className="relative z-10 flex w-full md:w-auto gap-2"
          >
            <input
              type="email"
              value={nlEmail}
              onChange={(e) => setNlEmail(e.target.value)}
              placeholder="name@email.in"
              aria-label="Email for weekly pulse"
              className="flex-1 md:w-64 min-h-[44px] px-4 rounded-2xl bg-white border border-[#EBE4DA] text-sm outline-none focus:border-[#E2682B]"
            />
            <Button type="submit" variant="navy">
              Join free
            </Button>
          </form>
        </div>

        {/* Big Navy-to-Royal-Blue Vendor CTA */}
        <div className="rounded-[28px] border border-[#203C85]/40 p-8 sm:p-12 text-center shadow-[0_24px_60px_rgba(23,45,104,0.22)] relative overflow-hidden">
          <AnimatedMeshBackground variant="cta-navy" withSweep />
          <FloatingGradientOrbs tone="cta" />
          <BackgroundParticles variant="sparkles" count={6} />
          <div aria-hidden="true" className="pointer-events-none absolute bottom-0 inset-x-0 opacity-60">
            <AnimatedWave tone="navy" />
          </div>
          <div className="relative z-10 max-w-2xl mx-auto">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#FF9B42]">
              <Store className="w-4 h-4" />
              For Indian local businesses &amp; makers
            </span>
            <h2 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold text-white">
              Put your vendor on the map. Get started - it&apos;s free
            </h2>
            <p className="mt-3 text-sm sm:text-base text-white/80">
              Showcase your business, services, products, jobs, and neighborhood events to thousands of ready-to-buy local customers.
            </p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
              <Button variant="primary" size="lg" onClick={() => navigate('/register?type=vendor')}>
                <span>List your business free</span>
                <ArrowRight className="w-4 h-4" />
              </Button>
              <Button variant="secondary" size="lg" onClick={() => navigate('/pricing')}>
                See pricing
              </Button>
            </div>
          </div>
        </div>
        </div>
      </section>
    </div>
  );
}
