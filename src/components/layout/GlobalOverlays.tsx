import React, { useMemo, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  ArrowRight,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  Compass,
  Cookie,
  GitCompareArrows,
  LayoutDashboard,
  MapPin,
  Navigation,
  Search,
  ShieldCheck,
  SlidersHorizontal,
  Star,
  Store,
  Trash2,
  User,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import type { DemoRole } from '../../data/types';
import { getCompanyPath } from '../../utils/bizpotRules';
import { Button, Badge } from '../ui/Primitives';
import { ConfettiOverlay, Drawer, EmptyState, LottieSticker, Modal, SafeImage, ToastContainer } from '../ui/Overlays';

// ---------- Command Palette Global Search ----------
function GlobalSearchModal() {
  const { searchOpen, setSearchOpen, listings, categories, jobs, events, recentSearches, addRecentSearch } = useApp();
  const [query, setQuery] = useState('');
  const navigate = useNavigate();

  const matches = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return { listings: listings.slice(0, 4), jobs: jobs.slice(0, 2), events: events.slice(0, 2) };
    return {
      listings: listings
        .filter((l) => `${l.name} ${l.tagline} ${l.city} ${l.area}`.toLowerCase().includes(q))
        .slice(0, 5),
      jobs: jobs.filter((j) => `${j.title} ${j.companyName} ${j.location}`.toLowerCase().includes(q)).slice(0, 3),
      events: events.filter((e) => `${e.title} ${e.city} ${e.category}`.toLowerCase().includes(q)).slice(0, 3),
    };
  }, [events, jobs, listings, query]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) addRecentSearch(query);
    setSearchOpen(false);
    navigate(`/listings?q=${encodeURIComponent(query.trim())}`);
  };

  return (
    <Modal open={searchOpen} onClose={() => setSearchOpen(false)} title="Search BizPot" subtitle="Find local businesses, services, jobs, events, and products" maxWidth="max-w-2xl">
      <form onSubmit={handleSearchSubmit} className="relative">
        <Search className="w-5 h-5 text-[#E2682B] absolute left-4 top-1/2 -translate-y-1/2" />
        <input
          autoFocus
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Search restaurants, salons, React jobs, Ahmedabad..."
          aria-label="Global search query"
          className="w-full min-h-[52px] pl-12 pr-28 rounded-2xl bg-white border-2 border-[#E2682B]/40 focus:border-[#E2682B] text-sm text-[#1B2140] outline-none"
        />
        <Button type="submit" size="sm" className="absolute right-2 top-1/2 -translate-y-1/2">
          Search
        </Button>
      </form>

      {/* Recent Searches */}
      {!query && recentSearches.length > 0 && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-[#5B6280] mb-2">Recent searches</p>
          <div className="flex flex-wrap gap-2">
            {recentSearches.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setQuery(item)}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white border border-[#EBE4DA] text-xs font-medium text-[#1E2A5E] hover:border-[#E2682B]/40 cursor-pointer"
              >
                <Clock className="w-3 h-3 text-[#8E94AC]" />
                {item}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Quick Category Shortcuts */}
      {!query && (
        <div className="mt-4">
          <p className="text-xs font-semibold text-[#5B6280] mb-2">Popular categories</p>
          <div className="flex flex-wrap gap-2">
            {categories.slice(0, 6).map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSearchOpen(false);
                  navigate(`/categories/${c.slug}`);
                }}
                className="px-3 py-1.5 rounded-xl bg-[#FFF3E6] text-xs font-semibold text-[#1E2A5E] hover:bg-[#E2682B] hover:text-white transition-colors cursor-pointer"
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Live Results */}
      <div className="mt-5 space-y-4">
        <div>
          <p className="text-xs font-semibold text-[#5B6280] mb-2">Businesses ({matches.listings.length})</p>
          <div className="space-y-1.5">
            {matches.listings.map((l) => (
              <button
                key={l.id}
                type="button"
                onClick={() => {
                  addRecentSearch(l.name);
                  setSearchOpen(false);
                  navigate(getCompanyPath(l));
                }}
                className="w-full flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 text-left cursor-pointer transition-colors"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <SafeImage src={l.coverImage} alt={l.name} className="w-11 h-11 rounded-xl object-cover shrink-0" />
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{l.name}</p>
                    <p className="text-xs text-[#5B6280] truncate">{l.area}, {l.city} · ★ {l.rating}</p>
                  </div>
                </div>
                <ArrowRight className="w-4 h-4 text-[#8E94AC] shrink-0" />
              </button>
            ))}
            {matches.listings.length === 0 && (
              <p className="text-xs text-[#5B6280] py-2">No matching businesses found. Try another keyword.</p>
            )}
          </div>
        </div>

        {(matches.jobs.length > 0 || matches.events.length > 0) && (
          <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[#EBE4DA]">
            <div>
              <p className="text-xs font-semibold text-[#5B6280] mb-1.5">Jobs</p>
              {matches.jobs.map((j) => (
                <button
                  key={j.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('/jobs');
                  }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#FFF3E6] text-xs cursor-pointer"
                >
                  <p className="font-semibold text-[#1E2A5E] truncate">{j.title}</p>
                  <p className="text-[#5B6280]">{j.companyName} · {j.location}</p>
                </button>
              ))}
            </div>
            <div>
              <p className="text-xs font-semibold text-[#5B6280] mb-1.5">Events</p>
              {matches.events.map((ev) => (
                <button
                  key={ev.id}
                  type="button"
                  onClick={() => {
                    setSearchOpen(false);
                    navigate('/events');
                  }}
                  className="w-full text-left p-2 rounded-xl hover:bg-[#FFF3E6] text-xs cursor-pointer"
                >
                  <p className="font-semibold text-[#1E2A5E] truncate">{ev.title}</p>
                  <p className="text-[#5B6280]">{ev.city} · {ev.date}</p>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </Modal>
  );
}

// ---------- City Selector Modal ----------
function CitySelectorModal() {
  const { cityModalOpen, setCityModalOpen, cities, listings, selectedCity, setSelectedCity, addToast } = useApp();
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

  const filtered = cities.filter(
    (c) =>
      c.name.toLowerCase().includes(search.toLowerCase()) ||
      c.state.toLowerCase().includes(search.toLowerCase())
  );
  const popular = cities.filter((c) => c.popular);

  const applyDetectedCity = (rawCity: string) => {
    const clean = (rawCity || '').trim();
    const matched = cities.find(
      (c) =>
        c.name.toLowerCase() === clean.toLowerCase() ||
        clean.toLowerCase().includes(c.name.toLowerCase()) ||
        c.name.toLowerCase().includes(clean.toLowerCase())
    );
    const finalCity = matched?.name || clean || 'Ahmedabad';
    setSelectedCity(finalCity);
    setCityModalOpen(false);
    addToast(`Location detected: ${finalCity}`, `Showing businesses, offers, events & jobs in ${finalCity}.`, 'success');
  };

  const detectViaIpFallback = async () => {
    try {
      const res = await fetch('https://ipwho.is/');
      const data = await res.json();
      if (data?.success && data?.city) {
        applyDetectedCity(data.city);
        return;
      }
    } catch {
      // try secondary IP provider
    }
    try {
      const res2 = await fetch('https://ipapi.co/json/');
      const data2 = await res2.json();
      if (data2?.city) {
        applyDetectedCity(data2.city);
        return;
      }
    } catch {
      // ignore
    }
    addToast('Could not detect location automatically', 'Please select your city from the list below.', 'warning');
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
            applyDetectedCity(rawCity);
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

  return (
    <Modal
      open={cityModalOpen}
      onClose={() => setCityModalOpen(false)}
      title="Choose your location preference"
      subtitle="Filter all businesses, offers, events, jobs & products by your city or view All Cities"
      maxWidth="max-w-xl"
    >
      <div className="flex flex-col sm:flex-row gap-2.5 mb-4">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#8E94AC] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search city or state..."
            aria-label="Search city"
            className="w-full min-h-[44px] pl-10 pr-4 rounded-2xl bg-white border border-[#EBE4DA] text-sm outline-none focus:border-[#E2682B]"
          />
        </div>
        <Button variant="primary" loading={detecting} onClick={handleDetect} className="shrink-0">
          <Navigation className="w-4 h-4" />
          <span>Use Current Location</span>
        </Button>
      </div>

      {/* All Cities Option */}
      <button
        type="button"
        onClick={() => {
          setSelectedCity('All Cities');
          setCityModalOpen(false);
          addToast('Showing All Cities', 'Displaying listings, offers, events & jobs across India.', 'info');
        }}
        className={`w-full mb-4 flex items-center justify-between p-3.5 rounded-2xl border text-left transition-all cursor-pointer ${
          selectedCity === 'All Cities'
            ? 'bg-[#1E2A5E] text-white border-[#1E2A5E] shadow-md'
            : 'bg-[#FFF3E6]/70 border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B]'
        }`}
      >
        <div className="flex items-center gap-3">
          <span
            className={`w-9 h-9 rounded-xl flex items-center justify-center ${
              selectedCity === 'All Cities' ? 'bg-white/15 text-[#F2B33D]' : 'bg-white text-[#E2682B]'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </span>
          <div>
            <p className="text-sm font-display font-bold">All Cities</p>
            <p className={`text-[11px] ${selectedCity === 'All Cities' ? 'text-white/80' : 'text-[#5B6280]'}`}>
              Show data from every city across BizPot
            </p>
          </div>
        </div>
        <span
          className={`px-2.5 py-1 rounded-full text-xs font-bold tabular-nums ${
            selectedCity === 'All Cities' ? 'bg-white/20 text-white' : 'bg-white text-[#E2682B]'
          }`}
        >
          {listings.filter((l) => l.status === 'approved').length}
        </span>
      </button>

      {popular.length > 0 && (
        <div className="mb-4">
          <p className="text-xs font-semibold text-[#5B6280] mb-2">Popular cities</p>
          <div className="flex flex-wrap gap-2">
            {popular.map((c) => (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCity(c.name);
                  setCityModalOpen(false);
                  addToast(`Location set to ${c.name}`, `Showing only ${c.name} data.`, 'info');
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                  selectedCity === c.name
                    ? 'bg-[#1E2A5E] text-white'
                    : 'bg-white border border-[#EBE4DA] text-[#1E2A5E] hover:border-[#E2682B]'
                }`}
              >
                {c.name}
              </button>
            ))}
          </div>
        </div>
      )}

      <div>
        <p className="text-xs font-semibold text-[#5B6280] mb-2">Select a city ({filtered.length})</p>
        <div className="grid sm:grid-cols-2 gap-2 max-h-56 overflow-y-auto pr-1">
          {filtered.map((c) => {
            const count = cityCounts[c.name.toLowerCase()] ?? c.listingCount;
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => {
                  setSelectedCity(c.name);
                  setCityModalOpen(false);
                  addToast(`Location set to ${c.name}`, `Showing only ${c.name} data.`, 'info');
                }}
                className={`flex items-center justify-between p-3 rounded-2xl border text-left cursor-pointer transition-colors ${
                  selectedCity === c.name
                    ? 'bg-[#FFF3E6] border-[#E2682B]'
                    : 'bg-white border-[#EBE4DA] hover:bg-[#FFFBF6]'
                }`}
              >
                <div>
                  <p className="text-sm font-display font-bold text-[#1E2A5E]">{c.name}</p>
                  <p className="text-xs text-[#5B6280]">{c.state}</p>
                </div>
                <span className="text-xs font-semibold text-[#E2682B] tabular-nums">{count}</span>
              </button>
            );
          })}
        </div>
      </div>
    </Modal>
  );
}

// ---------- Recently Viewed Drawer ----------
function RecentlyViewedDrawer() {
  const { recentlyViewedOpen, setRecentlyViewedOpen, recentlyViewed, listings } = useApp();
  const items = recentlyViewed.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return (
    <Drawer
      open={recentlyViewedOpen}
      onClose={() => setRecentlyViewedOpen(false)}
      title="Recently Viewed"
      subtitle="Pick up right where you left off"
    >
      {items.length === 0 ? (
        <EmptyState
          title="No history yet"
          description="Listings you inspect will appear here for quick access."
        />
      ) : (
        <div className="space-y-3">
          {items.map((l) =>
            l ? (
              <Link
                key={l.id}
                to={getCompanyPath(l)}
                onClick={() => setRecentlyViewedOpen(false)}
                className="flex items-center gap-3.5 p-3 rounded-2xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 transition-colors"
              >
                <SafeImage src={l.coverImage} alt={l.name} className="w-16 h-16 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{l.name}</p>
                  <p className="text-xs text-[#5B6280] truncate">{l.area}, {l.city}</p>
                  <p className="text-xs font-semibold text-[#1B2140] mt-1 inline-flex items-center gap-1 tabular-nums">
                    <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
                    {l.rating.toFixed(1)} ({l.reviewCount})
                  </p>
                </div>
              </Link>
            ) : null
          )}
          <div className="pt-2">
            <Link
              to="/recently-viewed"
              onClick={() => setRecentlyViewedOpen(false)}
              className="text-xs font-semibold text-[#E2682B] hover:underline"
            >
              Open full history page &rarr;
            </Link>
          </div>
        </div>
      )}
    </Drawer>
  );
}

// ---------- Compare Listings Drawer ----------
function CompareDrawer() {
  const { compareDrawerOpen, setCompareDrawerOpen, compareIds, listings, toggleCompare, clearCompare } = useApp();
  const items = compareIds.map((id) => listings.find((l) => l.id === id)).filter(Boolean);

  return (
    <>
      {compareIds.length > 0 && !compareDrawerOpen && (
        <div className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-[70]">
          <button
            type="button"
            onClick={() => setCompareDrawerOpen(true)}
            className="inline-flex items-center gap-2.5 px-5 py-3 rounded-2xl bg-[#1E2A5E] text-white text-xs font-semibold shadow-2xl hover:bg-[#2E3D7A] transition-all cursor-pointer"
          >
            <GitCompareArrows className="w-4 h-4 text-[#F2B33D]" />
            <span>Compare {compareIds.length} Listing{compareIds.length > 1 ? 's' : ''}</span>
          </button>
        </div>
      )}

      <Drawer
        open={compareDrawerOpen}
        onClose={() => setCompareDrawerOpen(false)}
        title="Compare Listings Side-by-Side"
        subtitle="Compare up to 3 neighborhood businesses"
        side="bottom"
      >
        {items.length === 0 ? (
          <EmptyState
            title="Select listings to compare"
            description="Tap the compare icon on any listing card to evaluate rating, pricing, amenities, and distance side by side."
          />
        ) : (
          <div className="w-[95%] mx-auto">
            <div className="flex justify-end mb-4">
              <Button variant="ghost" size="sm" onClick={clearCompare}>
                <Trash2 className="w-3.5 h-3.5" />
                Clear all
              </Button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {items.map((item) =>
                item ? (
                  <div key={item.id} className="bp-card rounded-2xl p-4 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <Link
                        to={getCompanyPath(item)}
                        onClick={() => setCompareDrawerOpen(false)}
                        className="font-display font-bold text-[#1E2A5E] hover:text-[#E2682B]"
                      >
                        {item.name}
                      </Link>
                      <button
                        type="button"
                        onClick={() => toggleCompare(item.id)}
                        aria-label={`Remove ${item.name} from compare`}
                        className="text-[#8E94AC] hover:text-[#C9423B] cursor-pointer"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    </div>
                    <SafeImage src={item.coverImage} alt={item.name} className="w-full h-32 rounded-xl object-cover" />
                    <dl className="space-y-2 text-xs">
                      <div className="flex justify-between py-1 border-b border-[#EBE4DA]">
                        <dt className="text-[#5B6280]">Rating</dt>
                        <dd className="font-bold text-[#1B2140] tabular-nums">★ {item.rating.toFixed(1)} ({item.reviewCount})</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#EBE4DA]">
                        <dt className="text-[#5B6280]">Location</dt>
                        <dd className="font-semibold text-[#1B2140]">{item.area}, {item.city}</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#EBE4DA]">
                        <dt className="text-[#5B6280]">Distance</dt>
                        <dd className="font-semibold text-[#1B2140] tabular-nums">{item.distanceKm} km</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#EBE4DA]">
                        <dt className="text-[#5B6280]">Price Tier</dt>
                        <dd className="font-semibold text-[#1B2140]">{item.priceTier}</dd>
                      </div>
                      <div className="flex justify-between py-1 border-b border-[#EBE4DA]">
                        <dt className="text-[#5B6280]">Verified</dt>
                        <dd className="font-semibold text-[#3E9B6B]">{item.isVerified ? 'Yes' : 'Pending'}</dd>
                      </div>
                      <div className="pt-1">
                        <dt className="text-[#5B6280] mb-1">Amenities</dt>
                        <dd className="text-[#1B2140]">{item.amenities.slice(0, 3).join(' · ')}</dd>
                      </div>
                    </dl>
                  </div>
                ) : null
              )}
            </div>
          </div>
        )}
      </Drawer>
    </>
  );
}

// ---------- Cookie Consent Banner ----------
function CookieConsentBanner() {
  const { cookieConsent, setCookieConsent } = useApp();
  if (cookieConsent !== 'pending') return null;

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-16 md:bottom-5 right-4 z-[65] max-w-md rounded-2xl bg-white border border-[#EBE4DA] shadow-2xl p-4"
    >
      <div className="flex items-start gap-3">
        <div className="w-9 h-9 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center shrink-0">
          <Cookie className="w-4 h-4" />
        </div>
        <div className="text-xs">
          <p className="font-display font-bold text-[#1E2A5E]">Cookies for a smoother neighborhood search</p>
          <p className="text-[#5B6280] mt-1 leading-relaxed">
            We use lightweight cookies to remember your selected city and bookmarks. Read our{' '}
            <Link to="/cookie-policy" className="text-[#E2682B] font-semibold underline">
              Cookie Policy
            </Link>
            .
          </p>
          <div className="flex items-center gap-2 mt-3">
            <Button size="sm" variant="primary" onClick={() => setCookieConsent('accepted')}>
              Accept all
            </Button>
            <Button size="sm" variant="secondary" onClick={() => setCookieConsent('essential')}>
              Essential only
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------- Floating Collapsible Demo Panel (Bottom-Left) ----------
export function DemoPanel() {
  const { demoRole, setDemoRole } = useApp();
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const { pathname } = useLocation();

  const roles: { id: DemoRole; label: string; hint: string; portalPath: string }[] = [
    { id: 'guest', label: 'Guest', hint: 'Contact & inquiry locked', portalPath: '/' },
    { id: 'user', label: 'User', hint: 'Unlocked inquiries & reviews', portalPath: '/user' },
    { id: 'vendor_free', label: 'Vendor (No Plan)', hint: 'Blurred count-only leads', portalPath: '/vendor' },
    { id: 'vendor_gold', label: 'Vendor (Gold)', hint: 'Full leads & brochure', portalPath: '/vendor' },
    { id: 'vendor_platinum', label: 'Vendor (Platinum)', hint: 'Featured + high limits', portalPath: '/vendor' },
    { id: 'admin', label: 'Super Admin', hint: 'All controls & plans', portalPath: '/admin' },
  ];

  const handleSelectRole = (r: (typeof roles)[number]) => {
    setDemoRole(r.id);
    if (pathname.startsWith('/admin') || pathname.startsWith('/vendor') || pathname.startsWith('/user')) {
      navigate(r.portalPath);
    }
    setOpen(false);
  };

  const activeLabel = roles.find((r) => r.id === demoRole)?.label || 'Guest';

  return (
    <div className="fixed bottom-20 md:bottom-4 left-4 z-[85]">
      {open ? (
        <div className="w-72 rounded-[22px] bg-white border border-[#EBE4DA] shadow-2xl p-4">
          <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#EBE4DA]">
            <div className="flex items-center gap-2">
              <SlidersHorizontal className="w-4 h-4 text-[#E2682B]" />
              <span className="text-xs font-display font-bold text-[#1E2A5E]">Demo Controls</span>
            </div>
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label="Collapse Demo Panel"
              className="w-7 h-7 rounded-lg hover:bg-[#FFF3E6] flex items-center justify-center text-[#5B6280] cursor-pointer"
            >
              <ChevronDown className="w-4 h-4" />
            </button>
          </div>

          <p className="text-[11px] font-semibold text-[#5B6280] mt-3 mb-2">Switch Role / Plan State</p>
          <div className="space-y-1">
            {roles.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => handleSelectRole(r)}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-left text-xs transition-colors cursor-pointer ${
                  demoRole === r.id
                    ? 'bg-[#1E2A5E] text-white font-semibold'
                    : 'bg-[#FFFBF6] text-[#1B2140] hover:bg-[#FFF3E6]'
                }`}
              >
                <div>
                  <p className="leading-tight">{r.label}</p>
                  <p className={`text-[10px] ${demoRole === r.id ? 'text-white/75' : 'text-[#5B6280]'}`}>
                    {r.hint}
                  </p>
                </div>
                {demoRole === r.id && <CheckCircle2 className="w-3.5 h-3.5 text-[#F2B33D] shrink-0" />}
              </button>
            ))}
          </div>

          <p className="text-[11px] font-semibold text-[#5B6280] mt-3.5 mb-2">Quick Portal Links</p>
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { label: 'Public Site', to: '/', icon: Compass, role: null as DemoRole | null },
              { label: 'User', to: '/user', icon: User, role: 'user' as DemoRole | null },
              { label: 'Vendor', to: '/vendor', icon: Store, role: 'vendor_gold' as DemoRole | null },
              { label: 'Super Admin', to: '/admin', icon: ShieldCheck, role: 'admin' as DemoRole | null },
            ].map((p) => {
              const Icon = p.icon;
              return (
                <button
                  key={p.to}
                  type="button"
                  onClick={() => {
                    if (p.role && demoRole !== p.role && !(p.to === '/vendor' && demoRole.startsWith('vendor'))) {
                      setDemoRole(p.role);
                    }
                    navigate(p.to);
                    setOpen(false);
                  }}
                  className="flex items-center gap-1.5 px-2.5 py-2 rounded-xl bg-[#FFF3E6] hover:bg-[#E2682B] text-[#1E2A5E] hover:text-white text-xs font-semibold transition-colors cursor-pointer"
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{p.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Open Demo Panel"
          className="inline-flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-[#EBE4DA] shadow-xl hover:border-[#E2682B] text-xs font-semibold text-[#1E2A5E] transition-all cursor-pointer"
        >
          <SlidersHorizontal className="w-3.5 h-3.5 text-[#E2682B]" />
          <span>Demo:</span>
          <Badge variant="orange" className="text-[11px]">{activeLabel}</Badge>
          <ChevronUp className="w-3.5 h-3.5 text-[#5B6280]" />
        </button>
      )}
    </div>
  );
}

export function GlobalOverlays() {
  return (
    <>
      <GlobalSearchModal />
      <CitySelectorModal />
      <RecentlyViewedDrawer />
      <CompareDrawer />
      <DemoPanel />
      <ToastContainer />
      <ConfettiOverlay />
    </>
  );
}
