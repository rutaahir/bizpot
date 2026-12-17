import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowRight,
  Bell,
  Briefcase,
  Building2,
  Calendar,
  CalendarHeart,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Flame,
  Gift,
  Heart,
  LayoutGrid,
  List,
  MapPin,
  Rocket,
  Search,
  ShieldCheck,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Tag,
  Upload,
  Wrench,
  Zap,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiPost } from '../../api/client';
import type { EventItem, JobItem, OfferItem, ProductItem, ServiceItem } from '../../data/types';
import { formatINR, getCompanyPathById, isPubliclyVisibleItem } from '../../utils/bizpotRules';
import { Badge, Breadcrumb, Button, Chip, Input, Select, Textarea } from '../../components/ui/Primitives';
import { EmptyState, LottieSticker, Modal, SafeImage } from '../../components/ui/Overlays';
import { Tilt3DCard } from '../../components/motion/MotionPrimitives';

// =========================================================================
// OFFERS PAGE
// =========================================================================
export function OffersPage() {
  const { offers, listings, addToast, selectedCity, trackItemClick } = useApp();
  const navigate = useNavigate();
  const [city, setCity] = useState(selectedCity === 'All Cities' ? 'All' : selectedCity);
  const [query, setQuery] = useState('');
  const [activeOffer, setActiveOffer] = useState<OfferItem | null>(null);
  const [offerImgIdx, setOfferImgIdx] = useState(0);

  useEffect(() => {
    setCity(selectedCity === 'All Cities' ? 'All' : selectedCity);
  }, [selectedCity]);

  const activeOffers = useMemo(() => offers.filter((o) => isPubliclyVisibleItem(o)), [offers]);

  const filtered = useMemo(() => {
    return activeOffers
      .filter((o) => (city === 'All' ? true : o.city === city))
      .filter((o) => `${o.title} ${o.vendorName} ${o.category}`.toLowerCase().includes(query.toLowerCase()));
  }, [activeOffers, city, query]);

  const copyCode = (code: string) => {
    navigator.clipboard?.writeText(code);
    addToast(`Promo code ${code} copied!`, 'Apply at checkout or show at the store.', 'success');
  };

  return (
    <div className="pb-12">
      {/* 1. HERO WITH LEFT-FADING SHOPPING IMAGE & HANGING 50% OFF TAG */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EBE4DA]">
        {/* Right-side Shopping Photo Fading Smoothly into Left Background */}
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[56%] select-none" aria-hidden="true">
          <img
            src="/images/hero-shopping-woman.jpg"
            alt=""
            className="w-full h-full object-cover object-[80%_18%]"
          />
          {/* Smooth left-to-right fade into #FFFBF6 */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/80 via-30% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFBF6]/75 via-transparent to-[#FFFBF6]/35" />

          {/* Floating Hanging 3D Price Tag ("UP TO 50% OFF") */}
          <div className="bp-float-2 absolute left-[12%] top-1/2 -translate-y-1/2 drop-shadow-[0_18px_28px_rgba(19,32,79,0.28)]">
            <div className="relative w-28 rounded-2xl bg-gradient-to-br from-[#1A2D6B] to-[#0E1A44] text-white px-4 py-3.5 text-center border border-white/25 -rotate-6">
              <span className="absolute -top-2 left-1/2 -translate-x-1/2 w-3.5 h-3.5 rounded-full bg-[#F58220] ring-2 ring-white" />
              <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">UP TO</p>
              <p className="text-2xl font-display font-extrabold text-[#F7A942] leading-tight">50%</p>
              <p className="text-xs font-extrabold tracking-widest">OFF</p>
            </div>
          </div>
        </div>

        {/* Ambient Left Glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FFE2C2]/45 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 w-[95%] mx-auto pt-3 pb-6 sm:pt-4 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Offers & Deals' }]} />

          <div className="mt-2.5 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.08]">
              Neighborhood
              <span className="block text-[#F06B22]">Offers &amp; Deals</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#4A5374] max-w-lg leading-relaxed">
              Grab amazing deals, exclusive discounts, and local offers from verified businesses.
            </p>

            {/* Pill Search Bar */}
            <div className="mt-4 max-w-xl">
              <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search offers or vendors..."
                  aria-label="Search offers"
                  className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                />
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* City Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {['All', 'Ahmedabad', 'Vadodara', 'Gandhinagar', 'Calangute'].map((c) => {
                const active = city === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setCity(c)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${active
                      ? 'bg-[#13204F] text-white shadow-sm'
                      : 'bg-white/90 hover:bg-white text-[#13204F] border border-[#EBE4DA]'
                      }`}
                  >
                    {c !== 'All' && <MapPin className={`w-3 h-3 ${active ? 'text-[#F59E4B]' : 'text-[#F06B22]'}`} />}
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="w-[95%] mx-auto space-y-6 mt-6">
        {/* 2. AMAZING DEALS JUST FOR YOU TRUST BAR */}
        <div className="rounded-2xl bg-white/95 backdrop-blur-xl border border-white shadow-[0_14px_34px_-12px_rgba(19,32,79,0.12)] p-2.5 flex flex-wrap lg:flex-nowrap items-center justify-between gap-3">
          <div className="inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-[#0F1B44] to-[#1D3173] text-white px-4 py-2.5 text-xs font-display font-bold shadow-sm shrink-0">
            <Tag className="w-4 h-4 text-[#F58220]" />
            <span>Amazing Deals Just for You!</span>
          </div>

          <div className="flex-1 grid grid-cols-2 sm:grid-cols-4 gap-3 px-2 text-xs">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center shrink-0 font-bold">%</span>
              <div className="leading-tight">
                <p className="font-bold text-[#13204F]">Up to 50% Off</p>
                <p className="text-[10px] text-[#5B6280]">on Top Brands</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center shrink-0">
                <Gift className="w-3.5 h-3.5" />
              </span>
              <div className="leading-tight">
                <p className="font-bold text-[#13204F]">Exclusive Local</p>
                <p className="text-[10px] text-[#5B6280]">Offers</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-3.5 h-3.5" />
              </span>
              <div className="leading-tight">
                <p className="font-bold text-[#13204F]">Verified</p>
                <p className="text-[10px] text-[#5B6280]">Businesses</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center shrink-0">
                <Zap className="w-3.5 h-3.5" />
              </span>
              <div className="leading-tight">
                <p className="font-bold text-[#13204F]">Limited Time</p>
                <p className="text-[10px] text-[#5B6280]">Deals</p>
              </div>
            </div>
          </div>
        </div>

        {/* 3. FULL-WIDTH 3-COLUMN DEALS GRID */}
        {filtered.length === 0 ? (
          <EmptyState
            title="No offers found"
            description="Try another city or search term."
            actionLabel="Reset"
            onAction={() => {
              setCity('All');
              setQuery('');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((o, idx) => (
              <Tilt3DCard key={o.id} className="h-full">
                <article
                  onClick={() => {
                    trackItemClick('offers', o.id);
                    setActiveOffer(o);
                    setOfferImgIdx(0);
                  }}
                  className="h-full rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.14)] overflow-hidden flex flex-col justify-between group cursor-pointer"
                >
                  <div>
                    <div className="relative h-44 overflow-hidden">
                      <SafeImage
                        src={o.image}
                        alt={o.title}
                        className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B44]/55 via-transparent to-transparent" />
                      <span
                        className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-md ${idx % 3 === 1
                          ? 'bg-[#13204F]'
                          : 'bg-gradient-to-r from-[#F58220] to-[#E25A1D]'
                          }`}
                      >
                        {o.badge}
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackItemClick('offers', o.id);
                          copyCode(o.code);
                        }}
                        aria-label="Save deal"
                        className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#13204F] hover:text-[#E2682B] flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110"
                      >
                        <Heart className="w-4 h-4" />
                      </button>
                    </div>

                    <div className="p-4">
                      <h2 className="text-base font-display font-extrabold text-[#0F1B44] line-clamp-1">
                        {o.vendorName}
                      </h2>
                      <p className="mt-1 text-xs text-[#5B6280] line-clamp-1">{o.title}</p>

                      <div className="mt-2.5 flex items-center justify-between text-[11px] font-semibold text-[#5B6280]">
                        <span className="inline-flex items-center gap-1">
                          <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
                          <strong className="text-[#13204F]">4.8</strong>
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#E2682B]" />
                          {o.city}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="px-4 pb-4 pt-2.5 border-t border-[#F1F3F8] flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] text-[#6B7494]">
                      <Calendar className="w-3.5 h-3.5" /> Valid till {o.validUntil}
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        copyCode(o.code);
                      }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#FFF3E6] hover:bg-gradient-to-r hover:from-[#F58220] hover:to-[#E25A1D] border border-[#F8D8BC] hover:border-transparent px-3 py-1 text-xs font-bold text-[#E25A1D] hover:text-white transition-all cursor-pointer"
                    >
                      <span>{idx % 2 === 0 ? 'Get Coupon' : 'Get Deal'}</span>
                      <ArrowRight className="w-3 h-3" />
                    </button>
                  </div>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        )}

        {/* 4. BOTTOM DARK NAVY "DON'T MISS OUT!" BANNER */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#0C1842] via-[#1B2F76] to-[#13204F] px-6 py-6 sm:px-8 text-white shadow-[0_22px_50px_-14px_rgba(12,24,66,0.45)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="bp-float-1 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-lg">
              <Gift className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold">Don&apos;t Miss Out!</h3>
              <p className="text-xs sm:text-sm text-white/80">
                Discover more amazing offers and grab the best deals in your neighborhood.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/listings')}
            className="bp-btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs sm:text-sm font-bold px-6 py-3 shadow-lg cursor-pointer shrink-0"
          >
            <span>Explore More Offers</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Offer Detail Modal with Main Image + Gallery */}
      <Modal open={Boolean(activeOffer)} onClose={() => setActiveOffer(null)} title={activeOffer?.title || ''} maxWidth="max-w-xl">
        {activeOffer && (() => {
          const imgs = Array.from(new Set([activeOffer.image, ...(activeOffer.images || [])].filter(Boolean)));
          const mainSrc = imgs[offerImgIdx] || activeOffer.image;
          return (
            <div className="space-y-4">
              <SafeImage src={mainSrc} alt={activeOffer.title} className="w-full h-56 rounded-2xl object-cover" />
              {imgs.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {imgs.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setOfferImgIdx(idx)}
                      className={`shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 cursor-pointer ${idx === offerImgIdx ? 'border-[#E2682B]' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="orange">{activeOffer.badge}</Badge>
                <Badge variant="navy">{activeOffer.discountText}</Badge>
                <Badge variant="success">Valid till {activeOffer.validUntil}</Badge>
              </div>
              <p className="text-sm text-[#5B6280] leading-relaxed">{activeOffer.subtitle || 'Exclusive local offer from verified BizPot vendor.'}</p>
              <div className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-center justify-between gap-3">
                <div>
                  <p className="text-[11px] text-[#8E94AC] font-semibold">Promo Code</p>
                  <p className="text-base font-mono font-bold text-[#1E2A5E]">{activeOffer.code}</p>
                </div>
                <Button variant="primary" size="sm" onClick={() => copyCode(activeOffer.code)}>
                  Copy Code
                </Button>
              </div>
              <div className="flex justify-between items-center pt-2 border-t border-[#EBE4DA]">
                <Link to={getCompanyPathById(listings, activeOffer.listingId)} className="text-xs font-bold text-[#E2682B] hover:underline">
                  Visit {activeOffer.vendorName} &rarr;
                </Link>
                <span className="text-xs text-[#5B6280]">{activeOffer.city} · {activeOffer.category}</span>
              </div>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

// =========================================================================
// EVENTS PAGE (Date Filter + List & Calendar View)
// =========================================================================
export function EventsPage() {
  const { events, interestedEventIds, toggleInterestedEvent, addToast, selectedCity, trackItemClick } = useApp();
  const navigate = useNavigate();
  const [city, setCity] = useState(selectedCity === 'All Cities' ? 'All' : selectedCity);
  const [query, setQuery] = useState('');

  useEffect(() => {
    setCity(selectedCity === 'All Cities' ? 'All' : selectedCity);
  }, [selectedCity]);
  const [catFilter, setCatFilter] = useState('All');
  const [dateFilter, setDateFilter] = useState<'all' | 'this-week' | 'free'>('all');
  const [view, setView] = useState<'grid' | 'calendar'>('grid');
  const [nlEmail, setNlEmail] = useState('');

  const filtered = useMemo(() => {
    return events.filter((ev) => {
      if (!isPubliclyVisibleItem(ev)) return false;
      if (city !== 'All' && ev.city !== city) return false;
      if (catFilter !== 'All' && ev.category !== catFilter) return false;
      if (dateFilter === 'free' && ev.price > 0) return false;
      if (dateFilter === 'this-week' && ev.date > '2026-12-15') return false;
      if (query && !`${ev.title} ${ev.category} ${ev.city} ${ev.venue}`.toLowerCase().includes(query.toLowerCase())) return false;
      return true;
    });
  }, [catFilter, city, dateFilter, events, query]);

  const eventCategories = ['All', 'Food & Music', 'Art & Crafts', 'Wellness', 'Tech & Networking', 'Workshop', 'Outdoors'];

  // December 2026 calendar days (1..31)
  const decDays = Array.from({ length: 31 }, (_, i) => i + 1);

  return (
    <div className="pb-12">
      {/* 1. HERO WITH LEFT-FADING RIGHT BACKGROUND IMAGE */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EBE4DA]">
        {/* Right-side Event Image Fading Smoothly into Left Background */}
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[56%] select-none" aria-hidden="true">
          <img
            src="/images/events-hero-speaker.jpg"
            alt=""
            className="w-full h-full object-cover object-[65%_22%]"
          />
          {/* Smooth left-to-right fade into #FFFBF6 */}
          <div className="absolute inset-0 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/80 via-30% to-transparent" />
          <div className="absolute inset-0 bg-gradient-to-t from-[#FFFBF6]/75 via-transparent to-[#FFFBF6]/40" />
          {/* Subtle Floating Calendar Icon Badge on Seam */}
          <div className="bp-float-2 absolute left-[18%] top-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-white/95 backdrop-blur-md border border-[#F58220]/30 shadow-xl flex items-center justify-center text-[#F06B22]">
            <CalendarHeart className="w-5 h-5" />
          </div>
        </div>

        {/* Ambient Left Glow */}
        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FFE2C2]/45 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 w-[95%] mx-auto pt-3 pb-6 sm:pt-4 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Local Events' }]} />

          <div className="mt-2.5 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF3E6] border border-[#F58220]/25 px-3.5 py-1 text-[11px] font-bold text-[#E25A1D]">
              <span>• Discover • Connect • Grow</span>
            </span>

            <h1 className="mt-2.5 text-3xl sm:text-4xl lg:text-[44px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.08]">
              Local Events &amp;
              <span className="block text-[#F06B22]">Workshops</span>
            </h1>

            <p className="mt-2.5 text-xs sm:text-sm text-[#4A5374] max-w-lg leading-relaxed">
              Explore exciting events, workshops and experiences in your area. Learn, network and be inspired!
            </p>

            {/* Pill Search Bar */}
            <div className="mt-4 max-w-xl">
              <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Search events, workshops or categories..."
                  aria-label="Search events"
                  className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                />
                <span className="inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs font-bold px-4 py-2 shrink-0 shadow-sm">
                  <span>Search</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </span>
              </div>
            </div>

            {/* Category Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-1.5">
              <span className="text-xs font-bold text-[#13204F] mr-1">Popular Categories:</span>
              {eventCategories.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCatFilter(cat)}
                  className={`px-3 py-1 rounded-full text-xs font-semibold transition-all cursor-pointer ${catFilter === cat
                    ? 'bg-[#13204F] text-white shadow-sm'
                    : 'bg-white/90 hover:bg-white text-[#4A5374] border border-[#EBE4DA]'
                    }`}
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="w-[95%] mx-auto pt-6 space-y-6">
        {/* Filter Bar + Card / Calendar Toggle */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {['All', 'Ahmedabad', 'Gandhinagar', 'Vadodara', 'Jaipur', 'Calangute', 'Nicobar'].map((c) => (
              <Chip key={c} active={city === c} onClick={() => setCity(c)}>
                {c}
              </Chip>
            ))}
            <span className="mx-1 text-[#D8CBB8]">|</span>
            <Chip active={dateFilter === 'all'} onClick={() => setDateFilter('all')}>All dates</Chip>
            <Chip active={dateFilter === 'this-week'} onClick={() => setDateFilter('this-week')}>Before Dec 15</Chip>
            <Chip active={dateFilter === 'free'} onClick={() => setDateFilter('free')}>Free entry</Chip>
          </div>

          <div className="inline-flex p-1 rounded-full bg-white border border-[#EBE4DA] shadow-xs">
            <button
              type="button"
              onClick={() => setView('grid')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${view === 'grid' ? 'bg-[#13204F] text-white' : 'text-[#5B6280]'
                }`}
            >
              <LayoutGrid className="w-3.5 h-3.5" /> Card
            </button>
            <button
              type="button"
              onClick={() => setView('calendar')}
              className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold cursor-pointer transition-colors ${view === 'calendar' ? 'bg-[#13204F] text-white' : 'text-[#5B6280]'
                }`}
            >
              <Calendar className="w-3.5 h-3.5" /> Calendar View
            </button>
          </div>
        </div>

        {view === 'calendar' ? (
          <div className="bp-card rounded-[26px] p-5 sm:p-7">
            <div className="flex items-center justify-between mb-5">
              <h2 className="text-lg font-display font-bold text-[#1E2A5E]">December 2026 Events Calendar</h2>
              <span className="text-xs text-[#5B6280] tabular-nums">{filtered.length} scheduled events</span>
            </div>
            <div className="grid grid-cols-7 gap-2 text-center text-xs font-bold text-[#5B6280] mb-2">
              {['Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun', 'Mon'].map((d) => (
                <div key={d} className="py-1">{d}</div>
              ))}
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2">
              {decDays.map((day) => {
                const dateStr = `2026-12-${String(day).padStart(2, '0')}`;
                const dayEvents = filtered.filter((e) => e.date === dateStr);
                return (
                  <div
                    key={day}
                    className={`min-h-[88px] rounded-2xl p-2 border text-left ${dayEvents.length > 0 ? 'bg-[#FFF3E6]/75 border-[#E2682B]/35' : 'bg-[#FFFBF6] border-[#EBE4DA]'
                      }`}
                  >
                    <p className="text-xs font-bold text-[#1E2A5E] tabular-nums">{day}</p>
                    <div className="mt-1 space-y-1">
                      {dayEvents.map((ev) => (
                        <button
                          key={ev.id}
                          type="button"
                          onClick={() => {
                      trackItemClick('events', ev.id);
                      navigate(`/events/${ev.id}`);
                    }}
                          className="w-full text-left px-1.5 py-1 rounded-lg bg-white border border-[#E2682B]/25 text-[10px] font-semibold text-[#1E2A5E] hover:bg-[#E2682B] hover:text-white truncate cursor-pointer"
                        >
                          {ev.title}
                        </button>
                      ))}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : filtered.length === 0 ? (
          <EmptyState
            title="No events match these filters"
            description="Try viewing all cities, categories, or dates."
            actionLabel="Show all events"
            onAction={() => {
              setCity('All');
              setCatFilter('All');
              setDateFilter('all');
              setQuery('');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((ev, idx) => {
              const interested = interestedEventIds.includes(ev.id);
              return (
                <Tilt3DCard key={ev.id} className="h-full">
                  <article
                    onClick={() => {
                      trackItemClick('events', ev.id);
                      navigate(`/events/${ev.id}`);
                    }}
                    className="h-full rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.14)] overflow-hidden flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden">
                        <SafeImage
                          src={ev.image}
                          alt={ev.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B44]/60 via-transparent to-transparent" />

                        {/* Date Badge */}
                        <div className="absolute top-3 left-3 rounded-xl bg-white/95 backdrop-blur-md px-2.5 py-1 text-center shadow-md">
                          <p className="text-[9px] font-bold text-[#E2682B] uppercase">DEC</p>
                          <p className="text-base font-display font-extrabold text-[#13204F] leading-none">{ev.date.slice(8, 10)}</p>
                        </div>

                        {/* Heart Toggle */}
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            trackItemClick('events', ev.id);
                            toggleInterestedEvent(ev.id);
                          }}
                          aria-label={interested ? 'Remove interest' : 'Mark interested'}
                          className={`absolute top-3 right-3 w-8 h-8 rounded-full flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110 ${interested ? 'bg-[#E2682B] text-white' : 'bg-white/90 text-[#13204F]'
                            }`}
                        >
                          <Heart className={`w-4 h-4 ${interested ? 'fill-current' : ''}`} />
                        </button>

                        {/* Category Pill + Price Pill */}
                        <span className="absolute bottom-3 left-3 rounded-full bg-[#FFF3E6]/95 px-2.5 py-0.5 text-[10px] font-bold text-[#C8521A] shadow-xs">
                          {ev.category} · {ev.city}
                        </span>
                        <span className="absolute bottom-3 right-3 rounded-full bg-[#13204F]/90 text-white px-2.5 py-0.5 text-[11px] font-bold tabular-nums shadow-xs">
                          {ev.price === 0 ? 'Free' : formatINR(ev.price)}
                        </span>
                      </div>

                      <div className="p-4">
                        <h2 className="text-left text-base font-display font-extrabold text-[#0F1B44] group-hover:text-[#E2682B] leading-snug line-clamp-2 transition-colors">
                          {ev.title}
                        </h2>
                        <p className="mt-2 text-xs text-[#5B6280] flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5 text-[#E2682B] shrink-0" />
                          <span className="truncate">{ev.time}</span>
                        </p>
                        <p className="mt-1 text-xs text-[#5B6280] flex items-center gap-1.5">
                          <MapPin className="w-3.5 h-3.5 text-[#E2682B] shrink-0" />
                          <span className="truncate">{ev.venue}</span>
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2.5 border-t border-[#F1F3F8] flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleInterestedEvent(ev.id);
                        }}
                        className={`inline-flex items-center gap-1 rounded-full px-3 py-1.5 text-xs font-bold border transition-colors cursor-pointer ${interested
                          ? 'bg-[#FFF3E6] border-[#F58220] text-[#E25A1D]'
                          : 'bg-[#F6F8FD] hover:bg-[#FFF3E6] border-[#E5EAF5] text-[#13204F]'
                          }`}
                      >
                        {interested ? <Check className="w-3.5 h-3.5" /> : <span>+</span>}
                        <span>Interested</span>
                      </button>

                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-3.5 py-1.5 text-xs font-bold transition-all ${idx === 0
                          ? 'bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white shadow-sm'
                          : 'bg-[#F6F8FD] group-hover:bg-[#13204F] text-[#13204F] group-hover:text-white'
                          }`}
                      >
                        <span>View Details</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </article>
                </Tilt3DCard>
              );
            })}
          </div>
        )}

        {/* Bottom Newsletter CTA Banner: Never Miss an Amazing Event! */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#FFF9F2] via-[#FFFBF6] to-[#FFF0E0] border border-[#EBE4DA] shadow-[0_18px_44px_-14px_rgba(19,32,79,0.14)] p-6 sm:p-8 flex flex-col lg:flex-row items-center justify-between gap-6">
          <div className="max-w-xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF0E3] px-3 py-1 text-[11px] font-bold text-[#E25A1D]">
              <span>• Stay Updated</span>
            </span>
            <h2 className="mt-2 text-2xl sm:text-3xl font-display font-extrabold text-[#0F1B44]">
              Never Miss an <span className="text-[#F06B22]">Amazing</span> Event!
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-[#5B6280]">
              Subscribe to our newsletter and get the latest events, workshops and exclusive offers.
            </p>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (!nlEmail.trim() || !nlEmail.includes('@')) {
                  addToast('Enter a valid email', 'We will only send curated local events.', 'warning');
                  return;
                }
                setNlEmail('');
                addToast('Subscribed to Event Alerts!', 'Weekly workshops & happenings are on the way.', 'success');
              }}
              className="mt-4 flex flex-col sm:flex-row items-stretch sm:items-center gap-2 max-w-md"
            >
              <input
                type="email"
                value={nlEmail}
                onChange={(e) => setNlEmail(e.target.value)}
                placeholder="Enter your email address"
                aria-label="Email address for event newsletter"
                className="flex-1 rounded-full bg-white border border-[#EBE4DA] px-4 py-2.5 text-xs sm:text-sm text-[#1B2140] outline-none focus:border-[#F58220]"
              />
              <button
                type="submit"
                className="bp-btn-sheen inline-flex items-center justify-center gap-1.5 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs sm:text-sm font-bold px-5 py-2.5 shadow-md cursor-pointer shrink-0"
              >
                <span>Subscribe</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>

          <div className="hidden lg:flex items-center gap-4 shrink-0">
            <div className="bp-float-1 w-16 h-16 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white shadow-xl flex items-center justify-center -rotate-6">
              <Bell className="w-7 h-7" />
            </div>
            <div className="bp-float-2 rounded-2xl bg-white border border-[#EBE4DA] shadow-xl px-5 py-4 text-center rotate-3">
              <p className="font-display font-extrabold text-sm text-[#13204F]">Be a part of</p>
              <p className="font-display font-bold text-xs text-[#F06B22]">something great!</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// JOBS PAGE (Type / Salary / Experience Filters + Apply Modal)
// =========================================================================
export function JobsPage() {
  const { jobs, listings, capabilities, submitJobApplication, userProfile, addToast, selectedCity, trackItemClick } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [jobType, setJobType] = useState('All');
  const [page, setPage] = useState(1);
  const [applyJob, setApplyJob] = useState<JobItem | null>(null);
  const [resumeName, setResumeName] = useState('');
  const [resumeUrl, setResumeUrl] = useState('');
  const [resumeUploading, setResumeUploading] = useState(false);
  const [expYears, setExpYears] = useState('');
  const [availability, setAvailability] = useState('Immediate');
  const [portfolioUrl, setPortfolioUrl] = useState('');
  const [coverNote, setCoverNote] = useState('');
  const [appliedDone, setAppliedDone] = useState(false);

  const filtered = useMemo(() => {
    return jobs.filter((j) => {
      if (!isPubliclyVisibleItem(j)) return false;
      if (selectedCity && selectedCity !== 'All Cities') {
        if (!j.location.toLowerCase().includes(selectedCity.toLowerCase())) return false;
      }
      if (query && !`${j.title} ${j.companyName} ${j.location} ${j.skills.join(' ')}`.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      if (jobType !== 'All' && j.type !== jobType) return false;
      return true;
    });
  }, [jobType, jobs, query, selectedCity]);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const jobThumbnails = [
    '/images/job-laptop.jpg',
    '/images/media-tech-studio.jpg',
    '/images/lifestyle-boutique-space.jpg',
    '/images/food-dining-lounge.jpg',
    '/images/lifestyle-modern-interior.jpg',
  ];

  const handleResumeUpload = async (file: File) => {
    setResumeUploading(true);
    try {
      const fd = new FormData();
      fd.append('file', file);
      fd.append('title', file.name);
      const res = await apiPost<{ url?: string }>('/media/', fd);
      setResumeName(file.name);
      setResumeUrl(res?.url || '');
      addToast('Resume uploaded', file.name, 'success');
    } catch (err: any) {
      addToast('Failed to upload resume', err?.message || 'Please try again.', 'warning');
    } finally {
      setResumeUploading(false);
    }
  };

  const handleApply = (e: React.FormEvent) => {
    e.preventDefault();
    if (!applyJob) return;
    if (!resumeName.trim()) {
      addToast('Please upload your resume (PDF/DOC)', undefined, 'warning');
      return;
    }
    if (!coverNote.trim()) {
      addToast('Please add a short cover note', undefined, 'warning');
      return;
    }
    const metaLines = [
      expYears.trim() ? `Experience: ${expYears.trim()}` : '',
      availability ? `Availability: ${availability}` : '',
      portfolioUrl.trim() ? `Portfolio / LinkedIn: ${portfolioUrl.trim()}` : '',
      resumeUrl ? `Resume File: ${resumeUrl}` : '',
    ].filter(Boolean);
    const finalCoverNote = metaLines.length
      ? `${metaLines.join(' | ')}\n\n${coverNote.trim()}`
      : coverNote.trim();

    submitJobApplication({
      jobId: applyJob.id,
      applicantName: `${userProfile.firstName} ${userProfile.lastName}`,
      applicantEmail: userProfile.email,
      applicantPhone: userProfile.phone,
      resumeName: resumeName.trim(),
      coverNote: finalCoverNote,
    });
    setAppliedDone(true);
    setResumeName('');
    setResumeUrl('');
    setExpYears('');
    setPortfolioUrl('');
    setAvailability('Immediate');
    setCoverNote('');
    setTimeout(() => {
      setAppliedDone(false);
      setApplyJob(null);
    }, 8000);
  };

  return (
    <div className="pb-12">
      {/* 1. HERO WITH CLEAR, FULL-FIT HD WORKSPACE PHOTO */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EBE4DA]">
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[47%] xl:w-[49%] select-none" aria-hidden="true">
          <img
            src="/images/jobs-hero-woman.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_18%]"
          />
          {/* Narrow, clean left-edge fade only so the full HD photo stays crisp and vivid */}
          <div className="absolute inset-y-0 left-0 w-28 xl:w-36 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/75 to-transparent" />

          {/* Floating "Find Your Dream Job" Badge */}
          <div className="bp-float-2 absolute left-4 top-8 rounded-2xl bg-white/95 backdrop-blur-md border border-white shadow-xl px-4 py-2.5 text-center -rotate-3">
            <p className="font-display font-extrabold text-sm text-[#13204F]">Find Your</p>
            <p className="font-display font-bold text-xs text-[#F06B22]">Dream Job</p>
          </div>
        </div>

        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FFE2C2]/45 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 w-[95%] mx-auto pt-3 pb-6 sm:pt-4 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Local & Remote Jobs' }]} />

          <div className="mt-2.5 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[44px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.08]">
              Local &amp; Remote
              <span className="block text-[#F06B22]">Jobs ({filtered.length})</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#4A5374] max-w-lg leading-relaxed">
              Find the best local and remote job opportunities and take the next step in your career.
            </p>

            {/* Pill Search Bar */}
            <div className="mt-4 max-w-xl">
              <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search for jobs (e.g. Developer, Designer...)"
                  aria-label="Search jobs"
                  className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                />
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Job Type Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {['All', 'Full-time', 'Part-time', 'Remote', 'Contract', 'Internship'].map((t) => {
                const active = jobType === t;
                return (
                  <button
                    key={t}
                    type="button"
                    onClick={() => {
                      setJobType(t);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${active
                      ? 'bg-[#13204F] text-white shadow-sm'
                      : 'bg-white/90 hover:bg-white text-[#13204F] border border-[#EBE4DA]'
                      }`}
                  >
                    <Briefcase className={`w-3 h-3 ${active ? 'text-[#F59E4B]' : 'text-[#F06B22]'}`} />
                    <span>{t}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="w-[95%] mx-auto space-y-6 mt-6">
        {/* 2. 2-COLUMN HORIZONTAL JOB CARDS */}
        {paginated.length === 0 ? (
          <EmptyState
            title="No jobs match your filters"
            description="Try clearing your search or selecting another job type."
            actionLabel="Reset filters"
            onAction={() => {
              setQuery('');
              setJobType('All');
              setPage(1);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {paginated.map((j, idx) => (
              <Tilt3DCard key={j.id} className="h-full">
                <article className="h-full sm:h-[180px] rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.14)] p-3.5 sm:p-4 flex flex-col sm:flex-row gap-4 group">
                  {/* Left Job Workplace Thumbnail (Fixed Uniform Size) */}
                  <div className="w-full sm:w-44 h-36 sm:h-full rounded-2xl overflow-hidden shrink-0 relative">
                    <img
                      src={jobThumbnails[idx % jobThumbnails.length]}
                      alt={j.companyName}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </div>

                  {/* Right Details */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between">
                    <div>
                      <div className="flex items-start justify-between gap-2">
                        <h2 className="text-base font-display font-extrabold text-[#0F1B44] leading-snug line-clamp-1">
                          {j.title}
                        </h2>
                        <button
                          type="button"
                          onClick={() => addToast('Saved job', `${j.title} bookmarked to your list.`, 'info')}
                          aria-label="Bookmark job"
                          className="text-[#8E94AC] hover:text-[#E2682B] shrink-0 cursor-pointer"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>

                      <Link
                        to={getCompanyPathById(listings, j.listingId)}
                        className="mt-0.5 inline-flex items-center gap-1 text-xs font-bold text-[#4A5374] hover:text-[#E2682B]"
                      >
                        <span>{j.companyName}</span>
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2955D9]" />
                      </Link>

                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-[11px] text-[#5B6280]">
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="w-3 h-3 text-[#E2682B]" /> {j.location}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-[#8E94AC]" /> {j.postedDate}
                        </span>
                      </div>

                      <div className="mt-2.5 flex flex-wrap items-center gap-1.5">
                        <span className="rounded-full bg-[#EEF2FF] text-[#1D3B96] px-2.5 py-0.5 text-[10px] font-bold">
                          {j.type}
                        </span>
                        <span className="rounded-full bg-[#FFF3E6] text-[#C8521A] px-2.5 py-0.5 text-[10px] font-bold">
                          {j.experience} exp
                        </span>
                      </div>
                    </div>

                    <div className="mt-3 pt-2.5 border-t border-[#F1F3F8] flex items-center justify-between gap-2">
                      <span className="text-xs sm:text-sm font-mono-num font-extrabold text-[#13204F]">
                        {formatINR(j.salaryMin)} – {formatINR(j.salaryMax)} <span className="text-[11px] font-normal text-[#5B6280]">/ month</span>
                      </span>

                      <button
                        type="button"
                        onClick={() => {
                          trackItemClick('jobs', j.id);
                          if (!capabilities.canApplyForJob) {
                            addToast('Sign in required', 'Sign in to apply for jobs on BizPot.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setApplyJob(j);
                        }}
                        className="bp-btn-sheen inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs font-bold px-4 py-1.5 shadow-sm cursor-pointer shrink-0"
                      >
                        <span>Apply Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </article>
              </Tilt3DCard>
            ))}
          </div>
        )}

        {/* 3. PAGINATION BAR */}
        {filtered.length > 0 && (
          <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                aria-label="Previous page"
                className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
              </button>
              {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPage(p)}
                  className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer transition-colors ${page === p ? 'bg-[#13204F] text-white' : 'bg-white border border-[#EBE4DA] text-[#13204F]'
                    }`}
                >
                  {p}
                </button>
              ))}
              <button
                type="button"
                disabled={page >= totalPages}
                onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                aria-label="Next page"
                className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs text-[#5B6280] tabular-nums">
              Showing {(page - 1) * pageSize + 1}–{Math.min(page * pageSize, filtered.length)} of {filtered.length} jobs
            </p>
          </div>
        )}

        {/* 4. BOTTOM DARK NAVY "LOOKING FOR TOP TALENT?" BANNER */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#0C1842] via-[#1B2F76] to-[#13204F] px-6 py-6 sm:px-8 text-white shadow-[0_22px_50px_-14px_rgba(12,24,66,0.45)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="bp-float-1 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-lg">
              <Briefcase className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold">Looking for Top Talent?</h3>
              <p className="text-xs sm:text-sm text-white/80">
                Post a job and reach the best candidates in your area.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/vendor')}
            className="bp-btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs sm:text-sm font-bold px-6 py-3 shadow-lg cursor-pointer shrink-0"
          >
            <span>Post a Job</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Modal
        open={Boolean(applyJob)}
        onClose={() => {
          setApplyJob(null);
          setAppliedDone(false);
        }}
        title={`Apply for ${applyJob?.title || ''}`}
        subtitle={applyJob?.companyName}
      >
        {appliedDone ? (
          <div className="py-7 px-4 text-center rounded-2xl bg-[#ECFDF5] border border-[#3E9B6B]/25">
            <LottieSticker kind="success" loop={false} className="w-24 h-24 mx-auto" />
            <h3 className="text-lg font-display font-bold text-[#1E2A5E] mt-2">Application Submitted!</h3>
            <p className="text-xs text-[#5B6280] mt-1">
              Your resume and details have been sent to {applyJob?.companyName}. Track live status in your User Dashboard.
            </p>
            <div className="mt-4">
              <Button
                variant="primary"
                onClick={() => {
                  setAppliedDone(false);
                  setApplyJob(null);
                }}
              >
                Done
              </Button>
            </div>
          </div>
        ) : (
          <form onSubmit={handleApply} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">
                Resume / CV (PDF, DOC, DOCX) <span className="text-[#C9423B]">*</span>
              </label>
              <label className="flex flex-col items-center justify-center gap-1.5 rounded-2xl border-2 border-dashed border-[#D8CBB8] bg-[#FFFBF6] hover:border-[#E2682B]/60 px-4 py-4 cursor-pointer transition-colors">
                <Upload className="w-5 h-5 text-[#E2682B]" />
                <span className="text-xs font-semibold text-[#1E2A5E] text-center">
                  {resumeUploading
                    ? 'Uploading resume...'
                    : resumeName
                      ? resumeName
                      : 'Click to upload your resume (PDF, DOC, DOCX)'}
                </span>
                <span className="text-[11px] text-[#5B6280]">
                  {resumeName ? 'Click to replace file' : 'Max 10 MB'}
                </span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => {
                    const file = e.target.files?.[0];
                    if (file) void handleResumeUpload(file);
                    e.target.value = '';
                  }}
                />
              </label>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <Input
                label="Relevant experience"
                value={expYears}
                onChange={(e) => setExpYears(e.target.value)}
                placeholder="e.g. 2 years"
              />
              <div>
                <label className="block text-xs font-semibold text-[#1B2140] mb-1.5">
                  Availability / Notice period
                </label>
                <select
                  value={availability}
                  onChange={(e) => setAvailability(e.target.value)}
                  className="w-full h-10 px-3 rounded-xl border border-[#EBE4DA] bg-white text-xs text-[#1B2140] focus:outline-none focus:ring-2 focus:ring-[#E2682B]/30"
                >
                  <option value="Immediate">Immediate</option>
                  <option value="15 days">15 days</option>
                  <option value="30 days">30 days</option>
                  <option value="60 days">60 days</option>
                </select>
              </div>
            </div>

            <Input
              label="Portfolio / LinkedIn URL (optional)"
              type="url"
              value={portfolioUrl}
              onChange={(e) => setPortfolioUrl(e.target.value)}
              placeholder="https://linkedin.com/in/yourprofile"
            />

            <Textarea
              label="Cover note"
              value={coverNote}
              onChange={(e) => setCoverNote(e.target.value)}
              placeholder="Why are you a great fit for this role?"
              required
            />
            <div className="flex justify-end gap-2">
              <Button
                variant="secondary"
                onClick={() => {
                  setApplyJob(null);
                  setAppliedDone(false);
                }}
              >
                Cancel
              </Button>
              <Button type="submit" variant="primary" disabled={resumeUploading}>
                {resumeUploading ? 'Uploading...' : 'Submit Application'}
              </Button>
            </div>
          </form>
        )}
      </Modal>
    </div>
  );
}

// =========================================================================
// SERVICES PAGE
// =========================================================================
export function ServicesPage() {
  const { services, listings, capabilities, submitInquiry, userProfile, addToast, selectedCity, trackItemClick } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All Services');
  const [page, setPage] = useState(1);
  const [enquireSrv, setEnquireSrv] = useState<ServiceItem | null>(null);
  const [srvImgIdx, setSrvImgIdx] = useState(0);
  const [msg, setMsg] = useState('');

  const serviceCats = ['All Services', 'Home Services', 'Business Services', 'IT & Tech', 'Health & Wellness'];

  const filtered = useMemo(() => {
    return services.filter((s) => {
      if (!isPubliclyVisibleItem(s)) return false;
      if (selectedCity && selectedCity !== 'All Cities') {
        const parent = listings.find((l) => l.id === s.listingId);
        if (parent && parent.city.toLowerCase() !== selectedCity.toLowerCase()) return false;
      }
      if (query && !`${s.title} ${s.category} ${s.description}`.toLowerCase().includes(query.toLowerCase())) {
        return false;
      }
      if (catFilter !== 'All Services') {
        const key = catFilter.split(' ')[0].toLowerCase();
        if (!`${s.category} ${s.title} ${s.description}`.toLowerCase().includes(key)) return false;
      }
      return true;
    });
  }, [catFilter, listings, query, selectedCity, services]);

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const badgeLabels = ['Featured', 'Top Rated', 'Verified', 'Popular', 'Trending', 'Best Value'];

  return (
    <div className="pb-12">
      {/* 1. HERO WITH LEFT-FADING TECHNICIAN PHOTO */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EBE4DA]">
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[47%] xl:w-[49%] select-none" aria-hidden="true">
          <img
            src="/images/services-hero-tech.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_20%]"
          />
          <div className="absolute inset-y-0 left-0 w-28 xl:w-36 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/75 to-transparent" />

          {/* Floating "Local Help, Just a Click Away!" Badge */}
          <div className="bp-float-2 absolute left-3 top-8 rounded-2xl bg-white/95 backdrop-blur-md border border-white shadow-xl px-4 py-2.5 text-center -rotate-3">
            <p className="font-display font-extrabold text-xs text-[#13204F]">Local Help,</p>
            <p className="font-display font-bold text-[11px] text-[#F06B22]">Just a Click Away!</p>
          </div>
        </div>

        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FFE2C2]/45 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 w-[95%] mx-auto pt-3 pb-6 sm:pt-4 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Trusted Local Services' }]} />

          <div className="mt-2.5 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.08]">
              Trusted <span className="text-[#F06B22]">Local Services</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#4A5374] max-w-lg leading-relaxed">
              Find and book verified local service providers near you — quickly, easily and reliably.
            </p>

            {/* Pill Search Bar */}
            <div className="mt-4 max-w-xl">
              <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search for services (e.g. Plumbing, AC Repair...)"
                  aria-label="Search services"
                  className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                />
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Category Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {serviceCats.map((c) => {
                const active = catFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCatFilter(c);
                      setPage(1);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${active
                      ? 'bg-[#13204F] text-white shadow-sm'
                      : 'bg-white/90 hover:bg-white text-[#13204F] border border-[#EBE4DA]'
                      }`}
                  >
                    <Wrench className={`w-3 h-3 ${active ? 'text-[#F59E4B]' : 'text-[#F06B22]'}`} />
                    <span>{c}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="w-[95%] mx-auto space-y-6 mt-6">
        {/* 2. 3-COLUMN SERVICE CARDS */}
        {paginated.length === 0 ? (
          <EmptyState
            title="No services match your search"
            description="Try clearing your search or selecting All Services."
            actionLabel="Show all services"
            onAction={() => {
              setQuery('');
              setCatFilter('All Services');
              setPage(1);
            }}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {paginated.map((srv, idx) => {
              const listing = listings.find((l) => l.id === srv.listingId);
              const badge = badgeLabels[idx % badgeLabels.length];
              return (
                <Tilt3DCard key={srv.id} className="h-full">
                  <article
                    onClick={() => {
                      trackItemClick('services', srv.id);
                      setEnquireSrv(srv);
                      setSrvImgIdx(0);
                    }}
                    className="h-full rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.14)] overflow-hidden flex flex-col justify-between group cursor-pointer"
                  >
                    <div>
                      <div className="relative h-44 overflow-hidden">
                        <SafeImage
                          src={srv.image}
                          alt={srv.title}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0F1B44]/40 via-transparent to-transparent" />
                        <span
                          className={`absolute top-3 left-3 rounded-full px-3 py-1 text-[11px] font-bold shadow-md ${idx % 3 === 2
                            ? 'bg-[#E8F7EE] text-[#1E7E53]'
                            : idx % 3 === 0
                              ? 'bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white'
                              : 'bg-white/95 text-[#13204F]'
                            }`}
                        >
                          {badge}
                        </span>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            addToast('Saved service', `${srv.title} bookmarked.`, 'info');
                          }}
                          aria-label="Save service"
                          className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#13204F] hover:text-[#E2682B] flex items-center justify-center shadow-md cursor-pointer transition-transform hover:scale-110"
                        >
                          <Heart className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="p-4">
                        <h2 className="text-base font-display font-extrabold text-[#0F1B44] line-clamp-1">
                          {srv.title}
                        </h2>
                        <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5B6280]">
                          <span className="inline-flex items-center gap-1">
                            <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
                            <strong className="text-[#13204F]">4.8</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            <MapPin className="w-3 h-3 text-[#E2682B]" />
                            {listing?.city || 'Ahmedabad'}
                          </span>
                        </div>
                        <p className="mt-2 text-xs text-[#5B6280] leading-relaxed line-clamp-2">
                          {srv.description}
                        </p>
                      </div>
                    </div>

                    <div className="px-4 pb-4 pt-2.5 border-t border-[#F1F3F8] flex items-center justify-between gap-2">
                      <span className="text-sm font-mono-num font-extrabold text-[#13204F]">
                        {formatINR(srv.price)} <span className="text-[11px] font-normal text-[#5B6280]">onwards</span>
                      </span>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          trackItemClick('services', srv.id);
                          if (!capabilities.canSendInquiry) {
                            addToast('Sign in required', 'Sign in to send service inquiries.', 'info');
                            navigate('/signin');
                            return;
                          }
                          setEnquireSrv(srv);
                          setSrvImgIdx(0);
                        }}
                        className="bp-btn-sheen inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs font-bold px-4 py-1.5 shadow-sm cursor-pointer shrink-0"
                      >
                        <span>Book Now</span>
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </article>
                </Tilt3DCard>
              );
            })}
          </div>
        )}

        {/* 3. PAGINATION */}
        {filtered.length > 0 && (
          <div className="flex items-center gap-1.5 pt-1">
            <button
              type="button"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              aria-label="Previous page"
              className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPage(p)}
                className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer transition-colors ${page === p ? 'bg-[#13204F] text-white' : 'bg-white border border-[#EBE4DA] text-[#13204F]'
                  }`}
              >
                {p}
              </button>
            ))}
            <button
              type="button"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              aria-label="Next page"
              className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        )}

        {/* 4. BOTTOM DARK NAVY "NEED A SERVICE?" BANNER */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#0C1842] via-[#1B2F76] to-[#13204F] px-6 py-6 sm:px-8 text-white shadow-[0_22px_50px_-14px_rgba(12,24,66,0.45)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="bp-float-1 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-lg">
              <Wrench className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold">
                Need a Service? <span className="text-[#F7A942]">We&apos;ve Got You Covered!</span>
              </h3>
              <p className="text-xs sm:text-sm text-white/80">
                Connect with trusted local professionals and get the job done right.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/contact')}
            className="bp-btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs sm:text-sm font-bold px-6 py-3 shadow-lg cursor-pointer shrink-0"
          >
            <span>Post a Request</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Modal open={Boolean(enquireSrv)} onClose={() => setEnquireSrv(null)} title={enquireSrv?.title || ''} maxWidth="max-w-xl">
        {enquireSrv && (() => {
          const srvImgs = Array.from(new Set([enquireSrv.image, ...(enquireSrv.images || [])].filter(Boolean)));
          const mainSrvImg = srvImgs[srvImgIdx] || enquireSrv.image;
          return (
            <div className="space-y-4">
              {mainSrvImg && <SafeImage src={mainSrvImg} alt={enquireSrv.title} className="w-full h-52 rounded-2xl object-cover" />}
              {srvImgs.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {srvImgs.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setSrvImgIdx(idx)}
                      className={`shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 cursor-pointer ${idx === srvImgIdx ? 'border-[#E2682B]' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="orange">{enquireSrv.category}</Badge>
                <Badge variant="navy">{formatINR(enquireSrv.price)}</Badge>
                <Badge variant="neutral">{enquireSrv.duration}</Badge>
              </div>
              <p className="text-sm text-[#5B6280] leading-relaxed">{enquireSrv.description}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!capabilities.canSendInquiry) {
                    addToast('Sign in required', 'Sign in to send service inquiries.', 'info');
                    navigate('/signin');
                    return;
                  }
                  if (!msg.trim()) return;
                  submitInquiry({
                    listingId: enquireSrv.listingId,
                    subject: enquireSrv.title,
                    type: 'service',
                    customerName: `${userProfile.firstName} ${userProfile.lastName}`,
                    customerPhone: userProfile.phone,
                    message: msg.trim(),
                  });
                  setMsg('');
                  setEnquireSrv(null);
                }}
                className="space-y-3 pt-2 border-t border-[#EBE4DA]"
              >
                <Textarea label="Preferred timing & notes" value={msg} onChange={(e) => setMsg(e.target.value)} required placeholder="Share your preferred date and questions..." />
                <div className="flex justify-between items-center">
                  <Link to={getCompanyPathById(listings, enquireSrv.listingId)} className="text-xs font-bold text-[#E2682B] hover:underline">
                    Visit provider storefront &rarr;
                  </Link>
                  <div className="flex gap-2">
                    <Button variant="secondary" onClick={() => setEnquireSrv(null)}>Cancel</Button>
                    <Button type="submit" variant="primary">Send Inquiry</Button>
                  </div>
                </div>
              </form>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}

// =========================================================================
// PRODUCTS PAGE (Price Range + Sort + Detail Modal)
// =========================================================================
export function ProductsPage() {
  const { products, listings, capabilities, submitInquiry, userProfile, addToast, selectedCity, trackItemClick } = useApp();
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [catFilter, setCatFilter] = useState('All Products');
  const [cityFilter, setCityFilter] = useState(selectedCity === 'All Cities' ? 'All' : selectedCity);
  const [offersOnly, setOffersOnly] = useState(false);

  useEffect(() => {
    setCityFilter(selectedCity === 'All Cities' ? 'All' : selectedCity);
  }, [selectedCity]);
  const [maxPrice, setMaxPrice] = useState(6000);
  const [sort, setSort] = useState<'featured' | 'low' | 'high' | 'discount'>('featured');
  const [page, setPage] = useState(1);
  const [activeProd, setActiveProd] = useState<ProductItem | null>(null);
  const [prodImgIdx, setProdImgIdx] = useState(0);
  const [inqNote, setInqNote] = useState('');

  const productCats = ['All Products', 'Handmade', 'Fashion', 'Home & Living', 'Food & Beverages'];

  const filtered = useMemo(() => {
    return products
      .filter((p) => isPubliclyVisibleItem(p))
      .filter((p) => p.price <= maxPrice)
      .filter((p) => (cityFilter === 'All' ? true : p.city === cityFilter))
      .filter((p) => (offersOnly ? p.discountPercent > 0 : true))
      .filter((p) => {
        if (catFilter === 'All Products') return true;
        const key = catFilter.split(' ')[0].toLowerCase();
        return `${p.category} ${p.title} ${p.description}`.toLowerCase().includes(key);
      })
      .filter((p) => `${p.title} ${p.category} ${p.city}`.toLowerCase().includes(query.toLowerCase()))
      .sort((a, b) => {
        if (sort === 'low') return a.price - b.price;
        if (sort === 'high') return b.price - a.price;
        if (sort === 'discount') return b.discountPercent - a.discountPercent;
        return b.rating - a.rating;
      });
  }, [catFilter, cityFilter, maxPrice, offersOnly, products, query, sort]);

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const resetAll = () => {
    setQuery('');
    setCatFilter('All Products');
    setCityFilter('All');
    setOffersOnly(false);
    setMaxPrice(6000);
    setSort('featured');
    setPage(1);
  };

  return (
    <div className="pb-12">
      {/* 1. HERO WITH LEFT-FADING "SUPPORT LOCAL" BOUTIQUE PHOTO */}
      <section className="relative overflow-hidden bg-[#FFFBF6] border-b border-[#EBE4DA]">
        <div className="pointer-events-none hidden lg:block absolute inset-y-0 right-0 w-[47%] xl:w-[49%] select-none" aria-hidden="true">
          <img
            src="/images/products-hero-local.jpg"
            alt=""
            className="w-full h-full object-cover object-[center_25%]"
          />
          <div className="absolute inset-y-0 left-0 w-28 xl:w-36 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/75 to-transparent" />
        </div>

        <div className="pointer-events-none absolute -top-24 -left-24 w-96 h-96 rounded-full bg-[#FFE2C2]/45 blur-3xl" aria-hidden="true" />

        <div className="relative z-10 w-[95%] mx-auto pt-3 pb-6 sm:pt-4 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Shop Local Makers & Stores' }]} />

          <div className="mt-2.5 max-w-2xl">
            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.08]">
              Shop Local
              <span className="block text-[#F06B22]">Makers &amp; Stores</span>
            </h1>

            <p className="mt-2 text-xs sm:text-sm text-[#4A5374] max-w-lg leading-relaxed">
              Discover unique local products, handcrafted goods and support small businesses near you.
            </p>

            {/* Pill Search Bar */}
            <div className="mt-4 max-w-xl">
              <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                <input
                  value={query}
                  onChange={(e) => {
                    setQuery(e.target.value);
                    setPage(1);
                  }}
                  placeholder="Search products, crafts, or stores..."
                  aria-label="Search products"
                  className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                />
                <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                  <Search className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Category Pills */}
            <div className="mt-4 flex flex-wrap items-center gap-2">
              {productCats.map((c) => {
                const active = catFilter === c;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => {
                      setCatFilter(c);
                      setPage(1);
                    }}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${active
                      ? 'bg-[#13204F] text-white shadow-sm'
                      : 'bg-white/90 hover:bg-white text-[#13204F] border border-[#EBE4DA]'
                      }`}
                  >
                    {c}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <div className="w-[95%] mx-auto space-y-6 mt-6">
        {/* 2. TOOLBAR + FILTER SIDEBAR + 3-COLUMN PRODUCT GRID */}
        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full bg-white border border-[#EBE4DA] px-4 py-2 text-xs font-bold text-[#13204F] shadow-xs">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#F06B22]" />
            <span>Filter &amp; Sort ({filtered.length})</span>
          </span>

          <div className="w-48">
            <Select
              aria-label="Sort products"
              value={sort}
              onChange={(e) => setSort(e.target.value as typeof sort)}
              options={[
                { label: 'Featured First', value: 'featured' },
                { label: 'Price: Low to High', value: 'low' },
                { label: 'Price: High to Low', value: 'high' },
                { label: 'Biggest Discount', value: 'discount' },
              ]}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Left Filter Sidebar */}
          <aside className="lg:col-span-3 space-y-4">
            <div className="rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_42px_-14px_rgba(19,32,79,0.14)] p-5 space-y-5">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-2 text-sm font-display font-extrabold text-[#0F1B44]">
                  <SlidersHorizontal className="w-4 h-4 text-[#F58220]" />
                  <span>Filter Products</span>
                </span>
                <button
                  type="button"
                  onClick={resetAll}
                  className="text-xs font-bold text-[#F06B22] hover:underline cursor-pointer"
                >
                  Reset All
                </button>
              </div>

              {/* Category Chips */}
              <div>
                <p className="text-xs font-bold text-[#13204F] mb-2">Category</p>
                <div className="flex flex-wrap gap-1.5">
                  {productCats.map((c) => (
                    <Chip
                      key={c}
                      active={catFilter === c}
                      onClick={() => {
                        setCatFilter(c);
                        setPage(1);
                      }}
                    >
                      {c === 'All Products' ? 'All' : c}
                    </Chip>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div>
                <div className="flex justify-between text-xs font-bold text-[#13204F] mb-1.5">
                  <span>Price Range</span>
                  <span className="font-mono-num text-[#E2682B]">{formatINR(maxPrice)}</span>
                </div>
                <input
                  type="range"
                  min={500}
                  max={6000}
                  step={250}
                  value={maxPrice}
                  onChange={(e) => {
                    setMaxPrice(Number(e.target.value));
                    setPage(1);
                  }}
                  aria-label="Maximum product price"
                  className="w-full accent-[#E2682B]"
                />
                <div className="flex justify-between text-[10px] text-[#5B6280] mt-1">
                  <span>₹0</span>
                  <span>₹6,000+</span>
                </div>
              </div>

              {/* Location */}
              <div>
                <p className="text-xs font-bold text-[#13204F] mb-1.5">Location</p>
                <Select
                  aria-label="Filter by city"
                  value={cityFilter}
                  onChange={(e) => {
                    setCityFilter(e.target.value);
                    setPage(1);
                  }}
                  options={[
                    { label: 'All Locations', value: 'All' },
                    { label: 'Ahmedabad', value: 'Ahmedabad' },
                    { label: 'Vadodara', value: 'Vadodara' },
                    { label: 'Gandhinagar', value: 'Gandhinagar' },
                    { label: 'Jaipur', value: 'Jaipur' },
                    { label: 'Calangute', value: 'Calangute' },
                  ]}
                />
              </div>

              {/* Offers Only */}
              <label className="flex items-center gap-2 text-xs font-semibold text-[#13204F] cursor-pointer">
                <input
                  type="checkbox"
                  checked={offersOnly}
                  onChange={(e) => {
                    setOffersOnly(e.target.checked);
                    setPage(1);
                  }}
                  className="rounded accent-[#E2682B]"
                />
                <span>Offers Only</span>
              </label>
            </div>

            {/* Support Local Business Promo Card */}
            <div className="rounded-[24px] bg-gradient-to-br from-[#FFF4EA] to-[#EEF2FC] border border-white shadow-[0_16px_36px_-14px_rgba(19,32,79,0.14)] p-5 text-center">
              <div className="w-12 h-12 rounded-2xl bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center mx-auto shadow-md mb-2.5">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h3 className="text-sm font-display font-extrabold text-[#0F1B44]">Support Local Business</h3>
              <p className="mt-1 text-xs text-[#5B6280]">Shop local, grow local!</p>
              <button
                type="button"
                onClick={() => navigate('/listings')}
                className="bp-btn-sheen mt-3.5 w-full inline-flex items-center justify-center gap-1.5 rounded-full bg-[#13204F] hover:bg-[#1E3170] text-white text-xs font-bold py-2.5 shadow-md cursor-pointer"
              >
                <span>Explore More</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            </div>
          </aside>

          {/* Right 3-Column Product Cards */}
          <div className="lg:col-span-9 space-y-5">
            {paginated.length === 0 ? (
              <EmptyState
                title="No products in this range"
                description="Increase the price range or clear your search filter."
                actionLabel="Reset filters"
                onAction={resetAll}
              />
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5">
                {paginated.map((p) => (
                  <Tilt3DCard key={p.id} className="h-full">
                    <article
                      onClick={() => {
                        setActiveProd(p);
                        setProdImgIdx(0);
                      }}
                      className="h-full rounded-[24px] bg-white/95 backdrop-blur-xl border border-white shadow-[0_18px_40px_-14px_rgba(19,32,79,0.14)] overflow-hidden flex flex-col justify-between group cursor-pointer"
                    >
                      <div>
                        <div
                          onClick={() => {
                            trackItemClick('products', p.id);
                            setActiveProd(p);
                          }}
                          className="relative w-full h-40 overflow-hidden block"
                        >
                          <SafeImage
                            src={p.images[0]}
                            alt={p.title}
                            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                          />
                          <span className="absolute top-3 left-3 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-[11px] font-bold px-2.5 py-1 shadow-md">
                            {p.discountPercent}% OFF
                          </span>
                          <span className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/90 text-[#13204F] flex items-center justify-center shadow-md">
                            <Heart className="w-4 h-4" />
                          </span>
                        </div>

                        <div className="p-4">
                          <h2 className="text-sm sm:text-base font-display font-extrabold text-[#0F1B44] line-clamp-1">
                            {p.title}
                          </h2>
                          <div className="mt-1.5 flex items-center justify-between text-[11px] font-semibold text-[#5B6280]">
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
                              <strong className="text-[#13204F]">{p.rating}</strong>
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-[#E2682B]" />
                              {p.city}
                            </span>
                          </div>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            <span className="rounded-md bg-[#F4F6FB] text-[#4A5374] px-2 py-0.5 text-[10px] font-semibold">
                              {p.category}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="px-4 pb-4 pt-2.5 border-t border-[#F1F3F8] flex items-center justify-between gap-2">
                        <div className="flex items-baseline gap-1.5 tabular-nums">
                          <span className="text-base font-mono-num font-extrabold text-[#13204F]">
                            {formatINR(p.price)}
                          </span>
                          <span className="text-xs line-through text-[#8E94AC]">
                            {formatINR(p.originalPrice)}
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={() => {
                            trackItemClick('products', p.id);
                            setActiveProd(p);
                          }}
                          className="bp-btn-sheen inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs font-bold px-3.5 py-1.5 shadow-sm cursor-pointer shrink-0"
                        >
                          <span>View Details</span>
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </article>
                  </Tilt3DCard>
                ))}
              </div>
            )}

            {/* Pagination */}
            {filtered.length > 0 && (
              <div className="flex items-center justify-center gap-1.5 pt-2">
                <button
                  type="button"
                  disabled={page <= 1}
                  onClick={() => setPage((p) => Math.max(1, p - 1))}
                  aria-label="Previous page"
                  className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ChevronLeft className="w-4 h-4" />
                </button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((p) => (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setPage(p)}
                    className={`w-8 h-8 rounded-full text-xs font-bold cursor-pointer transition-colors ${page === p ? 'bg-[#13204F] text-white' : 'bg-white border border-[#EBE4DA] text-[#13204F]'
                      }`}
                  >
                    {p}
                  </button>
                ))}
                <button
                  type="button"
                  disabled={page >= totalPages}
                  onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                  aria-label="Next page"
                  className="w-8 h-8 rounded-full bg-white border border-[#EBE4DA] text-[#13204F] disabled:opacity-40 flex items-center justify-center cursor-pointer"
                >
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            )}
          </div>
        </div>

        {/* 3. BOTTOM DARK NAVY "FIND LOCAL. SHOP LOCAL. GROW TOGETHER." BANNER */}
        <div className="relative overflow-hidden rounded-[26px] bg-gradient-to-r from-[#0C1842] via-[#1B2F76] to-[#13204F] px-6 py-6 sm:px-8 text-white shadow-[0_22px_50px_-14px_rgba(12,24,66,0.45)] flex flex-col md:flex-row items-center justify-between gap-5">
          <div className="flex items-center gap-4">
            <div className="bp-float-1 w-14 h-14 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-lg">
              <ShoppingBag className="w-7 h-7" />
            </div>
            <div>
              <h3 className="text-xl sm:text-2xl font-display font-extrabold">
                Find Local. Shop Local. <span className="text-[#F7A942]">Grow Together.</span>
              </h3>
              <p className="text-xs sm:text-sm text-white/80">
                Support local businesses and be a part of a stronger community.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => navigate('/listings')}
            className="bp-btn-sheen inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] text-white text-xs sm:text-sm font-bold px-6 py-3 shadow-lg cursor-pointer shrink-0"
          >
            <span>Explore More Stores</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </div>

      <Modal open={Boolean(activeProd)} onClose={() => setActiveProd(null)} title={activeProd?.title || ''} maxWidth="max-w-xl">
        {activeProd && (() => {
          const prodImgs = (activeProd.images || []).filter(Boolean);
          const mainProdImg = prodImgs[prodImgIdx] || prodImgs[0];
          return (
            <div className="space-y-4">
              <SafeImage src={mainProdImg} alt={activeProd.title} className="w-full h-56 rounded-2xl object-cover" />
              {prodImgs.length > 1 && (
                <div className="flex items-center gap-2 overflow-x-auto pb-1 no-scrollbar">
                  {prodImgs.map((url, idx) => (
                    <button
                      key={`${url}-${idx}`}
                      type="button"
                      onClick={() => setProdImgIdx(idx)}
                      className={`shrink-0 w-16 h-12 rounded-xl overflow-hidden border-2 cursor-pointer ${idx === prodImgIdx ? 'border-[#E2682B]' : 'border-transparent opacity-70 hover:opacity-100'
                        }`}
                    >
                      <img src={url} alt="" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-baseline gap-2 tabular-nums">
                  <span className="text-2xl font-mono-num font-bold text-[#1E2A5E]">{formatINR(activeProd.price)}</span>
                  <span className="text-sm line-through text-[#8E94AC]">{formatINR(activeProd.originalPrice)}</span>
                  <Badge variant="success">{activeProd.discountPercent}% OFF</Badge>
                </div>
                <div className="flex items-center gap-1.5">
                  <Badge variant="navy">{activeProd.category}</Badge>
                  <Badge variant={activeProd.inStock ? 'success' : 'warning'}>{activeProd.inStock ? 'In Stock' : 'Out of Stock'}</Badge>
                </div>
              </div>
              <p className="text-sm text-[#5B6280] leading-relaxed">{activeProd.description}</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!capabilities.canSendInquiry) {
                    addToast('Sign in required', 'Sign in to send product inquiries.', 'info');
                    navigate('/signin');
                    return;
                  }
                  submitInquiry({
                    listingId: activeProd.listingId,
                    subject: `Product inquiry: ${activeProd.title}`,
                    type: 'product',
                    customerName: `${userProfile.firstName} ${userProfile.lastName}`,
                    customerPhone: userProfile.phone,
                    message: inqNote.trim() || `Interested in purchasing ${activeProd.title}.`,
                  });
                  setInqNote('');
                  setActiveProd(null);
                }}
                className="space-y-3 pt-2 border-t border-[#EBE4DA]"
              >
                <Textarea label="Message to seller" value={inqNote} onChange={(e) => setInqNote(e.target.value)} placeholder="Ask about stock, delivery, or bulk orders..." />
                <div className="flex justify-between items-center">
                  <Link to={getCompanyPathById(listings, activeProd.listingId)} className="text-xs font-semibold text-[#E2682B] hover:underline">
                    Visit seller profile &rarr;
                  </Link>
                  <Button type="submit" variant="primary">Send Product Inquiry</Button>
                </div>
              </form>
            </div>
          );
        })()}
      </Modal>
    </div>
  );
}
