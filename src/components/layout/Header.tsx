import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  Briefcase,
  CalendarHeart,
  ChevronDown,
  Heart,
  History,
  Home,
  LayoutDashboard,
  LogOut,
  MapPin,
  Menu,
  Plus,
  Search,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Store,
  Tag,
  User,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BIZPOT_LOGO } from '../../data/media';
import { Avatar } from '../ui/Primitives';

const SEARCH_FOR_ITEMS = [
  { to: '/offers', title: 'Offers', subtitle: 'Deals and promotions near you', icon: Tag, tint: '#FFF0E6', color: '#E2682B' },
  { to: '/events', title: 'Events', subtitle: 'Local happenings & workshops', icon: CalendarHeart, tint: '#FDF4DC', color: '#C87A0B' },
  { to: '/jobs', title: 'Jobs', subtitle: 'Open local & remote positions', icon: Briefcase, tint: '#EEF0FB', color: '#1E2A5E' },
  { to: '/services', title: 'Services', subtitle: 'Trusted professional help', icon: Wrench, tint: '#ECF8F1', color: '#3E9B6B' },
  { to: '/products', title: 'Products', subtitle: 'Shop and discover local stores', icon: ShoppingBag, tint: '#FFF3E6', color: '#C8521A' },
];

function BizPotBrandMark() {
  return (
    <motion.div
      whileHover={{ scale: 1.03 }}
      transition={{ type: 'spring', stiffness: 400, damping: 24 }}
      className="flex items-center select-none group"
    >
      <img
        src={BIZPOT_LOGO}
        alt="BizPot — One Platform, Endless Possibilities"
        className="h-14 sm:h-16 xl:h-[66px] w-auto max-w-[165px] xl:max-w-[185px] object-contain drop-shadow-[0_2px_6px_rgba(23,45,104,0.08)]"
      />
    </motion.div>
  );
}

export function Header({ onOpenMobileMenu }: { onOpenMobileMenu: () => void }) {
  const {
    demoRole,
    setDemoRole,
    selectedCity,
    setCityModalOpen,
    setSearchOpen,
    setRecentlyViewedOpen,
    bookmarks,
    userProfile,
  } = useApp();
  const location = useLocation();
  const navigate = useNavigate();
  const [megaOpen, setMegaOpen] = useState(false);
  const [avatarOpen, setAvatarOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const megaRef = useRef<HTMLDivElement>(null);
  const avatarRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    setMegaOpen(false);
    setAvatarOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const onDocClick = (e: MouseEvent) => {
      if (megaRef.current && !megaRef.current.contains(e.target as Node)) setMegaOpen(false);
      if (avatarRef.current && !avatarRef.current.contains(e.target as Node)) setAvatarOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen(true);
      }
    };
    document.addEventListener('mousedown', onDocClick);
    window.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('mousedown', onDocClick);
      window.removeEventListener('keydown', onKey);
    };
  }, [setSearchOpen]);

  const roleMeta = {
    guest: { name: 'Guest', initials: 'G', dash: '/signin', dashLabel: 'Sign In' },
    user: {
      name: `${userProfile.firstName} ${userProfile.lastName}`,
      initials: `${userProfile.firstName[0]}${userProfile.lastName[0]}`,
      dash: '/user',
      dashLabel: 'User Dashboard',
    },
    vendor_free: { name: 'Rohan Mehta', initials: 'RM', dash: '/vendor', dashLabel: 'Vendor Dashboard' },
    vendor_gold: { name: 'Rohan Mehta', initials: 'RM', dash: '/vendor', dashLabel: 'Vendor Dashboard' },
    vendor_platinum: { name: 'Rohan Mehta', initials: 'RM', dash: '/vendor', dashLabel: 'Vendor Dashboard' },
    admin: { name: 'Super Admin', initials: 'SA', dash: '/admin', dashLabel: 'Admin Console' },
  }[demoRole];

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    if (q) {
      navigate(`/listings?q=${encodeURIComponent(q)}`);
    } else {
      setSearchOpen(true);
    }
  };

  const navItems = [
    { to: '/', label: 'Home', active: location.pathname === '/', icon: Home },
    { to: '/categories', label: 'Categories', active: location.pathname.startsWith('/categories'), hasChevron: true },
    { to: '/listings', label: 'Listings', active: location.pathname.startsWith('/listings') },
    { to: '/contact', label: 'Contact', active: location.pathname === '/contact' },
  ];

  return (
    <motion.header
      initial={{ y: -18, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className={`sticky top-0 z-50 w-full transition-all duration-300 ${
        scrolled
          ? 'bg-white/94 backdrop-blur-2xl shadow-[0_14px_38px_-12px_rgba(19,32,79,0.18)] border-b border-[#E7DFD3]'
          : 'bg-white/88 backdrop-blur-xl shadow-[0_6px_26px_-12px_rgba(19,32,79,0.1)] border-b border-[#EBE4DA]/85'
      }`}
    >
      {/* Top Animated Brand Accent Hairline */}
      <div className="h-[2.5px] w-full bg-gradient-to-r from-[#13204F] via-[#F58220] to-[#F2B33D]" />

      <div className="w-[95%] mx-auto h-16 md:h-[70px] flex items-center justify-between gap-2">
        {/* Left: Mobile Menu + Brand Logo */}
        <div className="flex items-center gap-2 shrink-0">
          <motion.button
            whileTap={{ scale: 0.92 }}
            type="button"
            onClick={onOpenMobileMenu}
            aria-label="Open navigation menu"
            className="lg:hidden w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-[#13204F] flex items-center justify-center cursor-pointer shadow-xs"
          >
            <Menu className="w-5 h-5" />
          </motion.button>
          <Link to="/" aria-label="BizPot Home" className="shrink-0">
            <BizPotBrandMark />
          </Link>
        </div>

        {/* Center: Primary Navigation (lg+) with Sliding Pill */}
        <nav className="hidden lg:flex items-center gap-0.5 xl:gap-1.5 text-[13px] xl:text-sm font-semibold text-[#1B2140] shrink-0" aria-label="Primary navigation">
          {navItems.slice(0, 3).map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.to}
                to={item.to}
                className={`relative inline-flex items-center gap-1.5 px-2.5 xl:px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors ${
                  item.active ? 'text-[#E25A1D]' : 'text-[#1B2140] hover:text-[#E25A1D]'
                }`}
              >
                {item.active && (
                  <motion.span
                    layoutId="bizpot-nav-pill"
                    transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                    className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FFEAD9] to-[#FFF2E7] border border-[#F58220]/25 -z-10 shadow-xs"
                  />
                )}
                {Icon && <Icon className="w-4 h-4 shrink-0" />}
                <span>{item.label}</span>
                {item.hasChevron && <ChevronDown className="w-3.5 h-3.5 opacity-65 shrink-0" />}
              </Link>
            );
          })}

          {/* Search For Mega-Dropdown */}
          <div className="relative" ref={megaRef}>
            <button
              type="button"
              onClick={() => setMegaOpen((o) => !o)}
              aria-expanded={megaOpen}
              className={`inline-flex items-center gap-1 px-2.5 xl:px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors cursor-pointer ${
                megaOpen ? 'bg-[#FFF3E6] text-[#E25A1D]' : 'hover:bg-[#FFFBF6] hover:text-[#E25A1D]'
              }`}
            >
              <Search className="w-3.5 h-3.5 opacity-80 shrink-0" />
              <span>Search For</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${megaOpen ? 'rotate-180 text-[#E2682B]' : ''}`} />
            </button>

            <AnimatePresence>
              {megaOpen && (
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.96 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 8, scale: 0.96 }}
                  transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                  className="absolute left-1/2 -translate-x-1/2 top-full mt-3 w-[420px] rounded-[24px] bg-white border border-[#EBE4DA] shadow-2xl p-3 grid grid-cols-1 gap-1.5 z-50"
                >
                  <div className="px-3 pt-1.5 pb-1 flex items-center justify-between">
                    <span className="text-xs font-semibold text-[#5B6280]">Explore across {selectedCity}</span>
                    <Sparkles className="w-3.5 h-3.5 text-[#F2B33D]" />
                  </div>
                  {SEARCH_FOR_ITEMS.map((item) => {
                    const Icon = item.icon;
                    return (
                      <Link
                        key={item.to}
                        to={item.to}
                        className="flex items-center gap-3.5 p-2.5 rounded-2xl hover:bg-[#FFFBF6] border border-transparent hover:border-[#EBE4DA] transition-all group"
                      >
                        <span
                          style={{ backgroundColor: item.tint, color: item.color }}
                          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition-transform group-hover:scale-110"
                        >
                          <Icon className="w-5 h-5" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-sm font-display font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors">
                            {item.title}
                          </p>
                          <p className="text-xs text-[#5B6280]">{item.subtitle}</p>
                        </div>
                      </Link>
                    );
                  })}
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <Link
            to="/contact"
            className={`relative px-2.5 xl:px-3.5 py-2 rounded-xl whitespace-nowrap transition-colors ${
              navItems[3].active ? 'text-[#E25A1D]' : 'text-[#1B2140] hover:text-[#E25A1D]'
            }`}
          >
            {navItems[3].active && (
              <motion.span
                layoutId="bizpot-nav-pill"
                transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-[#FFEAD9] to-[#FFF2E7] border border-[#F58220]/25 -z-10 shadow-xs"
              />
            )}
            <span>Contact</span>
          </Link>
        </nav>

        {/* Right: City Pill + Adaptive Search + Utility Circles + Add Listing CTA */}
        <div className="flex items-center gap-1.5 xl:gap-2 shrink-0">
          {/* City Selector */}
          <motion.button
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.96 }}
            type="button"
            onClick={() => setCityModalOpen(true)}
            aria-label={`Selected city: ${selectedCity}. Click to change city`}
            className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1.5 min-h-[36px] rounded-full bg-[#FFF7F0] hover:bg-[#FFEAD9] border border-[#F3DEC8] text-xs font-semibold text-[#13204F] transition-colors cursor-pointer"
          >
            <MapPin className="w-3.5 h-3.5 text-[#F06B22] shrink-0" />
            <span className="max-w-[68px] xl:max-w-[88px] truncate">{selectedCity}</span>
            <ChevronDown className="w-3 h-3 text-[#5B6280] shrink-0" />
          </motion.button>

          {/* Inline Pill Search (xl+) */}
          <form
            onSubmit={handleHeaderSearch}
            className="hidden xl:flex items-center bg-[#F6F7FB] border border-[#E6E8F0] focus-within:border-[#F06B22]/60 focus-within:bg-white focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-3 pr-1 py-1 w-44 2xl:w-56 transition-all duration-200"
          >
            <Search className="w-3.5 h-3.5 text-[#8E94AC] shrink-0" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products and listings"
              className="w-full bg-transparent px-2 text-xs 2xl:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
            />
            <motion.button
              whileHover={{ scale: 1.06 }}
              whileTap={{ scale: 0.92 }}
              type="submit"
              aria-label="Search"
              className="w-7 h-7 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm cursor-pointer"
            >
              <Search className="w-3.5 h-3.5" />
            </motion.button>
          </form>

          {/* Compact Search Trigger (< xl) */}
          <motion.button
            whileHover={{ y: -2 }}
            whileTap={{ scale: 0.94 }}
            type="button"
            onClick={() => setSearchOpen(true)}
            aria-label="Open global search"
            className="xl:hidden w-9 h-9 rounded-full bg-[#F6F7FB] hover:bg-[#FFF3E6] border border-[#E6E8F0] text-[#13204F] hover:text-[#E2682B] flex items-center justify-center cursor-pointer transition-colors"
          >
            <Search className="w-4 h-4" />
          </motion.button>

          {/* User / Account Menu */}
          {demoRole === 'guest' ? (
            <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.94 }}>
              <Link
                to="/signin"
                aria-label="Sign in"
                title="Sign in"
                className="w-9 h-9 rounded-full bg-[#F6F7FB] hover:bg-[#FFF3E6] border border-[#E6E8F0] hover:border-[#F58220]/40 hover:shadow-[0_0_0_4px_rgba(245,130,32,0.1)] text-[#13204F] hover:text-[#E2682B] flex items-center justify-center transition-all"
              >
                <User className="w-4 h-4" />
              </Link>
            </motion.div>
          ) : (
            <div className="relative" ref={avatarRef}>
              <motion.button
                whileHover={{ y: -1 }}
                whileTap={{ scale: 0.96 }}
                type="button"
                onClick={() => setAvatarOpen((o) => !o)}
                aria-label="Account menu"
                aria-expanded={avatarOpen}
                className="flex items-center gap-1 p-0.5 pr-2 rounded-full bg-[#F6F7FB] border border-[#E6E8F0] hover:border-[#E2682B]/40 cursor-pointer"
              >
                <Avatar initials={roleMeta.initials} size="sm" color={demoRole === 'admin' ? '#1E2A5E' : '#E2682B'} />
                <ChevronDown className="w-3.5 h-3.5 text-[#5B6280]" />
              </motion.button>

              <AnimatePresence>
                {avatarOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.18, ease: [0.16, 1, 0.3, 1] }}
                    className="absolute right-0 top-full mt-2 w-60 rounded-2xl bg-white border border-[#EBE4DA] shadow-xl p-2 z-50"
                  >
                    <div className="px-3 py-2.5 border-b border-[#EBE4DA] mb-1">
                      <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{roleMeta.name}</p>
                      <p className="text-xs text-[#5B6280] mt-0.5 capitalize">
                        {demoRole.replace('_', ' ')} view
                      </p>
                    </div>
                    <Link
                      to={roleMeta.dash}
                      className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-sm font-medium text-[#1B2140] hover:bg-[#FFF3E6] hover:text-[#E2682B]"
                    >
                      <LayoutDashboard className="w-4 h-4" />
                      <span>{roleMeta.dashLabel}</span>
                    </Link>
                    <Link
                      to="/user"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#5B6280] hover:bg-[#FFFBF6] hover:text-[#1E2A5E]"
                    >
                      <User className="w-4 h-4" />
                      <span>User Portal</span>
                    </Link>
                    <Link
                      to="/vendor"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#5B6280] hover:bg-[#FFFBF6] hover:text-[#1E2A5E]"
                    >
                      <Store className="w-4 h-4" />
                      <span>Vendor Portal</span>
                    </Link>
                    <Link
                      to="/admin"
                      className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm text-[#5B6280] hover:bg-[#FFFBF6] hover:text-[#1E2A5E]"
                    >
                      <ShieldCheck className="w-4 h-4" />
                      <span>Super Admin</span>
                    </Link>
                    <button
                      type="button"
                      onClick={() => {
                        setDemoRole('guest');
                        setAvatarOpen(false);
                      }}
                      className="w-full mt-1 pt-2 border-t border-[#EBE4DA] flex items-center gap-2.5 px-3 py-2 rounded-xl text-sm font-medium text-[#C9423B] hover:bg-[#FDECEC] cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" />
                      <span>Sign out</span>
                    </button>
                  </motion.div>
                )}
              </AnimatePresence>
            </div>
          )}

          {demoRole !== 'guest' && (
            <>
              {/* Heart / Bookmarks */}
              <motion.div whileHover={{ y: -2 }} whileTap={{ scale: 0.94 }} className="hidden sm:block">
                <Link
                  to="/bookmarks"
                  aria-label={`Bookmarks (${bookmarks.length})`}
                  title="Bookmarks"
                  className="relative w-9 h-9 rounded-full bg-[#F6F7FB] hover:bg-[#FFF3E6] border border-[#E6E8F0] hover:border-[#F58220]/40 hover:shadow-[0_0_0_4px_rgba(245,130,32,0.1)] text-[#13204F] hover:text-[#E2682B] flex items-center justify-center transition-all"
                >
                  <Heart className="w-4 h-4" />
                  {bookmarks.length > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E2682B] text-white text-[10px] font-bold flex items-center justify-center tabular-nums">
                      {bookmarks.length}
                    </span>
                  )}
                </Link>
              </motion.div>

              {/* Cart / Recently Viewed */}
              <motion.button
                whileHover={{ y: -2 }}
                whileTap={{ scale: 0.94 }}
                type="button"
                onClick={() => setRecentlyViewedOpen(true)}
                aria-label="Recently viewed & saved activity"
                title="Recently Viewed"
                className="relative hidden sm:inline-flex w-9 h-9 rounded-full bg-[#F6F7FB] hover:bg-[#FFF3E6] border border-[#E6E8F0] hover:border-[#F58220]/40 hover:shadow-[0_0_0_4px_rgba(245,130,32,0.1)] text-[#13204F] hover:text-[#E2682B] items-center justify-center transition-all cursor-pointer"
              >
                <History className="w-4 h-4" />
                <span className="absolute -top-1 -right-1 min-w-[17px] h-[17px] px-1 rounded-full bg-[#E63946] text-white text-[10px] font-bold flex items-center justify-center tabular-nums shadow-xs">
                  {bookmarks.length > 0 ? bookmarks.length : 2}
                </span>
              </motion.button>
            </>
          )}

          {/* + Add Listing Orange Pill (shown only for guests) */}
          {demoRole === 'guest' && (
            <motion.button
              whileHover={{ scale: 1.03, y: -1 }}
              whileTap={{ scale: 0.96 }}
              type="button"
              onClick={() => navigate('/register?type=vendor')}
              className="bp-btn-sheen hidden sm:inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs font-semibold px-3.5 py-2 shadow-[0_8px_20px_-6px_rgba(226,90,29,0.55)] cursor-pointer whitespace-nowrap shrink-0"
            >
              <Plus className="w-3.5 h-3.5" />
              <span>Add Listing</span>
            </motion.button>
          )}
        </div>
      </div>
    </motion.header>
  );
}
