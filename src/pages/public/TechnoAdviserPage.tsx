import React, { Suspense, lazy, useRef, useState } from 'react';
import { useGSAP } from '@gsap/react';
import {
  ArrowRight,
  BarChart3,
  Briefcase,
  CalendarCheck,
  Check,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  CloudUpload,
  Code2,
  Globe,
  Headphones,
  Hospital,
  Hotel,
  Layers,
  LayoutGrid,
  Mail,
  PackageCheck,
  Phone,
  Plane,
  Rocket,
  Search,
  Settings,
  ShoppingCart,
  Smartphone,
  Sparkles,
  Truck,
  Users,
  Utensils,
} from 'lucide-react';
import { Modal } from '../../components/ui/Overlays';
import { useApp } from '../../context/AppContext';
import '../../animations/ta/ta-animations.css';
import { initSmoothScroll } from '../../animations/ta/smoothScroll';
import { initCustomCursor } from '../../animations/ta/cursor';
import { initAllScrollSections } from '../../animations/ta/sections';
import { SolutionSticker3D, SolutionStickerKind } from '../../components/ta/SolutionSticker3D';

const TechnoGuide = lazy(() => import('../../components/ta/TechnoGuide'));

/* ============================================================================
   BRAND LOGO MARK (TechnoAdviser Official Logo)
   ============================================================================ */
function TechnoAdviserLogo({ compact = false }: { compact?: boolean }) {
  return (
    <div className="inline-flex items-center select-none">
      <img
        src="/images/ta-logo.png"
        alt="TechnoAdviser Technologies Pvt. Ltd."
        className={compact ? 'h-8 w-auto object-contain' : 'h-10 sm:h-11 w-auto object-contain'}
      />
    </div>
  );
}

/* ============================================================================
   DATA (Preserved Content, Text, Links, and Branding)
   ============================================================================ */
const HERO_SERVICES = [
  'Web Development',
  'Mobile App Development',
  'UI/UX Design',
  'Digital Marketing',
  'E-Commerce Solutions',
  'Cloud Services',
];

const HERO_COLLAGE_CARDS = [
  {
    title: 'Web Development',
    caption: 'WEB DEVELOPMENT',
    badge: 'React · Next.js · Node',
    from: 'top-left',
    pos: 'top-14 left-[2%] xl:left-[4%]',
    icon: Code2,
    bg: 'from-[#3B82F6] to-[#1D4ED8]',
    image: '/images/ta-hero-web.webp',
  },
  {
    title: 'Mobile Apps',
    caption: 'MOBILE APPS',
    badge: 'iOS · Android · Flutter',
    from: 'top-right',
    pos: 'top-14 right-[2%] xl:right-[4%]',
    icon: Smartphone,
    bg: 'from-[#F26A1B] to-[#FF8A3D]',
    image: '/images/ta-hero-mobile.webp',
  },
  {
    title: 'Cloud Services',
    caption: 'CLOUD SERVICES',
    badge: 'AWS · DevOps · Security',
    from: 'bottom-left',
    pos: 'bottom-6 left-[2%] xl:left-[4%]',
    icon: CloudUpload,
    bg: 'from-[#6366F1] to-[#4338CA]',
    image: '/images/ta-hero-cloud.webp',
  },
  {
    title: 'UI/UX & Growth',
    caption: 'DESIGN & GROWTH',
    badge: 'Figma · SEO · CRO',
    from: 'bottom-right',
    pos: 'bottom-6 right-[2%] xl:right-[4%]',
    icon: Layers,
    bg: 'from-[#22C55E] to-[#15803D]',
    image: '/images/ta-hero-uiux.webp',
  },
];

const TECH_STACK = [
  { name: 'Support', icon: Headphones, color: 'text-[#E25A1D]', bg: 'from-[#FFF1E6] to-[#FFE1C9]' },
  { name: 'License', icon: Layers, color: 'text-[#0EA5E9]', bg: 'from-[#E0F5FE] to-[#BAE6FD]' },
  { name: 'Project', icon: Briefcase, color: 'text-[#D97706]', bg: 'from-[#FEF3C7] to-[#FDE68A]' },
  { name: 'WordPress', icon: Globe, color: 'text-[#1E2A5E]', bg: 'from-[#EEF2FF] to-[#DBEAFE]' },
  { name: 'Shopify', icon: ShoppingCart, color: 'text-[#16A34A]', bg: 'from-[#DCFCE7] to-[#BBF7D0]' },
  { name: 'WooCommerce', icon: Sparkles, color: 'text-[#7C3AED]', bg: 'from-[#F3E8FF] to-[#E9D5FF]' },
];

const COLLAGE_EDGES = [
  'top-left',
  'top',
  'top',
  'top-right',
  'left',
  'bottom-left',
  'bottom-right',
  'right',
  'bottom-left',
  'bottom',
  'bottom',
  'bottom-right',
] as const;

const SOLUTIONS: {
  title: string;
  desc: string;
  icon: typeof Globe;
  cardGlow: string;
  iconBg: string;
  sticker?: string;
  stickerKind?: SolutionStickerKind;
}[] = [
  {
    title: 'Corporate Websites',
    desc: 'Website providing your business identity and information.',
    icon: Globe,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(59,130,246,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(147,197,253,0.18), transparent 45%)',
    iconBg: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]',
    sticker: '/images/ta-sol-web.webp',
  },
  {
    title: 'eCommerce Portals',
    desc: 'Online Store with most Retails & Wholesaler modules.',
    icon: ShoppingCart,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(34,197,94,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(134,239,172,0.18), transparent 45%)',
    iconBg: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    sticker: '/images/ta-sol-ecom.webp',
  },
  {
    title: 'Utility Mob. Apps',
    desc: 'Let us help you to make your solution at your finger tips.',
    icon: Smartphone,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(139,92,246,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(196,181,253,0.18), transparent 45%)',
    iconBg: 'bg-[#EDE9FE] text-[#6D28D9] border-[#DDD6FE]',
    sticker: '/images/ta-sol-mobile.webp',
  },
  {
    title: 'ERP (Customized)',
    desc: 'Customized ERP as per your requirement.',
    icon: Briefcase,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(249,115,22,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(253,186,116,0.18), transparent 45%)',
    iconBg: 'bg-[#FFEDD5] text-[#EA580C] border-[#FED7AA]',
    sticker: '/images/ta-sol-erp.webp',
  },
  {
    title: 'CRM (Custom)',
    desc: 'Customized CRM as per your requirement.',
    icon: Users,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(37,99,235,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(147,197,253,0.18), transparent 45%)',
    iconBg: 'bg-[#DBEAFE] text-[#1D4ED8] border-[#BFDBFE]',
    sticker: '/images/ta-sol-crm.webp',
  },
  {
    title: 'Hotel Booking Management',
    desc: 'Hotel Booking & Reservation for hotels and resorts.',
    icon: Hotel,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(244,63,94,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(253,164,175,0.18), transparent 45%)',
    iconBg: 'bg-[#FFE4E6] text-[#E11D48] border-[#FECDD3]',
    sticker: '/images/ta-sol-hotel.webp',
  },
  {
    title: 'Restaurant Management',
    desc: 'Run your restaurant simpler with our system.',
    icon: Utensils,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(22,163,74,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(134,239,172,0.18), transparent 45%)',
    iconBg: 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0]',
    sticker: '/images/ta-sol-restaurant.webp',
  },
  {
    title: 'Delivery Management',
    desc: 'Track and deliver with ease.',
    icon: Truck,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(6,182,212,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(165,243,252,0.18), transparent 45%)',
    iconBg: 'bg-[#CFFAFE] text-[#0E7490] border-[#A5F3FC]',
    sticker: '/images/ta-sol-delivery.webp',
  },
  {
    title: 'Inventory Management',
    desc: 'Stay in control of your inventory.',
    icon: PackageCheck,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(13,148,136,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(153,246,228,0.18), transparent 45%)',
    iconBg: 'bg-[#CCFBF1] text-[#0F766E] border-[#99F6E4]',
    stickerKind: 'inventory',
  },
  {
    title: 'Hospital Management',
    desc: 'Advanced hospital & patient management system.',
    icon: Hospital,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(239,68,68,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(254,202,202,0.18), transparent 45%)',
    iconBg: 'bg-[#FEE2E2] text-[#DC2626] border-[#FECACA]',
    stickerKind: 'hospital',
  },
  {
    title: 'Tours & Travel Management',
    desc: 'Plan, book and travel easily.',
    icon: Plane,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(59,130,246,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(147,197,253,0.18), transparent 45%)',
    iconBg: 'bg-[#DBEAFE] text-[#2563EB] border-[#BFDBFE]',
    stickerKind: 'travel',
  },
  {
    title: 'Appointment Management',
    desc: 'Schedule appointments seamlessly.',
    icon: CalendarCheck,
    cardGlow:
      'radial-gradient(circle at 12% 14%, rgba(124,58,237,0.14), transparent 52%), radial-gradient(circle at 90% 10%, rgba(221,214,254,0.18), transparent 45%)',
    iconBg: 'bg-[#EDE9FE] text-[#7C3AED] border-[#DDD6FE]',
    stickerKind: 'appointment',
  },
];

const PORTFOLIO_PROJECTS = [
  {
    id: 'p1',
    badge: 'Custom',
    category: 'E-Commerce',
    flag: '🇮🇳',
    title: 'Shulj Cetd Studio',
    desc: 'For years, Jewellery manufacturers suffered from downloading generic 3D files created by video...',
    tags: ['UI/UX Design', 'Development', 'Branding'],
    previewBg: 'from-[#FFF3E0] via-[#FDE2B8] to-[#E2955A]',
    previewTitle: 'Bespoke Jewellery 3D Studio',
    previewImage: '/images/ta-portfolio-1.jpg',
  },
  {
    id: 'p2',
    badge: 'Cloud',
    category: 'Business',
    flag: '🇦🇺',
    title: 'Aussie Smart Energy',
    desc: 'Aussie Smart Energy, an innovative client from Australia, is looking for a user friendly website to...',
    tags: ['CMS', 'Catalogue', 'Business Profile'],
    previewBg: 'from-[#0F2C59] via-[#1E4B8F] to-[#3B82F6]',
    previewTitle: 'Clean Solar & Smart Grid Portal',
    previewImage: '/images/ta-portfolio-2.jpg',
  },
  {
    id: 'p3',
    badge: 'Business',
    category: 'Business',
    flag: '🇷🇴',
    title: 'ASMAS TRADING LLC',
    desc: 'Leading Trading House, ASMAS TRADING LLC is a recognized independent and reliable supplier o...',
    tags: ['Business', 'Trading', 'Global Markets'],
    previewBg: 'from-[#334155] via-[#475569] to-[#94A3B8]',
    previewTitle: 'Range of Industrial Products',
    previewImage: '/images/ta-portfolio-3.jpg',
  },
  {
    id: 'p4',
    badge: 'Development',
    category: 'Gallery',
    flag: '🇮🇳',
    title: 'Kala Creation',
    desc: "Document organized style with Kala Creation, Ahmedabad's leading destination for premium...",
    tags: ['Creative', 'CMS', 'Portfolio'],
    previewBg: 'from-[#111827] via-[#1F2937] to-[#374151]',
    previewTitle: 'Architectural & Creative Studio',
  },
  {
    id: 'p5',
    badge: 'CMS',
    category: 'Business',
    flag: '🇮🇳',
    title: 'HT - International Group',
    desc: 'HT - International Group is a highly reputed, multi-national organization with an established...',
    tags: ['Corporate', 'Business', 'International'],
    previewBg: 'from-[#78350F] via-[#D97706] to-[#FBBF24]',
    previewTitle: 'Global Enterprise Conglomerate',
  },
  {
    id: 'p6',
    badge: 'Portfolio',
    category: 'Gallery',
    flag: '🇮🇳',
    title: 'Devion - Multi site portal with Group of Companies',
    desc: 'When Group of Companies strives as a premier, highly cost-effective conglomerate with a...',
    tags: ['CMS', 'MultiSite', 'Group of Companies'],
    previewBg: 'from-[#1E3A8A] via-[#2563EB] to-[#60A5FA]',
    previewTitle: 'Empowering Progress. Building Futures.',
  },
];

const CUSTOMERS = [
  { name: 'MAHARRY INDUSTRIES', accent: 'text-[#DC2626]', style: 'font-extrabold tracking-tight' },
  { name: 'MAX', accent: 'text-[#DC2626]', style: 'font-black tracking-widest text-xl' },
  { name: 'NANDA AUTO ENTERPRISE', accent: 'text-[#1D4ED8]', style: 'font-bold tracking-tight' },
  { name: 'Omni Sports', accent: 'text-[#15803D]', style: 'font-extrabold' },
  { name: 'ASMHI', accent: 'text-[#0F1B4D]', style: 'font-black tracking-wider' },
  { name: 'USSIE', accent: 'text-[#1E3A8A]', style: 'font-black tracking-widest' },
];

const MOSAIC_COLORS = ['#F26A1B', '#FF8A3D', '#0F1B4D', '#FFF4EC', '#FDBA74'];

export function TechnoAdviserPage() {
  const { addToast } = useApp();
  const rootRef = useRef<HTMLDivElement>(null);
  const lenisRef = useRef<ReturnType<typeof initSmoothScroll>['lenis']>(null);

  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const [portfolioFilter, setPortfolioFilter] = useState<'All' | 'E-Commerce' | 'Business' | 'Gallery'>('All');
  const [quoteModalOpen, setQuoteModalOpen] = useState(false);
  const [selectedSolution, setSelectedSolution] = useState<(typeof SOLUTIONS)[0] | null>(null);
  const [selectedProject, setSelectedProject] = useState<(typeof PORTFOLIO_PROJECTS)[0] | null>(null);
  const [quoteForm, setQuoteForm] = useState({ name: '', email: '', phone: '', requirement: '' });

  const filteredProjects =
    portfolioFilter === 'All'
      ? PORTFOLIO_PROJECTS
      : PORTFOLIO_PROJECTS.filter((p) => p.category === portfolioFilter);

  // Scroll-driven GSAP + Lenis lifecycle with @gsap/react useGSAP cleanup
  useGSAP(
    () => {
      const scope = rootRef.current;
      if (!scope) return;

      const { lenis, destroy: destroyScroll } = initSmoothScroll();
      lenisRef.current = lenis;
      const destroyCursor = initCustomCursor(scope);
      const destroySections = initAllScrollSections(scope);

      return () => {
        destroySections();
        destroyCursor();
        destroyScroll();
      };
    },
    { scope: rootRef }
  );

  const scrollToSection = (id: string) => {
    setActiveDropdown(null);
    const el = document.getElementById(id);
    if (!el) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(el, { offset: -64 });
    } else {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleBackToTop = () => {
    if (lenisRef.current) {
      lenisRef.current.scrollTo(0);
    } else {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleQuoteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quoteForm.name.trim() || !quoteForm.phone.trim()) {
      addToast('Missing details', 'Please enter your name and phone number.', 'warning');
      return;
    }
    addToast('Quote request received!', 'Our TechnoAdviser team will reach out within 24 hours.', 'success');
    setQuoteForm({ name: '', email: '', phone: '', requirement: '' });
    setQuoteModalOpen(false);
  };

  return (
    <div
      ref={rootRef}
      className="relative min-h-screen bg-[#FFF4EC] text-[#0F1B4D] overflow-x-clip selection:bg-[#F26A1B]/20 selection:text-[#0F1B4D]"
    >
      {/* Top Scroll Progress Bar */}
      <div
        data-scroll-progress
        className="fixed top-0 left-0 right-0 h-[3px] bg-gradient-to-r from-[#F26A1B] via-[#FF8A3D] to-[#FBBF24] origin-left scale-x-0 z-[70] pointer-events-none"
      />

      {/* Custom Cursor (Desktop Pointer Devices Only) */}
      <div data-ta-cursor-dot className="ta-cursor-dot hidden md:block" aria-hidden="true" />
      <div data-ta-cursor-ring className="ta-cursor-ring hidden md:flex" aria-hidden="true" />

      {/* =====================================================================
          1. TOP NAVBAR (Hides on scroll down, shows on scroll up)
          ===================================================================== */}
      <header
        data-ta-navbar
        className="fixed top-0 left-0 right-0 z-50 backdrop-blur-xl bg-white/85 border-b border-[#F26A1B]/15 shadow-[0_6px_24px_-12px_rgba(15,27,77,0.12)]"
      >
        <div className="w-[90%] mx-auto h-16 flex items-center justify-between gap-4">
          <button type="button" onClick={() => scrollToSection('ta-hero')} className="cursor-pointer">
            <TechnoAdviserLogo />
          </button>

          <nav className="hidden md:flex items-center gap-6 text-xs font-semibold text-[#0F1B4D]">
            <button
              type="button"
              onClick={() => scrollToSection('ta-hero')}
              className="ta-nav-link is-active text-[#F26A1B] font-bold cursor-pointer"
            >
              Home
            </button>
            <div className="relative">
              <button
                type="button"
                onClick={() => setActiveDropdown(activeDropdown === 'about' ? null : 'about')}
                className="ta-nav-link inline-flex items-center gap-1 hover:text-[#F26A1B] transition-colors cursor-pointer"
              >
                About Us <ChevronDown className="w-3.5 h-3.5" />
              </button>
              {activeDropdown === 'about' && (
                <div className="absolute left-0 top-full mt-2 w-48 rounded-2xl bg-white border border-[#EBE4DA] shadow-xl p-2 space-y-1 z-50">
                  <button
                    type="button"
                    onClick={() => scrollToSection('ta-stats-band')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FFF4EC] text-xs font-semibold cursor-pointer"
                  >
                    Our Track Record
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToSection('ta-customers')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-[#FFF4EC] text-xs font-semibold cursor-pointer"
                  >
                    Valuable Customers
                  </button>
                </div>
              )}
            </div>
            <button
              type="button"
              onClick={() => scrollToSection('ta-solutions')}
              className="ta-nav-link inline-flex items-center gap-1 hover:text-[#F26A1B] transition-colors cursor-pointer"
            >
              Services <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ta-portfolio')}
              className="ta-nav-link inline-flex items-center gap-1 hover:text-[#F26A1B] transition-colors cursor-pointer"
            >
              Solutions <ChevronDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ta-cta-band')}
              className="ta-nav-link hover:text-[#F26A1B] transition-colors cursor-pointer"
            >
              Career
            </button>
            <button
              type="button"
              onClick={() => scrollToSection('ta-portfolio')}
              className="ta-nav-link hover:text-[#F26A1B] transition-colors cursor-pointer"
            >
              Blog
            </button>
          </nav>

          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={() => scrollToSection('ta-solutions')}
              aria-label="Search solutions"
              data-magnetic
              className="w-9 h-9 rounded-full bg-white border border-[#EBE4DA] shadow-xs flex items-center justify-center text-[#0F1B4D] hover:border-[#F26A1B] hover:text-[#F26A1B] transition-colors cursor-pointer"
            >
              <Search className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setQuoteModalOpen(true)}
              data-magnetic
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold shadow-[0_10px_24px_-8px_rgba(242,106,27,0.65)] transition-all cursor-pointer group"
            >
              <span>Contact us</span>
              <ChevronRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
            </button>
          </div>
        </div>
      </header>

      {/* =====================================================================
          SECTION 1: PINNED HERO -> SHRINK TO CENTER + COLLAGE + ORANGE WIPE
          ===================================================================== */}
      <section
        id="ta-hero"
        className="relative min-h-screen pt-20 pb-10 flex items-center overflow-hidden bg-[#FFF9F4]"
      >
        {/* Full-Width Responsive Background Wordmark */}
        <div
          data-hero-giant-word
          aria-hidden="true"
          className="pointer-events-none select-none absolute top-14 left-0 right-0 text-center text-[9.2vw] font-display font-black tracking-[-0.02em] leading-none text-[#F26A1B]/[0.08] whitespace-nowrap z-0"
        >
          TECHNOADVISER
        </div>

        {/* Parallax Decorative Orange Ribbon */}
        <div
          data-ta-parallax="-55"
          data-ta-rotate="6"
          className="pointer-events-none absolute -bottom-16 -right-16 w-[440px] h-[220px] rounded-[120px] bg-gradient-to-tr from-[#F26A1B] via-[#FF8A3D] to-[#FBBF24] opacity-80 blur-[1px] -rotate-12 shadow-2xl"
        />

        {/* Scroll-Scrubbed True-Transparent 3D Illustrations around Centered Hero Visual (EFFECT 2) */}
        <div className="pointer-events-none absolute inset-0 z-20 hidden md:block">
          {HERO_COLLAGE_CARDS.map((c, idx) => (
            <div
              key={c.title}
              data-anim="collage-card"
              data-from={c.from}
              className={`absolute ${c.pos} w-[260px] lg:w-[300px] xl:w-[335px] flex flex-col items-center text-center`}
            >
              <img
                src={c.image}
                alt={c.title}
                className={`w-full h-auto max-h-[250px] xl:max-h-[290px] object-contain drop-shadow-[0_24px_38px_rgba(15,27,77,0.18)] ${
                  idx % 2 === 0 ? 'ta-float-slow' : 'ta-float-alt'
                }`}
              />
              <div className="mt-1 flex flex-col items-center gap-0.5">
                <span className="text-[10px] font-extrabold tracking-widest uppercase text-[#F26A1B] leading-tight">
                  {c.caption}
                </span>
                <p className="text-base font-extrabold text-[#0F1B4D] leading-snug">
                  {c.title}
                </p>
                <span className="text-[11px] font-semibold text-[#5A6585] leading-tight">
                  {c.badge}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="relative z-10 w-[90%] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Left Copy Column (slides away on scroll) */}
            <div data-hero-left className="lg:col-span-6 space-y-5">
              <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/90 border border-[#F26A1B]/25 shadow-xs text-xs font-bold text-[#C8521A]">
                <span className="w-2 h-2 rounded-full bg-[#F26A1B] animate-pulse" />
                Techno Advisory Center Since 2018
              </div>

              <h1 className="text-4xl sm:text-5xl lg:text-[56px] font-display font-extrabold leading-[1.06] tracking-tight text-[#0F1B4D]">
                <span className="block">Experience.</span>
                <span className="inline-flex items-center gap-2.5 flex-wrap">
                  <span className="ta-shimmer-text">Expertise.</span>
                  <span
                    className="inline-flex items-center justify-center w-[1.2em] h-[0.92em] rounded-xl bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white shadow-md align-middle"
                    aria-hidden="true"
                  >
                    <Code2 className="w-[0.58em] h-[0.58em]" />
                  </span>
                </span>
                <span className="block">Results.</span>
              </h1>

              <ul className="space-y-2 pt-1">
                {HERO_SERVICES.map((srv) => (
                  <li key={srv} className="flex items-center gap-2.5 text-sm font-semibold text-[#0F1B4D]">
                    <span className="w-5 h-5 rounded-full bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white flex items-center justify-center shrink-0 shadow-xs">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <span>{srv}</span>
                  </li>
                ))}
              </ul>

              <p className="text-sm text-[#4A5374] max-w-md leading-relaxed font-medium">
                TechnoAdviser delivers innovative IT solutions to help you grow and succeed in the digital world with
                expertise and results.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-1">
                <button
                  type="button"
                  data-magnetic
                  onClick={() => scrollToSection('ta-solutions')}
                  className="ta-cta-glow inline-flex items-center gap-2 px-6 py-3 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs sm:text-sm font-bold transition-all cursor-pointer group"
                >
                  <span>Learn More</span>
                  <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </button>
                <button
                  type="button"
                  data-magnetic
                  onClick={() => setQuoteModalOpen(true)}
                  className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-white/95 border border-[#EBE4DA] text-[#0F1B4D] text-xs sm:text-sm font-bold shadow-sm hover:border-[#F26A1B] transition-all cursor-pointer group"
                >
                  <span>Get Started</span>
                  <ArrowRight className="w-4 h-4 text-[#F26A1B] group-hover:translate-x-1 transition-transform" />
                </button>
              </div>

              <div className="flex flex-wrap items-center gap-5 pt-2 text-xs text-[#0F1B4D]">
                {[
                  { bold: '10+ Years', sub: 'Experience' },
                  { bold: '500+ Clients', sub: 'Happy' },
                  { bold: '200+ Projects', sub: 'Delivered' },
                ].map((t) => (
                  <div key={t.bold} className="flex items-center gap-2">
                    <span className="w-5 h-5 rounded-full bg-[#FFF0E6] text-[#F26A1B] flex items-center justify-center">
                      <Check className="w-3 h-3 stroke-[3]" />
                    </span>
                    <div className="leading-tight">
                      <strong className="font-extrabold">{t.bold}</strong>
                      <span className="block text-[10px] text-[#5B6280]">{t.sub}</span>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Right Hero Visual (Pure Container-Free 3D Orbital Hub with 8 Circular Tech Icons) */}
            <div className="lg:col-span-6 flex flex-col items-center justify-center py-6 gap-8">
              <div
                data-hero-visual
                className="relative w-[360px] h-[360px] sm:w-[520px] sm:h-[520px] flex items-center justify-center"
              >
                {/* Warm Pulsing Ambient Glow (pure radial-gradient, zero CSS blur filter box) */}
                <div
                  className="pointer-events-none absolute inset-0 rounded-full animate-pulse"
                  style={{
                    background:
                      'radial-gradient(circle at center, rgba(242,106,27,0.22) 0%, rgba(255,138,61,0.10) 42%, transparent 70%)',
                  }}
                />

                {/* Outer Thin Orbital Ring with 8 Circular Floating Service Icons */}
                <div className="absolute inset-2 rounded-full border border-[#F26A1B]/30 animate-[spin_34s_linear_infinite]">
                  {[
                    { icon: Globe, label: 'Corporate Web', pos: '-top-5 left-1/2 -translate-x-1/2', bg: 'from-[#3B82F6] to-[#1D4ED8]' },
                    { icon: Smartphone, label: 'Mobile Apps', pos: 'top-[12%] right-[7%]', bg: 'from-[#F26A1B] to-[#FF8A3D]' },
                    { icon: Layers, label: 'UI/UX Design', pos: 'top-1/2 -right-5 -translate-y-1/2', bg: 'from-[#22C55E] to-[#15803D]' },
                    { icon: ShoppingCart, label: 'eCommerce', pos: 'bottom-[12%] right-[7%]', bg: 'from-[#8B5CF6] to-[#6D28D9]' },
                    { icon: Code2, label: 'Custom Dev', pos: '-bottom-5 left-1/2 -translate-x-1/2', bg: 'from-[#0EA5E9] to-[#0284C7]' },
                    { icon: CloudUpload, label: 'Cloud & DevOps', pos: 'bottom-[12%] left-[7%]', bg: 'from-[#6366F1] to-[#4338CA]' },
                    { icon: Settings, label: 'ERP & CRM', pos: 'top-1/2 -left-5 -translate-y-1/2', bg: 'from-[#F43F5E] to-[#E11D48]' },
                    { icon: BarChart3, label: 'Digital Growth', pos: 'top-[12%] left-[7%]', bg: 'from-[#F59E0B] to-[#D97706]' },
                  ].map((node, i) => {
                    const NIcon = node.icon;
                    return (
                      <div
                        key={i}
                        title={node.label}
                        className={`absolute ${node.pos} w-11 h-11 sm:w-13 sm:h-13 rounded-full bg-white/95 shadow-[0_10px_24px_-6px_rgba(15,27,77,0.22)] flex items-center justify-center animate-[spin_34s_linear_infinite_reverse] hover:scale-110 transition-transform`}
                      >
                        <div
                          className={`w-8 h-8 sm:w-9 sm:h-9 rounded-full bg-gradient-to-br ${node.bg} text-white flex items-center justify-center`}
                        >
                          <NIcon className="w-4 h-4 sm:w-4.5 sm:h-4.5" />
                        </div>
                      </div>
                    );
                  })}
                </div>

                {/* Middle Counter-Rotating Dashed Orbital Ring with Glowing Particles */}
                <div className="pointer-events-none absolute inset-14 sm:inset-20 rounded-full border border-dashed border-[#F26A1B]/45 animate-[spin_22s_linear_infinite_reverse]">
                  <span className="absolute -top-1.5 left-1/2 -translate-x-1/2 w-3 h-3 rounded-full bg-[#F26A1B] shadow-[0_0_14px_#F26A1B]" />
                  <span className="absolute -bottom-1.5 left-1/2 -translate-x-1/2 w-2.5 h-2.5 rounded-full bg-[#0F1B4D]" />
                </div>

                {/* Inner Subtle Orbital Ring */}
                <div className="pointer-events-none absolute inset-24 sm:inset-28 rounded-full border border-[#0F1B4D]/10 animate-[spin_18s_linear_infinite]">
                  <span className="absolute top-1/2 -right-1 -translate-y-1/2 w-2 h-2 rounded-full bg-[#FF8A3D] shadow-[0_0_10px_#FF8A3D]" />
                </div>

                {/* Center Floating Circular Seal Logo (No Card Container) */}
                <div className="relative z-10 w-52 h-52 sm:w-64 sm:h-64 rounded-full flex items-center justify-center">
                  <img
                    src="/images/ta-seal-logo.png"
                    alt="TechnoAdviser Technologies Pvt. Ltd."
                    className="w-full h-full object-contain rounded-full"
                    style={{
                      filter: 'drop-shadow(0 18px 36px rgba(242, 106, 27, 0.28))',
                    }}
                  />
                </div>
              </div>

              {/* Mobile Vertical/Grid Showcase of the 4 Large Transparent 3D Visuals */}
              <div className="grid grid-cols-2 gap-6 w-full md:hidden pt-2">
                {HERO_COLLAGE_CARDS.map((c, idx) => (
                  <div key={c.title} className="flex flex-col items-center text-center">
                    <img
                      src={c.image}
                      alt={c.title}
                      loading="lazy"
                      className={`w-full max-w-[165px] h-auto object-contain drop-shadow-[0_14px_24px_rgba(15,27,77,0.16)] ${
                        idx % 2 === 0 ? 'ta-float-slow' : 'ta-float-alt'
                      }`}
                    />
                    <span className="mt-2 text-[9px] font-extrabold tracking-widest uppercase text-[#F26A1B]">
                      {c.caption}
                    </span>
                    <p className="text-xs font-extrabold text-[#0F1B4D]">{c.title}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Bottom Orange Color-Bar Wipe Overlay (EFFECT 5) */}
        <div data-section-wipe className="pointer-events-none absolute inset-0 bg-[#F26A1B] z-40 opacity-0" />
      </section>

      {/* =====================================================================
          SECTION 2: STATS + VELOCITY-REACTIVE SERVICE STRIP MARQUEE
          ===================================================================== */}
      <section id="ta-stats-band" className="py-12 bg-[#FFF4EC] relative overflow-hidden">
        <div className="w-[90%] mx-auto space-y-6">
          {/* Infinite Service Marquee (Speed reacts to scroll velocity) */}
          <div className="rounded-3xl bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(15,27,77,0.14)] py-3.5 ta-marquee-wrap ta-marquee-mask overflow-hidden">
            <div data-velocity-marquee className="ta-marquee-track-left items-center gap-10 px-6">
              {[...TECH_STACK, ...TECH_STACK, ...TECH_STACK].map((t, idx) => {
                const Icon = t.icon;
                return (
                  <div key={`${t.name}-${idx}`} className="flex items-center gap-2.5 shrink-0">
                    <span
                      className={`w-9 h-9 rounded-xl bg-gradient-to-br ${t.bg} border border-white shadow-sm flex items-center justify-center ${t.color}`}
                    >
                      <Icon className="w-4 h-4" />
                    </span>
                    <span className="text-xs sm:text-sm font-bold text-[#0F1B4D]">{t.name}</span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* 5-Column Edge Fly-In Stats */}
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
            {[
              { target: 10, suffix: '+', label: 'Happy Clients' },
              { target: 40, suffix: '+', label: 'World Wide Projects' },
              { target: 800, suffix: '+', label: 'Worked Hours' },
              { target: 99, suffix: '%', label: 'Client Satisfaction' },
              { target: 30, suffix: '+', label: 'Global Clients' },
            ].map((st) => (
              <div
                key={st.label}
                data-stat-card
                data-ta-tilt
                className="rounded-2xl bg-gradient-to-b from-white/95 to-[#FFF5EC]/90 border border-white shadow-[0_12px_30px_-14px_rgba(242,106,27,0.22)] px-4 py-4 text-center backdrop-blur-md"
              >
                <p
                  data-counter-target={st.target}
                  data-counter-suffix={st.suffix}
                  className="text-2xl sm:text-3xl font-display font-extrabold text-[#F26A1B] tabular-nums"
                >
                  0{st.suffix}
                </p>
                <p className="mt-1 text-[10px] sm:text-[11px] font-bold tracking-wider uppercase text-[#0F1B4D]">
                  {st.label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 3: PINNED INDUSTRY SOLUTIONS (EFFECT 3 Headline + EFFECT 2 Collage + EFFECT 5 Wipe)
          ===================================================================== */}
      <section
        id="ta-solutions"
        className="relative min-h-screen py-14 flex items-center overflow-hidden"
        style={{
          background:
            'radial-gradient(circle at 6% 32%, rgba(255, 160, 86, 0.45) 0%, rgba(255, 224, 196, 0.35) 25%, transparent 52%), radial-gradient(circle at 96% 45%, rgba(255, 186, 130, 0.35) 0%, transparent 45%), linear-gradient(180deg, #FFFBF7 0%, #FFF4EC 100%)',
        }}
      >
        <div
          data-ta-parallax="-30"
          className="hidden xl:block absolute left-4 top-[110px] w-[230px] z-10 pointer-events-none"
        >
          <img
            src="/images/ta-hero-web.webp"
            alt="Custom Engineering 3D Laptop"
            loading="lazy"
            className="w-full h-auto object-contain ta-float-slow drop-shadow-[0_22px_36px_rgba(15,27,77,0.16)]"
          />
        </div>

        <div className="hidden xl:block absolute right-4 top-[110px] w-[210px] h-[280px] z-10 pointer-events-none">
          <svg viewBox="0 0 220 340" className="absolute inset-0 w-full h-full" aria-hidden="true">
            <path
              data-solutions-arc
              d="M200,25 C175,140 105,225 15,285"
              fill="none"
              stroke="#F26A1B"
              strokeWidth="1.8"
              strokeOpacity="0.5"
            />
            <circle cx="200" cy="25" r="5" fill="#F26A1B" />
          </svg>
          <div className="absolute top-6 right-12 w-12 h-12 rounded-2xl bg-white/95 border border-white shadow-lg flex items-center justify-center text-[#F26A1B] ta-float-slow">
            <CloudUpload className="w-6 h-6" />
          </div>
          <div className="absolute top-32 right-20 w-12 h-12 rounded-2xl bg-white/95 border border-white shadow-lg flex items-center justify-center text-[#0F1B4D] ta-float-alt">
            <BarChart3 className="w-6 h-6" />
          </div>
          <div className="absolute bottom-8 left-4 w-11 h-11 rounded-2xl bg-white/95 border border-white shadow-lg flex items-center justify-center text-[#10B981] ta-float-slow">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="relative z-20 w-[92%] max-w-[1440px] mx-auto">
          {/* EFFECT 3: Headline with Script Accent + Inline Image Window */}
          <div className="text-center max-w-2xl mx-auto space-y-2">
            <span
              data-script-accent
              className="inline-block text-xl sm:text-2xl text-[#F26A1B]"
              style={{ fontFamily: "'Caveat Brush', cursive" }}
            >
              Our Solutions Catalogue
            </span>

            <h2 className="text-3xl sm:text-[42px] font-display font-extrabold leading-tight text-[#0F1B4D]">
              <span className="ta-split-line">
                <span data-headline-line className="inline-flex items-center justify-center gap-2.5 flex-wrap">
                  <span>Industry</span>
                  <span
                    data-inline-window
                    className="inline-block h-[0.95em] rounded-xl overflow-hidden border border-[#F26A1B]/40 shadow-md align-middle"
                  >
                    <img
                      src="/images/ta-solutions-laptop.jpg"
                      alt=""
                      className="w-full h-full object-cover"
                    />
                  </span>
                  <span>Solutions</span>
                </span>
              </span>
              <span className="ta-split-line">
                <span data-headline-line className="inline-block ta-shimmer-text">
                  We Serve
                </span>
              </span>
            </h2>

            <p
              data-anim="text-fill"
              data-fill-color="#0F1B4D"
              className="text-xs sm:text-sm max-w-xl mx-auto font-medium"
            >
              We are not limited by our expertise. We also offer customized and challenging solutions based on customer
              requirements.
            </p>
          </div>

          {/* EFFECT 2: Wide 92% 12-Card Edge Fly-In Grid */}
          <div className="mt-8 w-full grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {SOLUTIONS.map((sol, idx) => {
              const Icon = sol.icon;
              return (
                <div
                  key={sol.title}
                  data-anim="collage-card"
                  data-from={COLLAGE_EDGES[idx % COLLAGE_EDGES.length]}
                  data-ta-tilt
                  onClick={() => setSelectedSolution(sol)}
                  style={{ backgroundImage: sol.cardGlow }}
                  className="group relative rounded-3xl bg-white/95 backdrop-blur-md border border-white/90 hover:border-[#F26A1B]/40 shadow-[0_18px_40px_-14px_rgba(15,27,77,0.14)] hover:shadow-[0_26px_54px_-12px_rgba(242,106,27,0.28)] p-5 flex flex-col justify-between cursor-pointer min-h-[168px] overflow-hidden transition-all duration-300"
                >
                  {/* Top animated orange accent bar on hover */}
                  <span className="pointer-events-none absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-[#F26A1B] via-[#FF8A3D] to-[#FBBF24] scale-x-0 group-hover:scale-x-100 origin-left transition-transform duration-300" />
                  <div
                    data-ta-glare
                    className="pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-200"
                  />
                  <div className="relative z-10">
                    <div className="flex items-start justify-between gap-2">
                      <div
                        className={`w-10 h-10 rounded-xl border ${sol.iconBg} flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform duration-300 shrink-0`}
                      >
                        <Icon className="w-4.5 h-4.5" />
                      </div>

                      {/* Transparent 3D Realistic Sticker (no container, no background) */}
                      <div
                        className={`w-16 h-16 -mt-1 -mr-1 shrink-0 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-3 ${
                          idx % 2 === 0 ? 'ta-float-slow' : 'ta-float-alt'
                        }`}
                      >
                        {sol.sticker ? (
                          <img
                            src={sol.sticker}
                            alt={sol.title}
                            loading="lazy"
                            className="w-full h-full object-contain drop-shadow-[0_10px_16px_rgba(15,27,77,0.18)]"
                          />
                        ) : sol.stickerKind ? (
                          <SolutionSticker3D kind={sol.stickerKind} />
                        ) : null}
                      </div>
                    </div>

                    <h3 className="mt-2 text-[15px] font-display font-extrabold text-[#0F1B4D] group-hover:text-[#F26A1B] transition-colors leading-snug">
                      {sol.title}
                    </h3>
                    <p className="mt-1 text-xs text-[#5B6280] leading-relaxed pr-2">{sol.desc}</p>
                  </div>
                  <div className="relative z-10 flex items-center justify-between mt-3 pt-2 border-t border-[#0F1B4D]/[0.06]">
                    <span className="text-[11px] font-bold text-[#F26A1B] opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                      Explore Solution
                    </span>
                    <span className="w-8 h-8 rounded-full bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white flex items-center justify-center shadow-sm group-hover:rotate-45 group-hover:scale-110 transition-transform duration-300">
                      <ArrowRight className="w-4 h-4" />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>

          <div className="mt-7 flex items-center justify-center gap-4">
            <button
              type="button"
              data-magnetic
              onClick={() => setQuoteModalOpen(true)}
              className="ta-cta-glow inline-flex items-center gap-2 px-7 py-2.5 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs sm:text-sm font-bold transition-all cursor-pointer group"
            >
              <span>View All Services</span>
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Bottom Orange Wipe (EFFECT 5) */}
        <div data-section-wipe className="pointer-events-none absolute inset-0 bg-[#F26A1B] z-40 opacity-0" />
      </section>

      {/* =====================================================================
          SECTION 4: PINNED HORIZONTAL SCROLL PORTFOLIO (Center-Focus + Clip-Path)
          ===================================================================== */}
      <section
        id="ta-portfolio"
        className="relative min-h-screen py-14 flex items-center overflow-hidden bg-[#FFF9F4]"
      >
        <div className="relative z-20 w-[90%] mx-auto space-y-6">
          {/* Header */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span
                data-script-accent
                className="inline-block text-xl sm:text-2xl text-[#F26A1B]"
                style={{ fontFamily: "'Caveat Brush', cursive" }}
              >
                Our Portfolio
              </span>
              <h2 className="text-3xl sm:text-[42px] font-display font-extrabold leading-tight text-[#0F1B4D]">
                <span className="ta-split-line">
                  <span data-headline-line className="inline-block">
                    Explore Recent <span className="ta-shimmer-text">Work</span>
                  </span>
                </span>
              </h2>
              <p
                data-anim="text-fill"
                data-fill-color="#0F1B4D"
                className="text-xs sm:text-sm max-w-lg font-medium mt-1"
              >
                Select a few of our highlighted projects from different industries.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(['All', 'E-Commerce', 'Business', 'Gallery'] as const).map((tab) => {
                const active = portfolioFilter === tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPortfolioFilter(tab)}
                    className={`inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                      active
                        ? 'bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white shadow-md'
                        : 'bg-white border border-[#EBE4DA] text-[#0F1B4D] hover:border-[#F26A1B]'
                    }`}
                  >
                    {tab === 'All' && <LayoutGrid className="w-3.5 h-3.5" />}
                    <span>{tab}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Horizontal Scrubbed Track */}
          <div className="overflow-hidden py-4">
            <div data-portfolio-track className="flex gap-5 w-max">
              {filteredProjects.map((proj) => (
                <article
                  key={proj.id}
                  data-portfolio-card
                  data-cursor-view="View Project"
                  onClick={() => setSelectedProject(proj)}
                  className="w-[300px] sm:w-[340px] shrink-0 rounded-2xl bg-white border border-white shadow-[0_18px_40px_-14px_rgba(15,27,77,0.18)] overflow-hidden flex flex-col justify-between cursor-pointer group"
                >
                  <div>
                    <div
                      data-anim="img-reveal"
                      className={`relative h-40 bg-gradient-to-br ${proj.previewBg} overflow-hidden`}
                    >
                      {'previewImage' in proj && proj.previewImage ? (
                        <img
                          src={proj.previewImage}
                          alt={proj.title}
                          loading="lazy"
                          className="w-full h-full object-cover ta-portfolio-preview-img"
                        />
                      ) : proj.id === 'p4' ? (
                        <div className="w-full h-full bg-[#0D1117] p-4 flex flex-col justify-end ta-portfolio-preview-img">
                          <div className="grid grid-cols-3 gap-2">
                            <div className="h-16 rounded bg-gradient-to-tr from-[#1F2937] to-[#4B5563] border border-white/10" />
                            <div className="h-16 rounded bg-gradient-to-tr from-[#7C2D12] to-[#F26A1B]/70 border border-white/10" />
                            <div className="h-16 rounded bg-gradient-to-tr from-[#1F2937] to-[#374151] border border-white/10" />
                          </div>
                        </div>
                      ) : proj.id === 'p5' ? (
                        <div className="w-full h-full bg-gradient-to-r from-[#1F2937] via-[#78350F] to-[#F59E0B] p-4 flex items-center justify-between ta-portfolio-preview-img">
                          <span className="text-4xl font-display font-black text-[#FBBF24] tracking-tighter">HT</span>
                          <div className="w-24 h-20 rounded-lg bg-white/15 backdrop-blur-xs border border-white/20 p-2 space-y-1.5">
                            <div className="h-2 w-12 rounded bg-white/70" />
                            <div className="h-2 w-16 rounded bg-white/50" />
                            <div className="h-2 w-14 rounded bg-white/40" />
                          </div>
                        </div>
                      ) : (
                        <div className="w-full h-full bg-gradient-to-r from-[#1E3A8A] via-[#2563EB] to-[#60A5FA] p-4 flex flex-col justify-end ta-portfolio-preview-img">
                          <p className="text-xs font-display font-extrabold text-white leading-tight">
                            Empowering Progress.
                            <span className="block text-[#FDE047]">Building Futures.</span>
                          </p>
                        </div>
                      )}
                      <div className="absolute top-2.5 left-2.5 right-2.5 flex items-center justify-between">
                        <span className="px-2.5 py-0.5 rounded-full bg-white/95 text-[#0F1B4D] text-[10px] font-bold shadow-xs">
                          {proj.badge}
                        </span>
                        <span className="w-6 h-6 rounded-full bg-white/95 flex items-center justify-center text-xs shadow-xs">
                          {proj.flag}
                        </span>
                      </div>
                    </div>

                    <div className="p-4">
                      <h4 className="text-sm font-display font-extrabold text-[#0F1B4D] group-hover:text-[#F26A1B] transition-colors line-clamp-1">
                        {proj.title}
                      </h4>
                      <p className="mt-1 text-xs text-[#5B6280] leading-snug line-clamp-2">{proj.desc}</p>
                    </div>
                  </div>

                  <div className="px-4 pb-3.5 flex items-center justify-between gap-2">
                    <div className="flex flex-wrap gap-1">
                      {proj.tags.map((tg) => (
                        <span
                          key={tg}
                          className="px-2 py-0.5 rounded-md bg-[#F4F6FB] text-[#4A5374] text-[9px] font-semibold"
                        >
                          {tg}
                        </span>
                      ))}
                    </div>
                    <span className="w-6 h-6 rounded-full bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white flex items-center justify-center shrink-0 group-hover:rotate-45 transition-transform duration-300 shadow-xs">
                      <ArrowRight className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </div>

        {/* Bottom Orange Wipe (EFFECT 5) */}
        <div data-section-wipe className="pointer-events-none absolute inset-0 bg-[#F26A1B] z-40 opacity-0" />
      </section>

      {/* =====================================================================
          SECTION 5: OUR VALUABLE CUSTOMERS (Dual-Row Opposite Marquee)
          ===================================================================== */}
      <section id="ta-customers" className="py-14 bg-[#FFF4EC]">
        <div className="w-[90%] mx-auto">
          <div className="relative rounded-[44px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_42px_-14px_rgba(15,27,77,0.14)] px-6 sm:px-8 py-7">
            <div className="text-center -mt-11 mb-5">
              <span className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full bg-gradient-to-r from-[#FFF6ED] to-[#FFEAD6] border border-[#F26A1B]/30 text-xs font-extrabold text-[#0F1B4D] shadow-sm">
                <span className="w-2.5 h-2.5 rotate-45 rounded-[2px] bg-[#F26A1B]" />
                Our Valuable <span className="text-[#F26A1B]">CUSTOMERS</span>
              </span>
              <p
                data-anim="text-fill"
                data-fill-color="#0F1B4D"
                className="mt-2 text-xs font-medium"
              >
                Technoadviser has worked closely with 500+ customers and trusted brands.
              </p>
            </div>

            <div className="space-y-3 ta-marquee-wrap ta-marquee-mask overflow-hidden">
              <div data-velocity-marquee className="ta-marquee-track-left items-center gap-10 py-1">
                {[...CUSTOMERS, ...CUSTOMERS, ...CUSTOMERS].map((c, idx) => (
                  <div
                    key={`r1-${c.name}-${idx}`}
                    className="px-4 py-1 grayscale opacity-70 hover:grayscale-0 hover:opacity-100 hover:scale-105 transition-all cursor-default shrink-0"
                  >
                    <span className={`text-sm ${c.accent} ${c.style}`}>{c.name}</span>
                  </div>
                ))}
              </div>
              <div data-velocity-marquee className="ta-marquee-track-right items-center gap-10 py-1">
                {[...CUSTOMERS.slice().reverse(), ...CUSTOMERS.slice().reverse(), ...CUSTOMERS.slice().reverse()].map(
                  (c, idx) => (
                    <div
                      key={`r2-${c.name}-${idx}`}
                      className="px-4 py-1 grayscale opacity-65 hover:grayscale-0 hover:opacity-100 hover:scale-105 transition-all cursor-default shrink-0"
                    >
                      <span className={`text-sm ${c.accent} ${c.style}`}>{c.name}</span>
                    </div>
                  )
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 6: PINNED CTA BANNER -> PIXEL-MOSAIC GLITCH WIPE -> FOOTER
          ===================================================================== */}
      <section
        id="ta-cta-band"
        className="relative min-h-[75vh] py-16 flex items-center overflow-hidden bg-[#FFF4EC]"
      >
        <div className="w-[90%] mx-auto">
          <div className="relative rounded-[28px] overflow-hidden shadow-[0_24px_60px_-14px_rgba(15,27,77,0.45)] border border-white/25 min-h-[240px] flex items-center">
            <img
              data-cta-bg
              src="/images/ta-cta-banner.jpg"
              alt="Start Your IT Journey with TechnoAdviser"
              loading="lazy"
              className="absolute inset-0 w-full h-full object-cover object-center"
            />
            <div
              className="absolute inset-0"
              style={{
                background:
                  'linear-gradient(90deg, rgba(15,27,77,0.22) 0%, rgba(15,27,77,0.82) 28%, rgba(15,27,77,0.74) 58%, rgba(15,27,77,0.12) 100%)',
              }}
            />

            <div className="relative z-10 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 items-center px-6 sm:px-10 py-10 text-white">
              <div className="hidden lg:block lg:col-span-2" />

              <div className="lg:col-span-7 space-y-3">
                <span
                  data-glitch-slice
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 backdrop-blur-md border border-white/25 text-[11px] font-bold text-[#FBBF24]"
                >
                  <span className="w-1.5 h-1.5 rounded-full bg-[#F26A1B]" />
                  Start Your Journey
                </span>
                <h2 data-glitch-slice className="text-2xl sm:text-4xl font-display font-extrabold drop-shadow-sm">
                  <span className="ta-split-line">
                    <span data-headline-line className="inline-block">
                      Start Your <span className="ta-shimmer-text">IT Journey</span> with Us
                    </span>
                  </span>
                </h2>
                <p
                  data-anim="text-fill"
                  data-base-color="rgba(255,255,255,0.45)"
                  data-fill-color="#FFFFFF"
                  className="text-xs sm:text-sm font-medium"
                >
                  Share your requirement and get a free quote from our team.
                </p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <button
                    type="button"
                    data-magnetic
                    onClick={() => setQuoteModalOpen(true)}
                    className="ta-cta-glow inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold border border-white/30 transition-all cursor-pointer group"
                  >
                    <span>Get Free Quote</span>
                    <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                  </button>
                  <a
                    href="tel:+918490911781"
                    data-magnetic
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-black/45 backdrop-blur-md border border-white/25 text-white text-xs font-bold hover:bg-black/60 transition-colors"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#FF8A3D] ta-phone-ring" />
                    <span>+91 84 9091 1781</span>
                  </a>
                </div>
              </div>

              <div className="hidden lg:flex lg:col-span-3 items-end justify-end pt-10">
                <div
                  data-ta-tilt
                  className="rounded-xl bg-white/95 backdrop-blur-md px-3 py-1.5 shadow-lg border border-white"
                >
                  <TechnoAdviserLogo compact />
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* EFFECT 5 + EFFECT 6: Scrubbed Orange Wipe + Pixel-Mosaic Glitch + RGB Split */}
        <div
          data-glitch-wipe
          className="pointer-events-none absolute inset-0 bg-[#F26A1B] z-40 opacity-0 overflow-hidden"
        >
          <div
            data-glitch-rgb
            className="absolute inset-0 bg-gradient-to-r from-[#00FFFF]/30 via-transparent to-[#FF0055]/30 mix-blend-screen opacity-0"
          />
          <div className="absolute inset-0 grid grid-cols-8 grid-rows-6">
            {Array.from({ length: 48 }).map((_, idx) => (
              <div
                key={idx}
                data-glitch-block
                style={{ backgroundColor: MOSAIC_COLORS[idx % MOSAIC_COLORS.length] }}
                className="opacity-0"
              />
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          SECTION 7: PREMIUM AGENCY FOOTER + ROCKET BACK-TO-TOP
          ===================================================================== */}
      <footer
        data-ta-footer
        className="relative bg-gradient-to-b from-[#0F1B4D] to-[#081030] text-white pt-14 pb-8 overflow-hidden"
      >
        <div className="pointer-events-none absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#F26A1B] to-transparent" />
        <div className="w-[90%] mx-auto space-y-10">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8">
            <div className="lg:col-span-5 space-y-4">
              <div className="inline-block rounded-2xl bg-white px-4 py-2 shadow-md">
                <TechnoAdviserLogo />
              </div>
              <p className="text-xs sm:text-sm text-white/75 max-w-sm leading-relaxed">
                TechnoAdviser Technologies Pvt. Ltd. delivers innovative Web, Mobile, ERP, CRM, and Cloud solutions
                since 2018 — helping ambitious businesses innovate, build, and grow globally.
              </p>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF8A3D]">Quick Links</h4>
              <ul className="space-y-2 text-xs text-white/75">
                {[
                  { label: 'Home', id: 'ta-hero' },
                  { label: 'About Us', id: 'ta-stats-band' },
                  { label: 'Solutions', id: 'ta-solutions' },
                  { label: 'Portfolio', id: 'ta-portfolio' },
                  { label: 'Customers', id: 'ta-customers' },
                ].map((lnk) => (
                  <li key={lnk.label}>
                    <button
                      type="button"
                      onClick={() => scrollToSection(lnk.id)}
                      className="ta-nav-link hover:text-white cursor-pointer"
                    >
                      {lnk.label}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF8A3D]">Expertise</h4>
              <ul className="space-y-2 text-xs text-white/75">
                {HERO_SERVICES.slice(0, 5).map((s) => (
                  <li key={s}>
                    <button
                      type="button"
                      onClick={() => scrollToSection('ta-solutions')}
                      className="ta-nav-link hover:text-white cursor-pointer text-left"
                    >
                      {s}
                    </button>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-xs font-extrabold uppercase tracking-wider text-[#FF8A3D]">Get in Touch</h4>
              <div className="space-y-2.5 text-xs text-white/80">
                <a
                  href="mailto:info@technoadviser.com"
                  className="ta-nav-link flex items-center gap-2 hover:text-white group w-fit"
                >
                  <Mail className="w-4 h-4 text-[#FF8A3D] group-hover:rotate-12 transition-transform" />
                  <span>info@technoadviser.com</span>
                </a>
                <a
                  href="tel:+918490911781"
                  className="ta-nav-link flex items-center gap-2 hover:text-white group w-fit"
                >
                  <Phone className="w-4 h-4 text-[#FF8A3D] ta-phone-ring" />
                  <span>+91 84 9091 1781</span>
                </a>
                <button
                  type="button"
                  onClick={() => setQuoteModalOpen(true)}
                  className="mt-2 inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold shadow-lg hover:-translate-y-0.5 transition-all cursor-pointer"
                >
                  <span>Start a Project</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>

          <div className="pt-6 border-t border-white/10 flex flex-wrap items-center justify-between gap-3 text-[11px] text-white/60">
            <p>© {new Date().getFullYear()} TechnoAdviser Technologies Pvt. Ltd. All rights reserved.</p>
            <p>Innovate · Build · Grow · Ahmedabad, India</p>
          </div>
        </div>
      </footer>

      {/* Floating Back-to-Top Button with Rocket Micro-Animation */}
      <button
        type="button"
        data-ta-back-top
        onClick={handleBackToTop}
        aria-label="Back to top"
        className="fixed bottom-20 left-6 z-40 w-11 h-11 rounded-full bg-gradient-to-br from-[#F26A1B] to-[#FF8A3D] text-white shadow-[0_12px_28px_-6px_rgba(242,106,27,0.65)] flex items-center justify-center opacity-0 scale-75 pointer-events-none cursor-pointer group hover:-translate-y-1 transition-transform"
      >
        <Rocket className="w-5 h-5 group-hover:-translate-y-1 group-hover:translate-x-0.5 transition-transform" />
      </button>

      {/* Lazy-Loaded 3D Wall-Peek Guide & Floating Contact Hub */}
      <Suspense fallback={null}>
        <TechnoGuide />
      </Suspense>

      {/* Solution Detail Modal */}
      <Modal
        open={Boolean(selectedSolution)}
        onClose={() => setSelectedSolution(null)}
        title={selectedSolution?.title || ''}
        subtitle="TechnoAdviser Custom Solution"
      >
        {selectedSolution && (
          <div className="space-y-4">
            <p className="text-sm text-[#5B6280] leading-relaxed">{selectedSolution.desc}</p>
            <div className="p-3.5 rounded-2xl bg-[#FFF8F2] border border-[#F26A1B]/25 text-xs text-[#0F1B4D] space-y-1">
              <p className="font-bold">Included in this module:</p>
              <p>• Custom UI/UX tailored to your brand &amp; workflow</p>
              <p>• Cloud deployment, role-based access &amp; analytics dashboard</p>
              <p>• Dedicated support &amp; maintenance</p>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setSelectedSolution(null)}
                className="px-4 py-2 rounded-xl border border-[#EBE4DA] text-xs font-semibold cursor-pointer"
              >
                Close
              </button>
              <button
                type="button"
                onClick={() => {
                  const title = selectedSolution.title;
                  setSelectedSolution(null);
                  setQuoteForm((f) => ({ ...f, requirement: `Interested in ${title}` }));
                  setQuoteModalOpen(true);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold cursor-pointer"
              >
                Request Demo &amp; Quote
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Portfolio Project Modal */}
      <Modal
        open={Boolean(selectedProject)}
        onClose={() => setSelectedProject(null)}
        title={selectedProject?.title || ''}
        subtitle={`${selectedProject?.badge || ''} · ${selectedProject?.category || ''}`}
      >
        {selectedProject && (
          <div className="space-y-4">
            <div className={`rounded-2xl bg-gradient-to-br ${selectedProject.previewBg} p-6 text-white`}>
              <span className="text-xs font-bold uppercase tracking-wider opacity-80">
                {selectedProject.flag} Featured Case Study
              </span>
              <h4 className="text-xl font-display font-extrabold mt-1">{selectedProject.previewTitle}</h4>
            </div>
            <p className="text-sm text-[#5B6280] leading-relaxed">{selectedProject.desc}</p>
            <div className="flex flex-wrap gap-1.5">
              {selectedProject.tags.map((tg) => (
                <span key={tg} className="px-2.5 py-1 rounded-lg bg-[#F4F6FB] text-[#0F1B4D] text-xs font-semibold">
                  {tg}
                </span>
              ))}
            </div>
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setSelectedProject(null);
                  setQuoteModalOpen(true);
                }}
                className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold cursor-pointer"
              >
                Build Something Similar
              </button>
            </div>
          </div>
        )}
      </Modal>

      {/* Get Free Quote Modal */}
      <Modal
        open={quoteModalOpen}
        onClose={() => setQuoteModalOpen(false)}
        title="Get a Free Quote"
        subtitle="Tell us about your project and our team will respond within 24 hours."
      >
        <form onSubmit={handleQuoteSubmit} className="space-y-3.5">
          <div>
            <label className="block text-xs font-semibold text-[#0F1B4D] mb-1">Your Name *</label>
            <input
              required
              value={quoteForm.name}
              onChange={(e) => setQuoteForm({ ...quoteForm, name: e.target.value })}
              placeholder="e.g. Rajesh Patel"
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE4DA] text-xs outline-none focus:border-[#F26A1B]"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#0F1B4D] mb-1">Phone Number *</label>
              <input
                required
                value={quoteForm.phone}
                onChange={(e) => setQuoteForm({ ...quoteForm, phone: e.target.value })}
                placeholder="+91 98765 43210"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE4DA] text-xs outline-none focus:border-[#F26A1B]"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#0F1B4D] mb-1">Email</label>
              <input
                type="email"
                value={quoteForm.email}
                onChange={(e) => setQuoteForm({ ...quoteForm, email: e.target.value })}
                placeholder="you@company.com"
                className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE4DA] text-xs outline-none focus:border-[#F26A1B]"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs font-semibold text-[#0F1B4D] mb-1">Project Requirement</label>
            <textarea
              rows={3}
              value={quoteForm.requirement}
              onChange={(e) => setQuoteForm({ ...quoteForm, requirement: e.target.value })}
              placeholder="Website, Mobile App, ERP, CRM, or Custom Software..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-[#EBE4DA] text-xs outline-none focus:border-[#F26A1B]"
            />
          </div>
          <div className="flex justify-end gap-2 pt-1">
            <button
              type="button"
              onClick={() => setQuoteModalOpen(false)}
              className="px-4 py-2 rounded-xl border border-[#EBE4DA] text-xs font-semibold cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-5 py-2 rounded-xl bg-gradient-to-r from-[#F26A1B] to-[#FF8A3D] text-white text-xs font-bold cursor-pointer"
            >
              Submit Request
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
