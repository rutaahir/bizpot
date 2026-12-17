import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  BadgePercent,
  Briefcase,
  Building2,
  CalendarDays,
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
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { formatINR, getCompanyPathById, rankListingsForCity } from '../../utils/bizpotRules';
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
  BackgroundParticles,
  FloatingGradientOrbs,
  SectionGlow,
} from '../../components/motion/BackgroundSystem';

export function HomePage() {
  const {
    selectedCity,
    setSelectedCity,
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
    testimonials,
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

  const scrollToHomeSection = (sectionId: string) => {
    document.getElementById(sectionId)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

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

  // Trending listings in selected city (local first, nearby fallback) — 4 cards per row
  const trending = useMemo(
    () => rankListingsForCity(listings.filter((l) => l.status === 'approved'), selectedCity, 8),
    [listings, selectedCity]
  );

  const isAllCities = !selectedCity || selectedCity === 'All Cities';
  const cityOffers = useMemo(
    () => offers.filter((o) => o.active && (isAllCities || o.city.toLowerCase() === selectedCity.toLowerCase())),
    [isAllCities, offers, selectedCity]
  );
  const cityEvents = useMemo(
    () => events.filter((e) => isAllCities || e.city.toLowerCase() === selectedCity.toLowerCase()),
    [events, isAllCities, selectedCity]
  );
  const cityJobs = useMemo(
    () => jobs.filter((j) => isAllCities || j.location.toLowerCase().includes(selectedCity.toLowerCase())),
    [isAllCities, jobs, selectedCity]
  );

  // Events & Jobs auto-moving carousels (one by one)
  const [evtCarIdx, setEvtCarIdx] = useState(0);
  const [jobCarIdx, setJobCarIdx] = useState(0);
  const [jobQuery, setJobQuery] = useState('');

  useEffect(() => {
    const id = setInterval(() => {
      setEvtCarIdx((i) => (i + 1) % Math.max(cityEvents.length, 1));
      setJobCarIdx((i) => (i + 1) % Math.max(cityJobs.length, 1));
    }, 4200);
    return () => clearInterval(id);
  }, [cityEvents.length, cityJobs.length]);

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

  const activeOffers = cityOffers;
  const activeMarquee = marqueeItems.filter((m) => m.active);
  const activeCategories = useMemo(() => categories.filter((c) => c.active), [categories]);
  const currentFood = foodSlides[syncedIdx % foodSlides.length];
  const currentLifestyle = lifestyleSlides[syncedIdx % lifestyleSlides.length];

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

  // Interactive Category Marquee (auto-scroll + mouse wheel + cursor drag + hover pause, no scrollbar)
  const catMarqueeRef = useRef<HTMLDivElement>(null);
  const catPausedRef = useRef(false);
  const catDragRef = useRef({ active: false, startX: 0, scrollLeft: 0, moved: false });

  useEffect(() => {
    const el = catMarqueeRef.current;
    if (!el) return;
    let rafId = 0;
    const step = () => {
      if (!catPausedRef.current && !catDragRef.current.active && el.scrollWidth > el.clientWidth) {
        el.scrollLeft += 0.65;
        const half = el.scrollWidth / 2;
        if (half > 0 && el.scrollLeft >= half) {
          el.scrollLeft -= half;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
    return () => cancelAnimationFrame(rafId);
  }, [activeCategories.length]);

  return (
    <div className="relative bg-gradient-to-b from-[#FFF9F0] via-[#FFFCF7] to-[#FFF9F0]">
      {/* 1. HERO SECTION: Natural Responsive Height (Marquee + Dual Synced Sliders + Continuous Category Marquee) */}
      <section className="relative overflow-hidden pt-2 pb-4 sm:pt-2.5 sm:pb-5 lg:pt-3 lg:pb-6 flex flex-col justify-between gap-2.5">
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
        </div>

        <div className="relative z-10 w-[95%] mx-auto flex flex-col justify-between gap-2.5">
          {/* (a) Top Hero Bar: Unified Continuous Marquee + Integrated BIZPOT QUICK ACCESS */}
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
            className="relative shrink-0 mt-2 rounded-[22px] lg:rounded-full bg-white/95 backdrop-blur-xl border border-[#EBE4DA] shadow-[0_12px_32px_-8px_rgba(23,45,104,0.14)] p-1.5 flex flex-col lg:flex-row items-stretch lg:items-center gap-2 overflow-visible"
          >
            {/* Left: LIVE + Continuous Marquee */}
            <div className="flex-1 min-w-0 flex items-center gap-2 pl-1 overflow-hidden">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#172D68] to-[#203C85] text-white px-3 py-1.5 text-[10px] sm:text-[11px] font-display font-bold tracking-wide shrink-0 shadow-xs">
                <span className="w-1.5 h-1.5 rounded-full bg-[#FF9B42] animate-pulse" />
                <span>LIVE</span>
              </span>

              <div className="relative bp-marquee-wrap flex-1 min-w-0 overflow-hidden rounded-full bg-[#FFF9F0]/80 py-1.5 px-2">
                <div className="pointer-events-none absolute inset-y-0 left-0 w-5 bg-gradient-to-r from-[#FFF9F0] to-transparent z-10" />
                <div className="pointer-events-none absolute inset-y-0 right-0 w-5 bg-gradient-to-l from-[#FFF9F0] to-transparent z-10" />
                <div className="bp-marquee-track-left gap-6 items-center">
                  {[...activeMarquee, ...activeMarquee].map((m, idx) => (
                    <Link
                      key={`${m.id}-${idx}`}
                      to={m.link}
                      className="inline-flex items-center gap-2 text-xs font-semibold text-[#172D68] hover:text-[#F47721] whitespace-nowrap transition-colors"
                    >
                      <Badge variant="orange">{m.badge}</Badge>
                      <span>{m.text}</span>
                      <span className="text-[#D8CBB8] ml-2" aria-hidden="true">◆</span>
                    </Link>
                  ))}
                </div>
              </div>
            </div>

            {/* Subtle seamless divider */}
            <div className="hidden lg:block w-px h-9 bg-gradient-to-b from-transparent via-[#E6DDD0] to-transparent shrink-0" aria-hidden="true" />

            {/* Right: Integrated BIZPOT QUICK ACCESS 4-Card Section */}
            <div className="relative shrink-0 lg:w-[272px] grid grid-cols-4 gap-1 lg:gap-1.5 pt-0.5 lg:pt-0 lg:pr-0.5">
              {/* Floating Top Orange Pill Badge (hidden on mobile) */}
              <div className="hidden lg:inline-flex absolute -top-3.5 left-1/2 -translate-x-1/2 z-20 items-center gap-1 px-2.5 py-0.5 rounded-full bg-gradient-to-r from-[#FF7A18] to-[#F4511E] text-white text-[9px] font-display font-extrabold tracking-wider uppercase whitespace-nowrap shadow-[0_6px_16px_rgba(244,81,30,0.42)] ring-2 ring-white">
                <Zap className="w-2.5 h-2.5 fill-current" />
                <span>BizPot Quick Access</span>
              </div>

              {[
                {
                  id: 'offers',
                  targetId: 'home-offers',
                  label: 'Offers',
                  Icon: BadgePercent,
                  cardBg: 'bg-gradient-to-b from-[#FFF7F0] to-[#FFE8D4] border-[#FCD6B5]',
                  iconBg: 'bg-gradient-to-br from-[#FF7A18] to-[#F4511E] shadow-[0_6px_14px_rgba(244,81,30,0.34)]',
                  bottomBar: 'bg-gradient-to-r from-[#FF9B42] to-[#F4511E]',
                },
                {
                  id: 'events',
                  targetId: 'home-events',
                  label: 'Events',
                  Icon: CalendarDays,
                  cardBg: 'bg-gradient-to-b from-[#F7F3FF] to-[#EBDFFF] border-[#DAC4FF]',
                  iconBg: 'bg-gradient-to-br from-[#8B5CF6] to-[#6D28D9] shadow-[0_6px_14px_rgba(109,40,217,0.32)]',
                  bottomBar: 'bg-gradient-to-r from-[#A78BFA] to-[#7C3AED]',
                },
                {
                  id: 'jobs',
                  targetId: 'home-jobs',
                  label: 'Jobs',
                  Icon: Briefcase,
                  cardBg: 'bg-gradient-to-b from-[#F0F7FF] to-[#DCEBFF] border-[#BFE0FF]',
                  iconBg: 'bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] shadow-[0_6px_14px_rgba(29,78,216,0.32)]',
                  bottomBar: 'bg-gradient-to-r from-[#60A5FA] to-[#2563EB]',
                },
                {
                  id: 'products',
                  targetId: 'home-products',
                  label: 'Products',
                  Icon: ShoppingBag,
                  cardBg: 'bg-gradient-to-b from-[#ECFDF5] to-[#D1FAE5] border-[#A7F3D0]',
                  iconBg: 'bg-gradient-to-br from-[#10B981] to-[#059669] shadow-[0_6px_14px_rgba(5,150,105,0.32)]',
                  bottomBar: 'bg-gradient-to-r from-[#34D399] to-[#059669]',
                },
              ].map(({ id, targetId, label, Icon, cardBg, iconBg, bottomBar }) => (
                <motion.button
                  key={id}
                  type="button"
                  whileHover={{ y: -2.5, scale: 1.04 }}
                  whileTap={{ scale: 0.95 }}
                  transition={{ type: 'spring', stiffness: 420, damping: 24 }}
                  onClick={() => scrollToHomeSection(targetId)}
                  className={`relative overflow-hidden rounded-[12px] lg:rounded-[18px] py-1 px-0.5 lg:py-1.5 lg:px-1 flex flex-col items-center justify-center gap-0.5 lg:gap-1 border ${cardBg} shadow-[0_2px_8px_rgba(23,45,104,0.06)] hover:shadow-[0_8px_18px_rgba(23,45,104,0.12)] transition-shadow cursor-pointer group`}
                >
                  <span className={`w-5 h-5 lg:w-6 lg:h-6 rounded-md lg:rounded-lg ${iconBg} text-white flex items-center justify-center group-hover:scale-105 transition-transform`}>
                    <Icon className="w-3 h-3 lg:w-3.5 lg:h-3.5 stroke-[2.2]" />
                  </span>
                  <span className="text-[9px] lg:text-[10px] font-display font-extrabold text-[#172D68] leading-none">
                    {label}
                  </span>
                  <span className={`absolute bottom-0 inset-x-2 h-[2.5px] rounded-full ${bottomBar} opacity-80`} />
                </motion.button>
              ))}
            </div>
          </motion.div>

          {/* (b) Synchronized Dual 3D Image Banner Sliders */}
          <div
            onMouseEnter={() => setBannerPaused(true)}
            onMouseLeave={() => setBannerPaused(false)}
            className="grid grid-cols-1 lg:grid-cols-2 gap-4 xl:gap-5 items-stretch"
          >
            {/* LEFT BANNER SLIDER: Food & Dining */}
            <Tilt3DCard className="h-[230px] sm:h-[280px] lg:h-[320px] xl:h-[350px]">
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
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${idx === syncedIdx ? 'w-6 bg-[#F58220]' : 'w-1.5 bg-white/70 hover:bg-white'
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
            <Tilt3DCard className="h-[230px] sm:h-[280px] lg:h-[320px] xl:h-[350px]">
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
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${idx === syncedIdx ? 'w-6 bg-[#F58220]' : 'w-1.5 bg-white/75 hover:bg-white'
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

            {/* Edge Fade Masks + Interactive Infinite Category Marquee (scroll by wheel, drag, or hover — no scrollbar) */}
            <div
              className="relative py-0.5"
              onMouseEnter={() => {
                catPausedRef.current = true;
              }}
              onMouseLeave={() => {
                catPausedRef.current = false;
                catDragRef.current.active = false;
              }}
            >
              <div className="pointer-events-none absolute inset-y-0 left-0 w-10 bg-gradient-to-r from-white to-transparent z-10" />
              <div className="pointer-events-none absolute inset-y-0 right-0 w-10 bg-gradient-to-l from-white to-transparent z-10" />

              <div
                ref={catMarqueeRef}
                onWheel={(e) => {
                  const el = catMarqueeRef.current;
                  if (!el) return;
                  if (Math.abs(e.deltaY) > Math.abs(e.deltaX)) {
                    e.preventDefault();
                    el.scrollLeft += e.deltaY;
                  }
                  const half = el.scrollWidth / 2;
                  if (half > 0) {
                    if (el.scrollLeft >= half) el.scrollLeft -= half;
                    else if (el.scrollLeft <= 0) el.scrollLeft += half;
                  }
                }}
                onMouseDown={(e) => {
                  const el = catMarqueeRef.current;
                  if (!el) return;
                  catDragRef.current = {
                    active: true,
                    startX: e.pageX - el.offsetLeft,
                    scrollLeft: el.scrollLeft,
                    moved: false,
                  };
                }}
                onMouseMove={(e) => {
                  const el = catMarqueeRef.current;
                  if (!el || !catDragRef.current.active) return;
                  const x = e.pageX - el.offsetLeft;
                  const walk = (x - catDragRef.current.startX) * 1.3;
                  if (Math.abs(walk) > 4) catDragRef.current.moved = true;
                  el.scrollLeft = catDragRef.current.scrollLeft - walk;
                }}
                onMouseUp={() => {
                  catDragRef.current.active = false;
                }}
                onClickCapture={(e) => {
                  if (catDragRef.current.moved) {
                    e.preventDefault();
                    e.stopPropagation();
                    catDragRef.current.moved = false;
                  }
                }}
                className="flex gap-3 items-stretch overflow-x-auto select-none cursor-grab active:cursor-grabbing [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]"
              >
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
                            className={`w-full h-full ${cat.id === 'cat-restaurants'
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
      <section aria-label="Smart neighborhood search" className="relative overflow-hidden py-5">
        <FloatingGradientOrbs tone="ivory" />
        <BackgroundParticles variant="warm" count={4} />
        <ScrollReveal direction="up" className="relative z-10 w-[95%] mx-auto">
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
        </ScrollReveal>
      </section>

      {/* 4. TRENDING LISTINGS IN SELECTED CITY (Local first, then nearby) */}
      <section id="home-products" className="relative overflow-hidden py-14 scroll-mt-24">
        <FloatingGradientOrbs tone="peach" />
        <div className="relative z-10 w-[95%] mx-auto">
          <ScrollReveal>
            <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
              <div>
                <p className="text-xs font-semibold text-[#E2682B]">
                  {isAllCities
                    ? `Top verified businesses across all cities (${trending.localCount})`
                    : `Showing ${trending.localCount} verified businesses in ${selectedCity}`}
                </p>
                <h2 className="mt-1 text-2xl sm:text-3xl font-display font-bold text-[#1E2A5E]">
                  {isAllCities ? 'Trending Across All Cities' : `Trending in ${selectedCity}`}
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

            {trending.items.length === 0 ? (
              <div className="bp-card rounded-3xl p-8 text-center">
                <p className="text-sm font-display font-bold text-[#1E2A5E]">
                  No listings found in {selectedCity} yet
                </p>
                <p className="text-xs text-[#5B6280] mt-1">
                  Switch to All Cities or pick another location to explore businesses.
                </p>
                <div className="mt-4">
                  <Button size="sm" variant="primary" onClick={() => setSelectedCity('All Cities')}>
                    Show All Cities
                  </Button>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
                {trending.items.map((listing) => (
                  <ListingCard key={listing.id} listing={listing} />
                ))}
              </div>
            )}
          </ScrollReveal>
        </div>
      </section>

      {/* 5. FEATURED OFFERS & PROMOTIONS ROW */}
      <section id="home-offers" className="relative overflow-hidden py-14 scroll-mt-24">
        <FloatingGradientOrbs tone="peach" />
        <SectionGlow color="orange" position="right" />
        <SectionGlow color="orange" position="left" className="opacity-65" />
        <BackgroundParticles variant="sparkles" count={6} />
        <div className="relative z-10 w-[95%] mx-auto">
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

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {[
                { label: 'Weekend Mega Offers', offer: activeOffers.find((o) => o.spotlightType === 'weekend') || activeOffers[0], accent: '#E2682B' },
                { label: 'Featured Business Spotlight', offer: activeOffers.find((o) => o.spotlightType === 'spotlight') || activeOffers[1], accent: '#1E2A5E' },
                { label: 'New Arrival Promotions', offer: activeOffers.find((o) => o.spotlightType === 'new-arrival') || activeOffers[2], accent: '#3E9B6B' },
                { label: 'Local Exclusives', offer: activeOffers[3] || activeOffers[0], accent: '#F47721' },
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
                        <Link to={getCompanyPathById(listings, offer.listingId)} className="text-xs font-semibold text-[#1E2A5E] hover:text-[#E2682B]">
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

      {/* 6. "EVENTS IN AHMEDABAD" — 3D Scenic Showcase */}
      <section
        id="home-events"
        className="relative overflow-hidden scroll-mt-24"
      >
        {/* Continuous Ambient Orbs, Floating 3D Calendar, Balloons & Heritage Palace */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <FloatingGradientOrbs tone="lavender" />
          <BackgroundParticles variant="navy" count={6} />

          {/* Floating 3D Calendar (Top-Left, matching reference) */}
          <div className="bp-float-1 hidden lg:block absolute top-10 left-8 xl:left-16 w-28 h-28 drop-shadow-[0_18px_28px_rgba(23,45,104,0.22)]">
            <svg viewBox="0 0 110 110" className="w-full h-full">
              <g transform="rotate(-12 55 55)">
                <rect x="14" y="20" width="80" height="72" rx="14" fill="#FFFFFF" stroke="#E5DFD7" strokeWidth="2" />
                <path d="M14 34 C14 26 20 20 28 20 H80 C88 20 94 26 94 34 V44 H14 Z" fill="#F47721" />
                <rect x="30" y="10" width="9" height="18" rx="4.5" fill="#172D68" />
                <rect x="69" y="10" width="9" height="18" rx="4.5" fill="#172D68" />
                <g fill="#E6ECF7">
                  <rect x="24" y="52" width="14" height="12" rx="3" />
                  <rect x="47" y="52" width="14" height="12" rx="3" />
                  <rect x="70" y="52" width="14" height="12" rx="3" />
                  <rect x="24" y="70" width="14" height="12" rx="3" />
                  <rect x="70" y="70" width="14" height="12" rx="3" />
                </g>
                <path
                  d="M54 66 L56.8 71.8 L63.2 72.7 L58.6 77.2 L59.7 83.5 L54 80.5 L48.3 83.5 L49.4 77.2 L44.8 72.7 L51.2 71.8 Z"
                  fill="#F47721"
                />
                <ellipse
                  cx="55"
                  cy="62"
                  rx="48"
                  ry="14"
                  fill="none"
                  stroke="#FF9B42"
                  strokeWidth="2.5"
                  strokeOpacity="0.65"
                  transform="rotate(-14 55 62)"
                />
              </g>
            </svg>
          </div>

          {/* Hot-Air Balloons */}
          <div className="bp-float-2 hidden md:block absolute top-8 left-[22%] w-10 h-12 opacity-85">
            <svg viewBox="0 0 44 54" className="w-full h-full">
              <ellipse cx="22" cy="20" rx="15" ry="18" fill="#F47721" />
              <path d="M22 2 C15 8 15 32 22 38 C29 32 29 8 22 2 Z" fill="#FFE0A3" />
              <path d="M18 39 L26 39 L24.5 47 H19.5 Z" fill="#172D68" />
            </svg>
          </div>
          <div className="bp-float-3 hidden md:block absolute top-12 right-[22%] w-9 h-11 opacity-80">
            <svg viewBox="0 0 44 54" className="w-full h-full">
              <ellipse cx="22" cy="20" rx="15" ry="18" fill="#203C85" />
              <path d="M22 2 C15 8 15 32 22 38 C29 32 29 8 22 2 Z" fill="#FF9B42" />
              <path d="M18 39 L26 39 L24.5 47 H19.5 Z" fill="#172D68" />
            </svg>
          </div>

          {/* Right Ornate Heritage Palace Silhouette */}
          <svg
            viewBox="0 0 420 190"
            className="hidden lg:block absolute top-6 right-0 w-[340px] xl:w-[400px] h-auto opacity-85"
          >
            <defs>
              <linearGradient id="evtPalace" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5CFA0" />
                <stop offset="100%" stopColor="#DCA26A" />
              </linearGradient>
            </defs>
            <rect x="60" y="90" width="340" height="95" fill="url(#evtPalace)" />
            <rect x="110" y="62" width="240" height="32" fill="#F0C28E" />
            <rect x="180" y="38" width="96" height="145" fill="#F7DAB3" />
            <path d="M200 38 Q228 6 256 38 Z" fill="#E6B27A" />
            <rect x="128" y="34" width="28" height="150" fill="#DFAA74" />
            <path d="M124 34 Q142 12 160 34 Z" fill="#E8B884" />
            <rect x="296" y="28" width="32" height="156" fill="#DFAA74" />
            <path d="M292 28 Q312 4 332 28 Z" fill="#E8B884" />
            <g fill="#8F5D38" opacity="0.4">
              <path d="M214 180 V120 Q228 102 242 120 V180 Z" />
              <rect x="192" y="54" width="10" height="16" rx="5" />
              <rect x="210" y="54" width="10" height="16" rx="5" />
              <rect x="228" y="54" width="10" height="16" rx="5" />
              <rect x="246" y="54" width="10" height="16" rx="5" />
            </g>
          </svg>
        </div>

        {/* Main Content Container */}
        <div className="relative z-10 w-[95%] mx-auto py-8 sm:py-10 space-y-7">
          <ScrollReveal className="space-y-6">
            {/* Top Dual Pill: Discover Opportunities + Explore all opportunities -> */}
            <div className="flex flex-col items-center text-center">
              <div className="inline-flex flex-wrap items-center justify-center rounded-full bg-white/95 backdrop-blur-md p-1 border border-white shadow-[0_10px_28px_rgba(23,45,104,0.12)] mb-4">
                <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-display font-bold text-[#172D68]">
                  <Sparkles className="w-3.5 h-3.5 text-[#F47721]" />
                  <span>Discover Opportunities</span>
                </span>
                <Link
                  to="/events"
                  className="bp-btn-sheen inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-4 py-1.5 text-xs font-display font-bold shadow-sm hover:brightness-105 transition-all"
                >
                  <span>Explore all opportunities</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </Link>
              </div>

              {/* Centered Heading with Orange Burst Rays */}
              <div className="flex items-center justify-center gap-3 sm:gap-5">
                <svg viewBox="0 0 44 34" className="hidden sm:block w-8 h-6 shrink-0" aria-hidden="true">
                  <path d="M6 6 L36 13 M2 17 L38 19 M10 28 L36 24" stroke="#F47721" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
                <h2 className="text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#172D68] tracking-tight leading-tight">
                  Events in <span className="text-[#F47721]">{selectedCity}</span>
                </h2>
                <svg viewBox="0 0 44 34" className="hidden sm:block w-8 h-6 shrink-0" aria-hidden="true">
                  <path d="M38 6 L8 13 M42 17 L6 19 M34 28 L8 24" stroke="#F47721" strokeWidth="3.2" strokeLinecap="round" />
                </svg>
              </div>

              <p className="mt-1.5 text-xs sm:text-sm text-[#3B4463] font-medium max-w-xl">
                Join exciting events, workshops, and local gatherings in your neighborhood
              </p>
            </div>

            {/* 3-Card Events Carousel (NO Tab Bar, NO Time Counter) */}
            {cityEvents.length === 0 ? (
              <div className="bp-card rounded-3xl p-8 text-center mt-4">
                <p className="text-sm font-display font-bold text-[#1E2A5E]">No upcoming events in {selectedCity}</p>
                <div className="mt-3">
                  <Button size="sm" variant="primary" onClick={() => setSelectedCity('All Cities')}>Show All Cities</Button>
                </div>
              </div>
            ) : (
              <div className="relative pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setEvtCarIdx((i) => (i - 1 + Math.max(cityEvents.length, 1)) % Math.max(cityEvents.length, 1))
                  }
                  aria-label="Previous events"
                  className="hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#172D68] shadow-[0_10px_24px_rgba(23,45,104,0.18)] border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setEvtCarIdx((i) => (i + 1) % Math.max(cityEvents.length, 1))
                  }
                  aria-label="Next events"
                  className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#172D68] shadow-[0_10px_24px_rgba(23,45,104,0.18)] border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch overflow-hidden py-4 px-1">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {Array.from({ length: Math.min(3, cityEvents.length) }).map((_, offset) => {
                      const seqKey = evtCarIdx + offset;
                      const ev = cityEvents[seqKey % cityEvents.length];
                      if (!ev) return null;
                      const isFeatured = offset === 1;
                      const [dayOrMonth, secondPart] = ev.date.split(' ');
                      const monthLabel = secondPart ? dayOrMonth : 'DEC';
                      const dayLabel = secondPart || dayOrMonth || '20';

                      return (
                        <motion.div
                          key={seqKey}
                          layout
                          initial={{ opacity: 0, x: 48 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -48 }}
                          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                          className={`h-full relative ${isFeatured ? 'lg:scale-[1.03] z-20' : 'z-10'}`}
                        >
                          <Tilt3DCard className="h-full relative">
                            {isFeatured && (
                              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-4 py-1 text-[11px] font-display font-bold shadow-[0_8px_20px_rgba(244,119,33,0.4)] whitespace-nowrap">
                                <span>Featured Event</span>
                              </div>
                            )}

                            <article
                              className={`h-full rounded-[24px] bg-white/96 backdrop-blur-xl p-3.5 flex flex-col justify-between transition-all ${isFeatured
                                ? 'ring-2 ring-[#FF9B42] shadow-[0_26px_60px_-12px_rgba(244,119,33,0.3)]'
                                : 'border border-white shadow-[0_20px_48px_-14px_rgba(23,45,104,0.16)]'
                                }`}
                            >
                              <div>
                                <div className="relative h-44 sm:h-48 rounded-[18px] overflow-hidden group">
                                  <SafeImage
                                    src={ev.image}
                                    alt={ev.title}
                                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                                  />
                                  <div className="absolute inset-0 bg-gradient-to-t from-[#172D68]/55 via-transparent to-[#172D68]/20" />

                                  <div className="absolute top-3 left-3 rounded-xl bg-white/95 backdrop-blur-md px-2.5 py-1.5 text-center shadow-md border border-white min-w-[46px]">
                                    <p className="text-[9px] font-display font-extrabold text-[#F47721] uppercase leading-none">
                                      {monthLabel}
                                    </p>
                                    <p className="text-lg font-display font-extrabold text-[#172D68] leading-tight">
                                      {dayLabel}
                                    </p>
                                  </div>

                                  <span className="absolute top-3 right-3 inline-flex items-center gap-1 rounded-full bg-[#172D68]/85 backdrop-blur-md text-white px-2.5 py-1 text-[10px] font-semibold shadow-sm">
                                    <MapPin className="w-3 h-3 text-[#FF9B42]" />
                                    <span>{ev.city}</span>
                                  </span>

                                  <span className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-white/95 backdrop-blur-md text-[#172D68] px-3 py-1 text-[10px] font-display font-bold shadow-md">
                                    <Users className="w-3 h-3 text-[#F47721]" />
                                    <span>{ev.interestedCount}+ Attendees</span>
                                  </span>
                                </div>

                                <div className="px-1.5 pt-3.5">
                                  <h3 className="text-base sm:text-lg font-display font-extrabold text-[#172D68] leading-snug line-clamp-1">
                                    {ev.title}
                                  </h3>
                                  <p className="mt-1 text-xs text-[#5B6280] line-clamp-1">
                                    {ev.description}
                                  </p>

                                  <div className="mt-3 flex flex-wrap items-center gap-3 text-[11px] font-semibold text-[#5B6280]">
                                    <span className="inline-flex items-center gap-1">
                                      <Clock className="w-3.5 h-3.5 text-[#F47721]" />
                                      <span>{ev.time}</span>
                                    </span>
                                    <span className="inline-flex items-center gap-1">
                                      <MapPin className="w-3.5 h-3.5 text-[#F47721]" />
                                      <span>{ev.city}</span>
                                    </span>
                                  </div>
                                </div>
                              </div>

                              <div className="mt-4 pt-3 border-t border-[#EFE5D8] px-1.5 flex items-center justify-between gap-2">
                                <Link
                                  to="/events"
                                  className="bp-btn-sheen inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-4 py-2 text-xs font-display font-bold shadow-[0_8px_18px_rgba(244,119,33,0.3)] hover:brightness-105 transition-all"
                                >
                                  <span>{isFeatured ? 'Book Your Pass' : 'Register Now'}</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>

                                <Link
                                  to="/events"
                                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#172D68] hover:text-[#F47721] transition-colors"
                                >
                                  <span>View Details</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </article>
                          </Tilt3DCard>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Carousel Dots + View All Events Button */}
            <div className="flex flex-col items-center gap-3 pt-1">
              <div className="flex items-center gap-2">
                {[0, 1, 2].map((dot) => (
                  <button
                    key={dot}
                    type="button"
                    onClick={() => setEvtCarIdx(dot % Math.max(events.length, 1))}
                    aria-label={`Event slide ${dot + 1}`}
                    className={`h-2 rounded-full transition-all cursor-pointer ${evtCarIdx % 3 === dot ? 'w-6 bg-[#F47721]' : 'w-2 bg-[#B8C4E0] hover:bg-[#8FA2CC]'
                      }`}
                  />
                ))}
              </div>

              <Link
                to="/events"
                className="inline-flex items-center gap-2 rounded-full bg-white hover:bg-[#FFF9F0] text-[#172D68] border border-[#EBE4DA] shadow-[0_8px_22px_rgba(23,45,104,0.10)] px-6 py-2.5 text-xs sm:text-sm font-display font-bold transition-all hover:-translate-y-0.5"
              >
                <span>View All Events</span>
                <ArrowRight className="w-4 h-4 text-[#F47721]" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 6B. "JOBS IN AHMEDABAD" — Scenic Career Showcase (No Tab Bar, No Time Counter) */}
      <section
        id="home-jobs"
        className="relative overflow-hidden py-10 sm:py-12 scroll-mt-24"
      >
        {/* Continuous Ambient Glows + Heritage Palace & Modern Skyline Accent */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <FloatingGradientOrbs tone="navy" />
          <BackgroundParticles variant="warm" count={6} />

          {/* Right-Side Heritage Palace + Modern Skyline Accent */}
          <svg
            viewBox="0 0 520 190"
            className="hidden lg:block absolute top-3 right-0 w-[420px] xl:w-[500px] h-auto opacity-85"
          >
            <defs>
              <linearGradient id="jobPalaceGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#F5CFA0" />
                <stop offset="100%" stopColor="#DDA46E" />
              </linearGradient>
            </defs>
            <g fill="#C6D5EC" opacity="0.55">
              <rect x="420" y="62" width="22" height="120" rx="2" />
              <rect x="448" y="42" width="28" height="140" rx="2" />
              <rect x="482" y="76" width="24" height="106" rx="2" />
            </g>
            <rect x="90" y="88" width="310" height="94" fill="url(#jobPalaceGrad)" />
            <rect x="130" y="60" width="230" height="32" fill="#F0C28E" />
            <rect x="195" y="38" width="96" height="144" fill="#F7DAB3" />
            <path d="M214 38 Q243 8 272 38 Z" fill="#E6B27A" />
            <rect x="148" y="34" width="26" height="148" fill="#DFAA74" />
            <path d="M144 34 Q161 12 178 34 Z" fill="#E8B884" />
            <rect x="310" y="30" width="28" height="152" fill="#DFAA74" />
            <path d="M306 30 Q324 8 342 30 Z" fill="#E8B884" />
            <g fill="#8F5D38" opacity="0.38">
              <path d="M229 180 V120 Q243 102 257 120 V180 Z" />
              <rect x="206" y="54" width="10" height="16" rx="5" />
              <rect x="224" y="54" width="10" height="16" rx="5" />
              <rect x="242" y="54" width="10" height="16" rx="5" />
              <rect x="260" y="54" width="10" height="16" rx="5" />
            </g>
          </svg>
        </div>

        <div className="relative z-10 w-[95%] mx-auto space-y-6">
          <ScrollReveal className="space-y-6">
            {/* Header Row */}
            <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
              <div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0DF] border border-[#F47721]/25 px-3.5 py-1 text-xs font-display font-bold text-[#172D68]">
                  <Briefcase className="w-3.5 h-3.5 text-[#F47721]" />
                  <span>Local Job Opportunities</span>
                </span>

                <h2 className="mt-2.5 text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#172D68] tracking-tight leading-tight">
                  Jobs in{' '}
                  <span className="relative inline-block text-[#F47721]">
                    {selectedCity}
                    <svg
                      viewBox="0 0 190 14"
                      fill="none"
                      className="absolute -bottom-1.5 left-0 w-full h-3 text-[#F47721]"
                      aria-hidden="true"
                    >
                      <path
                        d="M3 10.5C50 2.5 128 1.5 187 8.5"
                        stroke="currentColor"
                        strokeWidth="3.5"
                        strokeLinecap="round"
                      />
                    </svg>
                  </span>
                </h2>

                <p className="mt-2 text-xs sm:text-sm text-[#4A5374] font-medium">
                  Find your dream job or the right talent – locally!
                </p>
              </div>

              <div className="hidden lg:block text-right pr-2">
                <p className="text-base font-display font-extrabold italic text-[#172D68] leading-tight">
                  Grow Your Career
                  <br />
                  <span className="text-[#F47721]">in {selectedCity}</span>
                </p>
              </div>
            </div>

            {/* Full-Width Pill Search Bar */}
            <form
              onSubmit={(e) => {
                e.preventDefault();
                navigate(jobQuery.trim() ? `/jobs?q=${encodeURIComponent(jobQuery.trim())}` : '/jobs');
              }}
              className="rounded-2xl md:rounded-full bg-white/95 backdrop-blur-md border border-white shadow-[0_14px_34px_rgba(23,45,104,0.10)] p-1.5 flex flex-col md:flex-row items-stretch md:items-center gap-2"
            >
              <div className="flex-1 flex items-center gap-2.5 px-3.5">
                <Search className="w-4 h-4 text-[#7D859E] shrink-0" />
                <input
                  type="text"
                  value={jobQuery}
                  onChange={(e) => setJobQuery(e.target.value)}
                  placeholder="Search for jobs (e.g. Developer, Marketing, etc.)..."
                  className="w-full py-2 text-sm bg-transparent text-[#172D68] placeholder:text-[#8E94AC] focus:outline-none"
                />
              </div>

              <button
                type="button"
                onClick={() => setCityModalOpen(true)}
                className="inline-flex items-center justify-between md:justify-center gap-2 px-4 py-2 rounded-full bg-[#FFF9F0] border border-[#EBE4DA] text-xs font-display font-bold text-[#172D68] hover:border-[#F47721] cursor-pointer shrink-0"
              >
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#F47721]" />
                  <span>{selectedCity}</span>
                </span>
                <ChevronDown className="w-3.5 h-3.5 text-[#7D859E]" />
              </button>

              <button
                type="submit"
                className="bp-btn-sheen inline-flex items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-6 py-2.5 text-xs sm:text-sm font-display font-bold shadow-[0_8px_20px_rgba(244,119,33,0.32)] hover:brightness-105 transition-all cursor-pointer shrink-0"
              >
                <span>Search Jobs</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>

            {/* 3-Card Jobs Carousel (Moves One-by-One, NO Tab Bar) */}
            {cityJobs.length === 0 ? (
              <div className="bp-card rounded-3xl p-8 text-center mt-4">
                <p className="text-sm font-display font-bold text-[#1E2A5E]">No open jobs in {selectedCity}</p>
                <div className="mt-3">
                  <Button size="sm" variant="primary" onClick={() => setSelectedCity('All Cities')}>Show All Cities</Button>
                </div>
              </div>
            ) : (
              <div className="relative pt-3">
                <button
                  type="button"
                  onClick={() =>
                    setJobCarIdx((i) => (i - 1 + Math.max(cityJobs.length, 1)) % Math.max(cityJobs.length, 1))
                  }
                  aria-label="Previous jobs"
                  className="hidden lg:flex absolute -left-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#172D68] shadow-[0_10px_24px_rgba(23,45,104,0.18)] border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setJobCarIdx((i) => (i + 1) % Math.max(cityJobs.length, 1))
                  }
                  aria-label="Next jobs"
                  className="hidden lg:flex absolute -right-4 top-1/2 -translate-y-1/2 z-30 w-10 h-10 rounded-full bg-white/95 hover:bg-white text-[#172D68] shadow-[0_10px_24px_rgba(23,45,104,0.18)] border border-[#EBE4DA] items-center justify-center cursor-pointer transition-transform hover:scale-110"
                >
                  <ChevronRight className="w-5 h-5" />
                </button>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch overflow-hidden py-4 px-1">
                  <AnimatePresence mode="popLayout" initial={false}>
                    {Array.from({ length: Math.min(4, cityJobs.length) }).map((_, offset) => {
                      const seqKey = jobCarIdx + offset;
                      const job = cityJobs[seqKey % cityJobs.length];
                      if (!job) return null;
                      const isPopular = offset === 1;
                      const isFeatured = offset === 0;

                      return (
                        <motion.div
                          key={seqKey}
                          layout
                          initial={{ opacity: 0, x: 48 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -48 }}
                          transition={{ duration: 0.48, ease: [0.22, 1, 0.36, 1] }}
                          className={`h-full relative ${isPopular ? 'lg:scale-[1.03] z-20' : 'z-10'}`}
                        >
                          <Tilt3DCard className="h-full relative">
                            {isPopular && (
                              <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 z-30 inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-4 py-1 text-[11px] font-display font-bold shadow-[0_8px_20px_rgba(244,119,33,0.4)] whitespace-nowrap">
                                <span>Most Popular</span>
                              </div>
                            )}

                            <article
                              className={`relative overflow-hidden h-full rounded-[24px] bg-white/96 backdrop-blur-xl p-5 flex flex-col justify-between transition-all ${isPopular
                                ? 'ring-2 ring-[#FF9B42] shadow-[0_26px_60px_-12px_rgba(244,119,33,0.28)]'
                                : 'border border-white shadow-[0_18px_44px_-14px_rgba(23,45,104,0.14)]'
                                }`}
                            >
                              <div
                                aria-hidden="true"
                                className="pointer-events-none absolute -right-4 bottom-6 w-28 h-28 rounded-2xl bg-gradient-to-br from-[#EEF2FC] to-[#FFF0DF]/60 opacity-55 rotate-6"
                              />

                              <div className="relative z-10">
                                <div className="flex items-center justify-between gap-2">
                                  {isFeatured ? (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#FFF0DF] text-[#F47721] px-2.5 py-0.5 text-[10px] font-display font-bold">
                                      Featured Job
                                    </span>
                                  ) : (
                                    <span className="inline-flex items-center gap-1 rounded-full bg-[#EEF2FC] text-[#172D68] px-2.5 py-0.5 text-[10px] font-display font-bold">
                                      {job.postedDate}
                                    </span>
                                  )}

                                  <span className="inline-flex items-center gap-1 rounded-full bg-[#ECF8F1] text-[#3E9B6B] px-2.5 py-0.5 text-[10px] font-bold">
                                    <CheckCircle2 className="w-3 h-3" />
                                    <span>{job.type}</span>
                                  </span>
                                </div>

                                <div className="mt-3.5 flex items-center gap-2.5">
                                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#172D68] to-[#203C85] text-white font-display font-extrabold text-xs flex items-center justify-center shrink-0 shadow-xs">
                                    {job.companyName.slice(0, 2).toUpperCase()}
                                  </div>
                                  <p className="text-xs font-semibold text-[#5B6280] truncate">
                                    {job.companyName}
                                  </p>
                                </div>

                                <h3 className="mt-3 text-lg font-display font-extrabold text-[#172D68] leading-snug line-clamp-1">
                                  {job.title}
                                </h3>

                                <div className="mt-2.5 space-y-1.5 text-xs text-[#5B6280]">
                                  <p className="flex items-center gap-1.5">
                                    <MapPin className="w-3.5 h-3.5 text-[#172D68] shrink-0" />
                                    <span className="truncate">{job.location}</span>
                                  </p>
                                  <p className="flex items-center gap-1.5">
                                    <Briefcase className="w-3.5 h-3.5 text-[#172D68] shrink-0" />
                                    <span>{job.experience}</span>
                                  </p>
                                  <p className="flex items-center gap-1.5 font-mono-num font-bold text-[#F47721]">
                                    <IndianRupee className="w-3.5 h-3.5 shrink-0" />
                                    <span>
                                      {formatINR(job.salaryMin)} – {formatINR(job.salaryMax)}/mo
                                    </span>
                                  </p>
                                </div>
                              </div>

                              <div className="relative z-10 mt-4 pt-3 border-t border-[#EFE5D8] flex items-center justify-between gap-3">
                                <p className="text-[11px] text-[#5B6280] line-clamp-2 flex-1">
                                  {job.description}
                                </p>
                                <Link
                                  to="/jobs"
                                  className="inline-flex items-center gap-1 text-xs font-display font-bold text-[#172D68] hover:text-[#F47721] transition-colors shrink-0"
                                >
                                  <span>View Details</span>
                                  <ArrowRight className="w-3.5 h-3.5" />
                                </Link>
                              </div>
                            </article>
                          </Tilt3DCard>
                        </motion.div>
                      );
                    })}
                  </AnimatePresence>
                </div>
              </div>
            )}

            {/* Bottom Deep-Navy Stats & Post a Job Banner */}
            <div className="relative overflow-hidden rounded-[22px] bg-gradient-to-r from-[#122254] via-[#172D68] to-[#203C85] border border-[#2C4BA0]/50 shadow-[0_20px_50px_rgba(23,45,104,0.28)] px-6 py-4 sm:px-8 sm:py-5 flex flex-col lg:flex-row items-center justify-between gap-5 text-white">
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-6 sm:gap-8">
                <div className="flex items-center gap-3 pr-6 sm:border-r border-white/15">
                  <Users className="w-6 h-6 text-[#FF9B42] shrink-0" />
                  <div>
                    <p className="text-lg font-display font-extrabold leading-none">2,500+</p>
                    <p className="text-[11px] text-white/75 mt-1">Job Openings</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 pr-6 lg:border-r border-white/15">
                  <Building2 className="w-6 h-6 text-[#FF9B42] shrink-0" />
                  <div>
                    <p className="text-lg font-display font-extrabold leading-none">1,000+</p>
                    <p className="text-[11px] text-white/75 mt-1">Companies</p>
                  </div>
                </div>

                <div className="text-center sm:text-left">
                  <p className="text-sm font-display font-bold">Find Better Opportunities</p>
                  <p className="text-[11px] text-white/75">Build a brighter future with BizPot</p>
                </div>
              </div>

              <Link
                to="/register?type=vendor"
                className="bp-btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#FF9B42] to-[#F47721] text-white px-6 py-3 text-xs sm:text-sm font-display font-bold shadow-[0_10px_24px_rgba(244,119,33,0.4)] hover:brightness-105 transition-all shrink-0"
              >
                <Briefcase className="w-4 h-4" />
                <span>Post a Job Free</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </ScrollReveal>
        </div>
      </section>

      {/* 7. HOW BIZPOT WORKS (3D Frosted Stepper + Path Toggle) */}
      <section className="relative overflow-hidden py-10 sm:py-12 lg:py-14">
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <AmbientBackground orbTone="warm" particles="nodes" />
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
        </div>

        <div className="relative z-10 w-[95%] mx-auto">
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
                      className={`relative z-10 inline-flex items-center gap-2 px-4 sm:px-5 py-2 rounded-full text-xs font-bold transition-colors cursor-pointer ${active ? 'text-[#E25A1D]' : 'text-[#5B6280] hover:text-[#13204F]'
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
      <section className="relative overflow-hidden py-10 sm:py-12">
        <ScrollReveal direction="scale" className="w-[95%] mx-auto">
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
        </ScrollReveal>
      </section>

      {/* 9. BUILT FOR VENDORS AND SHOPPERS ALIKE */}
      <section className="relative overflow-hidden py-12 sm:py-14">
        <AmbientBackground orbTone="navy" particles="navy" />
        <div className="relative z-10 w-[95%] mx-auto">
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
      <section className="relative overflow-hidden py-14">
        <FloatingGradientOrbs tone="navy" />
        <SectionGlow color="orange" position="center" />
        <div className="relative z-10 w-[95%] mx-auto">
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
                  className={`rounded-[24px] p-6 bg-white flex flex-col justify-between ${plan.isPopular ? 'bp-gradient-border shadow-xl' : 'border border-[#EBE4DA] shadow-sm'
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
      <section className="relative overflow-hidden py-16">
        <FloatingGradientOrbs tone="peach" />
        <BackgroundParticles variant="warm" count={4} />
        <div className="relative z-10 w-[95%] mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10">
          {/* Testimonials */}
          <ScrollReveal direction="right" className="lg:col-span-6">
            <p className="text-xs font-semibold text-[#E2682B]">Community stories</p>
            <h2 className="mt-1 text-2xl font-display font-bold text-[#1E2A5E]">
              Loved by local owners &amp; residents
            </h2>
            {testimonials.length > 0 && (() => {
              const activeTesti = testimonials[testiIdx % testimonials.length];
              return (
                <div className="mt-6 bp-card rounded-[24px] p-7 bg-gradient-to-br from-white to-[#FFF3E6]/40">
                  <div className="flex items-center gap-1 mb-4">
                    {Array.from({ length: activeTesti.rating }).map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-[#F2B33D] text-[#F2B33D]" />
                    ))}
                  </div>
                  <blockquote className="text-base text-[#1B2140] leading-relaxed font-medium">
                    “{activeTesti.quote}”
                  </blockquote>
                  <p className="mt-3 text-xs font-semibold text-[#3E9B6B]">
                    Outcome: {activeTesti.outcome}
                  </p>
                  <div className="mt-6 pt-5 border-t border-[#EBE4DA] flex items-center justify-between gap-4">
                    <div className="flex items-center gap-3">
                      <div className="w-11 h-11 rounded-2xl bg-[#1E2A5E] text-white font-display font-bold text-sm flex items-center justify-center">
                        {activeTesti.initials}
                      </div>
                      <div>
                        <p className="text-sm font-display font-bold text-[#1E2A5E]">
                          {activeTesti.name}
                        </p>
                        <p className="text-xs text-[#5B6280]">
                          {activeTesti.role}, {activeTesti.organization} · {activeTesti.city}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => setTestiIdx((i) => (i - 1 + testimonials.length) % testimonials.length)}
                        aria-label="Previous testimonial"
                        className="w-9 h-9 rounded-xl bg-white border border-[#EBE4DA] flex items-center justify-center hover:border-[#E2682B] cursor-pointer"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setTestiIdx((i) => (i + 1) % testimonials.length)}
                        aria-label="Next testimonial"
                        className="w-9 h-9 rounded-xl bg-white border border-[#EBE4DA] flex items-center justify-center hover:border-[#E2682B] cursor-pointer"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })()}
          </ScrollReveal>

          {/* FAQ Accordion */}
          <ScrollReveal direction="left" delay={0.1} className="lg:col-span-6">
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
                        className={`w-4 h-4 text-[#E2682B] shrink-0 transition-transform ${isOpen ? 'rotate-180' : ''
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
          </ScrollReveal>
        </div>
      </section>

      {/* 12. APP / NEWSLETTER BAND & BIG VENDOR CTA */}
      <section className="relative overflow-hidden pt-6 pb-4">
        <ScrollReveal direction="up" className="w-[95%] mx-auto space-y-6">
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
        </ScrollReveal>
      </section>
    </div>
  );
}
