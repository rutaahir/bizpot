import React, { useMemo, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Compass,
  Globe2,
  MapPin,
  Navigation,
  Search,
  Sparkles,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { BIZPOT_LOGO } from '../../data/media';

const NON_COMPANY_ROOT_PATHS = new Set([
  '/',
  '/categories',
  '/listings',
  '/offers',
  '/events',
  '/jobs',
  '/services',
  '/products',
  '/pricing',
  '/add-listing',
  '/bookmarks',
  '/recently-viewed',
  '/saved-alerts',
  '/contact',
  '/about',
  '/terms',
  '/privacy',
  '/cookie-policy',
  '/faq',
]);

export function LocationGate({ children }: { children: React.ReactNode }) {
  const { pathname } = useLocation();
  const {
    locationSelected,
    selectedCity,
    setSelectedCity,
    cities,
    listings,
    isBootstrapping,
    addToast,
  } = useApp();

  const normalizedPath = pathname.length > 1 && pathname.endsWith('/') ? pathname.slice(0, -1) : pathname;
  const isDirectCompanyUrl =
    normalizedPath.startsWith('/listings/') ||
    (!NON_COMPANY_ROOT_PATHS.has(normalizedPath) &&
      !normalizedPath.startsWith('/categories/') &&
      !normalizedPath.startsWith('/city/') &&
      !normalizedPath.startsWith('/events/') &&
      normalizedPath.split('/').filter(Boolean).length === 1);

  const [search, setSearch] = useState('');
  const [detecting, setDetecting] = useState(false);

  const cityCounts = useMemo(() => {
    const map: Record<string, number> = {};
    listings
      .filter((l) => l.status === 'approved')
      .forEach((l) => {
        const key = (l.city || '').toLowerCase();
        if (key) map[key] = (map[key] || 0) + 1;
      });
    return map;
  }, [listings]);

  const totalApproved = useMemo(
    () => listings.filter((l) => l.status === 'approved').length,
    [listings]
  );

  const filtered = useMemo(
    () =>
      cities.filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.state.toLowerCase().includes(search.toLowerCase())
      ),
    [cities, search]
  );

  const popular = useMemo(() => cities.filter((c) => c.popular), [cities]);

  const chooseCity = (cityName: string, detected = false) => {
    setSelectedCity(cityName);
    addToast(
      detected ? `Location detected: ${cityName}` : `Welcome to BizPot · ${cityName}`,
      cityName === 'All Cities'
        ? 'Showing businesses, offers, events & jobs across India.'
        : `Showing verified businesses, offers, events & jobs in ${cityName}.`,
      detected ? 'success' : 'info'
    );
  };

  const detectViaIpFallback = async () => {
    try {
      const res = await fetch('https://ipwho.is/');
      const data = await res.json();
      if (data?.success && data?.city) {
        const matched = cities.find(
          (c) =>
            c.name.toLowerCase() === String(data.city).toLowerCase() ||
            String(data.city).toLowerCase().includes(c.name.toLowerCase())
        );
        chooseCity(matched?.name || data.city, true);
        return;
      }
    } catch {
      // try secondary
    }
    try {
      const res2 = await fetch('https://ipapi.co/json/');
      const data2 = await res2.json();
      if (data2?.city) {
        const matched = cities.find(
          (c) =>
            c.name.toLowerCase() === String(data2.city).toLowerCase() ||
            String(data2.city).toLowerCase().includes(c.name.toLowerCase())
        );
        chooseCity(matched?.name || data2.city, true);
        return;
      }
    } catch {
      // ignore
    }
    addToast('Could not detect location automatically', 'Please choose your city below.', 'warning');
  };

  const handleDetect = () => {
    setDetecting(true);
    if (!navigator.geolocation) {
      void detectViaIpFallback().finally(() => setDetecting(false));
      return;
    }
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const res = await fetch(
            `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}`
          );
          const data = await res.json();
          const rawCity =
            data?.address?.city ||
            data?.address?.town ||
            data?.address?.village ||
            data?.address?.state_district ||
            '';
          if (rawCity) {
            const matched = cities.find(
              (c) =>
                c.name.toLowerCase() === rawCity.toLowerCase() ||
                rawCity.toLowerCase().includes(c.name.toLowerCase())
            );
            chooseCity(matched?.name || rawCity, true);
          } else {
            await detectViaIpFallback();
          }
        } catch {
          await detectViaIpFallback();
        } finally {
          setDetecting(false);
        }
      },
      async () => {
        await detectViaIpFallback();
        setDetecting(false);
      },
      { enableHighAccuracy: false, timeout: 6000 }
    );
  };

  if (locationSelected || isDirectCompanyUrl) {
    return <>{children}</>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key="bizpot-location-gate"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0, scale: 1.02 }}
        transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-[9990] flex flex-col items-center justify-center overflow-y-auto bg-[#FFFBF6] px-4 py-8"
      >
        {/* Subtle dot grid */}
        <div
          className="pointer-events-none fixed inset-0 opacity-[0.42]"
          style={{
            backgroundImage: 'radial-gradient(rgba(30,42,94,0.11) 1px, transparent 1px)',
            backgroundSize: '28px 28px',
          }}
        />

        {/* Ambient brand orbs */}
        <motion.div
          animate={{ x: [0, 28, -18, 0], y: [0, -24, 20, 0] }}
          transition={{ duration: 18, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none fixed -top-32 -left-24 h-[420px] w-[420px] rounded-full blur-[110px] opacity-35"
          style={{ background: 'radial-gradient(circle, #F2B33D 0%, rgba(242,179,61,0) 70%)' }}
        />
        <motion.div
          animate={{ x: [0, -32, 22, 0], y: [0, 26, -18, 0] }}
          transition={{ duration: 20, repeat: Infinity, ease: 'easeInOut' }}
          className="pointer-events-none fixed -bottom-36 -right-24 h-[460px] w-[460px] rounded-full blur-[120px] opacity-30"
          style={{ background: 'radial-gradient(circle, #E2682B 0%, rgba(226,104,43,0) 70%)' }}
        />

        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 w-full max-w-2xl rounded-[32px] bg-white/92 backdrop-blur-xl border border-white shadow-[0_28px_80px_-20px_rgba(30,42,94,0.22)] overflow-hidden my-auto"
        >
          {/* Top shimmering accent bar */}
          <div className="relative h-1.5 w-full bg-gradient-to-r from-[#1E2A5E] via-[#E2682B] to-[#F2B33D]" />

          <div className="p-6 sm:p-8 space-y-5">
            {/* Header */}
            <div className="flex flex-col items-center text-center">
              <img
                src={BIZPOT_LOGO}
                alt="BizPot"
                className="h-12 w-auto object-contain select-none"
                draggable={false}
              />
              <div className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] border border-[#F7D7BC] px-3 py-1 text-[11px] font-bold text-[#C85A17] uppercase tracking-wider">
                <Compass className="w-3.5 h-3.5" />
                <span>Personalized Local Discovery</span>
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E] tracking-tight">
                Where are you exploring today?
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#5B6280] max-w-md">
                Choose your city first to see verified businesses, offers, events, products, and jobs tailored to your location.
              </p>
            </div>

            {/* Search + Detect Current Location */}
            <div className="flex flex-col sm:flex-row gap-2.5">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-[#8E94AC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search your city or state…"
                  className="w-full h-11 pl-10 pr-4 rounded-2xl border-2 border-[#EBE4DA] bg-[#FFFBF6]/70 focus:bg-white focus:border-[#E2682B] text-sm text-[#1E2A5E] placeholder:text-[#9CA3AF] outline-none transition-all"
                />
              </div>
              <button
                type="button"
                onClick={handleDetect}
                disabled={detecting}
                className="inline-flex items-center justify-center gap-2 px-5 h-11 rounded-2xl bg-gradient-to-r from-[#E2682B] to-[#C85A17] hover:from-[#D85E22] hover:to-[#B84F11] text-white text-xs font-bold shadow-lg shadow-[#E2682B]/25 transition-all cursor-pointer disabled:opacity-70 shrink-0"
              >
                <Navigation className={`w-4 h-4 ${detecting ? 'animate-pulse' : ''}`} />
                <span>{detecting ? 'Detecting…' : 'Use Current Location'}</span>
              </button>
            </div>

            {/* All Cities Option */}
            <button
              type="button"
              onClick={() => chooseCity('All Cities')}
              className="w-full flex items-center justify-between p-4 rounded-2xl text-white transition-all cursor-pointer shadow-md hover:shadow-lg group"
              style={{ background: 'linear-gradient(135deg, #1E2A5E 0%, #2B3B7E 100%)' }}
            >
              <div className="flex items-center gap-3 text-left">
                <span className="w-10 h-10 rounded-xl bg-white/15 text-[#F2B33D] flex items-center justify-center shrink-0">
                  <Globe2 className="w-5 h-5" />
                </span>
                <div>
                  <p className="text-sm font-display font-bold">Explore All Cities Across India</p>
                  <p className="text-[11px] text-white/75">
                    Browse all {totalApproved} verified businesses, offers, events &amp; jobs
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 text-xs font-bold group-hover:bg-[#E2682B] transition-colors">
                <span>View All</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </span>
            </button>

            {/* Popular Cities */}
            {popular.length > 0 && !search && (
              <div>
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E94AC] mb-2 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-[#E2682B]" /> Popular Cities
                </p>
                <div className="flex flex-wrap gap-2">
                  {popular.map((c) => {
                    const isPrev = selectedCity === c.name;
                    return (
                      <button
                        key={c.id}
                        type="button"
                        onClick={() => chooseCity(c.name)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all cursor-pointer inline-flex items-center gap-1.5 ${
                          isPrev
                            ? 'bg-[#FFF3E6] border-[#E2682B] text-[#1E2A5E]'
                            : 'bg-white border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B] hover:bg-[#FFFBF6]'
                        }`}
                      >
                        <MapPin className="w-3 h-3 text-[#E2682B]" />
                        <span>{c.name}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            {/* Cities Grid */}
            <div>
              <p className="text-[11px] font-bold uppercase tracking-wider text-[#8E94AC] mb-2">
                {isBootstrapping ? 'Loading cities…' : `Select a city (${filtered.length})`}
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-56 overflow-y-auto pr-1">
                {filtered.map((c) => {
                  const count = cityCounts[c.name.toLowerCase()] ?? c.listingCount ?? 0;
                  return (
                    <button
                      key={c.id}
                      type="button"
                      onClick={() => chooseCity(c.name)}
                      className="flex items-center justify-between p-3.5 rounded-2xl border border-[#EBE4DA] bg-white hover:bg-[#FFF3E6]/60 hover:border-[#E2682B] text-left transition-all cursor-pointer group"
                    >
                      <div className="flex items-center gap-2.5 min-w-0">
                        <span className="w-8 h-8 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0 group-hover:bg-[#E2682B] group-hover:text-white transition-colors">
                          <MapPin className="w-4 h-4" />
                        </span>
                        <div className="min-w-0">
                          <p className="text-xs font-bold text-[#1E2A5E] truncate">{c.name}</p>
                          <p className="text-[11px] text-[#8E94AC] truncate">{c.state}</p>
                        </div>
                      </div>
                      <span className="text-xs font-mono font-bold text-[#E2682B] bg-[#FFF3E6] px-2.5 py-0.5 rounded-full shrink-0">
                        {count}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
