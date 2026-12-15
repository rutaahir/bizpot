import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  ArrowRight,
  BellPlus,
  Briefcase,
  Filter,
  Grid,
  LayoutGrid,
  List,
  Map as MapIcon,
  MapPin,
  Search,
  ShoppingBag,
  SlidersHorizontal,
  Sparkles,
  Star,
  Store,
  Tag,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { MEDIA } from '../../data/media';
import { filterListings } from '../../utils/bizpotRules';
import {
  Badge,
  Breadcrumb,
  Button,
  CategoryIcon,
  Checkbox,
  Chip,
  Input,
  Pagination,
  Select,
  Skeleton,
} from '../../components/ui/Primitives';
import { Drawer, EmptyState, Modal, SafeImage } from '../../components/ui/Overlays';
import { ListingCard } from '../../components/ui/ListingCard';
import { Tilt3DCard } from '../../components/motion/MotionPrimitives';

// =========================================================================
// 2. CATEGORIES PAGE
// =========================================================================
const CATEGORY_3D_IMAGE: Record<string, string> = {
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

const CATEGORY_GROUPS: Record<string, string[]> = {
  all: [],
  popular: ['cat-restaurants', 'cat-beauty', 'cat-shopping', 'cat-events', 'cat-health', 'cat-tech'],
  business: ['cat-professional', 'cat-real-estate', 'cat-tech', 'cat-education'],
  lifestyle: ['cat-restaurants', 'cat-beauty', 'cat-shopping', 'cat-events', 'cat-travel'],
  services: ['cat-home-services', 'cat-health', 'cat-automotive', 'cat-professional'],
};

export function CategoriesPage() {
  const { categories, listings, selectedCity } = useApp();
  const [search, setSearch] = useState('');
  const [group, setGroup] = useState<'all' | 'popular' | 'business' | 'lifestyle' | 'services'>('all');

  const visible = useMemo(() => {
    return categories
      .filter((c) => c.active)
      .filter((c) => group === 'all' || CATEGORY_GROUPS[group].includes(c.id))
      .filter(
        (c) =>
          c.name.toLowerCase().includes(search.toLowerCase()) ||
          c.description.toLowerCase().includes(search.toLowerCase())
      );
  }, [categories, group, search]);

  const filterTabs = [
    { id: 'all' as const, label: 'All Categories', icon: LayoutGrid },
    { id: 'popular' as const, label: 'Popular', icon: Star },
    { id: 'business' as const, label: 'Business', icon: Briefcase },
    { id: 'lifestyle' as const, label: 'Lifestyle', icon: Sparkles },
    { id: 'services' as const, label: 'Services', icon: Wrench },
  ];

  return (
    <div>
      {/* Hero Banner with 3D City Showcase, Search & Filter Pills */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EDF2FC] via-[#FFFBF6] to-[#FFF1E2] border-b border-[#EBE4DA]">
        {/* Animated Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <div className="bp-aurora-1 absolute -top-24 -left-20 w-[420px] h-[420px] rounded-full bg-[#DCE6FF]/60 blur-3xl" />
          <div className="bp-aurora-2 absolute -top-20 -right-20 w-[440px] h-[440px] rounded-full bg-[#FFE2C2]/50 blur-3xl" />
          <div className="hidden md:block bp-dot-grid absolute top-14 left-6 w-28 h-20 opacity-40" />
          <div className="hidden md:block bp-dot-grid absolute bottom-12 right-8 w-28 h-20 opacity-40" />

          {/* Sweeping Bottom-Right Wave Ribbon */}
          <svg viewBox="0 0 520 180" className="bp-wave-drift absolute -bottom-6 -right-14 w-[300px] sm:w-[420px] h-auto">
            <path d="M520,60 C410,115 310,155 150,145 C80,140 35,160 0,180 L520,180 Z" fill="#F58220" fillOpacity="0.45" />
            <path d="M520,110 C430,145 350,168 240,180 L520,180 Z" fill="#0D1B4C" />
          </svg>
        </div>

        <div className="relative z-10 w-[95%] mx-auto pt-2.5 pb-6 sm:pt-3 sm:pb-7">
          {/* Top Row: Pill Centered + Breadcrumb Right (Zero Extra Top Space) */}
          <div className="relative flex flex-col sm:flex-row items-center justify-center gap-2">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/95 backdrop-blur-md border border-[#EBE4DA] shadow-[0_6px_20px_-6px_rgba(19,32,79,0.14)] px-3.5 py-1 text-xs font-bold text-[#13204F]">
              <Star className="w-3.5 h-3.5 fill-[#F2B33D] text-[#F2B33D]" />
              <span>Explore {categories.length}+ Categories</span>
            </div>
            <div className="sm:absolute sm:right-0">
              <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'Categories' }]} />
            </div>
          </div>

          <div className="mt-2 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Left Floating 3D Orbital City + Storefront Showcase */}
            <div className="hidden lg:flex lg:col-span-3 items-center justify-center relative">
              <div className="relative flex items-center justify-center w-64 h-44">
                {/* Glowing Golden & Navy Orbital Halo */}
                <div className="absolute inset-x-4 bottom-2 h-14 rounded-full bg-gradient-to-r from-[#13204F]/20 via-[#F58220]/30 to-[#F2B33D]/25 blur-xl" />
                <div className="absolute inset-x-6 bottom-4 h-10 rounded-full border border-[#F58220]/40 shadow-[0_0_24px_rgba(245,130,32,0.35)]" />

                <img
                  src="/images/listings-storefront-3d.png"
                  alt="BizPot 3D Neighborhood City and Storefront"
                  className="bp-float-1 relative w-60 h-44 object-contain drop-shadow-[0_18px_26px_rgba(19,32,79,0.26)]"
                />

                {/* Floating 3D Orange Shopping Bag */}
                <div className="bp-float-2 absolute top-1 left-2 w-10 h-10 rounded-2xl bg-gradient-to-br from-[#F7A942] to-[#E25A1D] text-white shadow-lg border border-white/60 flex items-center justify-center -rotate-6">
                  <ShoppingBag className="w-4 h-4" />
                </div>

                {/* Floating 3D Royal-Blue Tag Badge */}
                <div className="bp-float-3 absolute bottom-5 right-1 w-9 h-9 rounded-xl bg-gradient-to-br from-[#1E3278] to-[#13204F] text-[#F7A942] shadow-lg border border-white/40 flex items-center justify-center rotate-6">
                  <Tag className="w-4 h-4" />
                </div>
              </div>
            </div>

            {/* Center Heading, Search & Filter Pills */}
            <div className="lg:col-span-6 text-center">
              <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.06]">
                Explore Neighborhood
                <span className="block text-[#F06B22] mt-0.5">Categories</span>
              </h1>

              <p className="mt-2 text-xs sm:text-sm text-[#4A5374] max-w-xl mx-auto leading-relaxed">
                From dining &amp; shopping to services &amp; more — find exactly what you need in your locality with ease.
              </p>

              {/* Pill Search Bar */}
              <div className="mt-3.5 max-w-xl mx-auto">
                <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_14px_34px_-12px_rgba(19,32,79,0.16)] transition-all">
                  <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                  <input
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search categories (e.g. Beauty, Tech, Travel...)"
                    aria-label="Search categories"
                    className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                  />
                  {search && (
                    <button
                      type="button"
                      onClick={() => setSearch('')}
                      aria-label="Clear search"
                      className="mr-1.5 text-[#8E94AC] hover:text-[#13204F] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <Search className="w-4 h-4" />
                  </span>
                </div>
              </div>

              {/* Interactive Filter Pills */}
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                {filterTabs.map((tab) => {
                  const Icon = tab.icon;
                  const active = group === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setGroup(tab.id)}
                      className={`relative inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold transition-all cursor-pointer ${
                        active
                          ? 'text-white shadow-[0_8px_20px_-6px_rgba(245,130,32,0.6)]'
                          : 'bg-white/90 hover:bg-white text-[#13204F] border border-[#EBE4DA] shadow-xs'
                      }`}
                    >
                      {active && (
                        <motion.span
                          layoutId="cat-filter-pill"
                          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                          className="absolute inset-0 rounded-full bg-gradient-to-r from-[#F58220] to-[#E25A1D] -z-10"
                        />
                      )}
                      <Icon className={`w-3.5 h-3.5 ${active ? 'text-white' : 'text-[#F58220]'}`} />
                      <span>{tab.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Right Accent Callout */}
            <div className="hidden lg:flex lg:col-span-3 flex-col items-end justify-center">
              <div className="bp-float-2 rounded-2xl bg-white/85 backdrop-blur-md border border-white shadow-lg px-4 py-3 text-right -rotate-3">
                <p className="font-display font-extrabold text-sm text-[#1E3278]">Discover</p>
                <p className="font-display font-bold text-xs text-[#F58220]">Local Excellence</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Full-Width 3-Column Horizontal 3D Category Cards (No Sidebar) */}
      <section className="w-[95%] mx-auto py-10 sm:py-12">
        {visible.length === 0 ? (
          <EmptyState
            title="No matching categories"
            description="Try clearing your search or filter to explore all 12 BizPot categories."
            actionLabel="Show all categories"
            onAction={() => {
              setSearch('');
              setGroup('all');
            }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {visible.map((cat, idx) => {
              const count = listings.filter((l) => l.categoryId === cat.id && l.status === 'approved').length;
              const img3d = CATEGORY_3D_IMAGE[cat.id];
              return (
                <motion.div
                  key={cat.id}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.35, delay: idx * 0.03 }}
                >
                  <Tilt3DCard className="h-full">
                    <Link
                      to={`/categories/${cat.slug}`}
                      className="relative h-full rounded-[24px] bg-white/92 backdrop-blur-xl border border-white hover:border-[#F58220]/40 shadow-[0_18px_42px_-14px_rgba(19,32,79,0.14)] hover:shadow-[0_24px_54px_-14px_rgba(245,130,32,0.24)] p-4 sm:p-5 flex items-center gap-4 transition-all duration-300 group"
                    >
                      {/* Top-Right Listings Count Pill */}
                      <span className="absolute top-3.5 right-3.5 rounded-full bg-[#F4F6FB] border border-[#E5EAF5] px-2.5 py-0.5 text-[11px] font-bold text-[#13204F] tabular-nums">
                        {count} {count === 1 ? 'listing' : 'listings'}
                      </span>

                      {/* Left 3D Transparent Icon */}
                      <div className="relative w-20 h-20 sm:w-22 sm:h-22 rounded-2xl bg-gradient-to-br from-[#FFF6EE] to-[#F3F6FD] flex items-center justify-center shrink-0 p-2 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-2">
                        {img3d ? (
                          <img
                            src={img3d}
                            alt={cat.name}
                            className="w-full h-full object-contain drop-shadow-[0_10px_14px_rgba(19,32,79,0.18)]"
                          />
                        ) : (
                          <CategoryIcon name={cat.iconName} className="w-8 h-8 text-[#13204F]" />
                        )}
                      </div>

                      {/* Middle Title & Description */}
                      <div className="min-w-0 flex-1 pr-6 pt-3">
                        <h2 className="text-base sm:text-lg font-display font-extrabold text-[#0F1B44] group-hover:text-[#E25A1D] transition-colors truncate">
                          {cat.name}
                        </h2>
                        <p className="mt-1 text-xs text-[#5B6280] leading-relaxed line-clamp-2">
                          {cat.description}
                        </p>
                      </div>

                      {/* Bottom-Right Arrow Circle */}
                      <span className="self-end w-8 h-8 rounded-full bg-[#FFF3E6] group-hover:bg-gradient-to-br group-hover:from-[#F58220] group-hover:to-[#E25A1D] text-[#E2682B] group-hover:text-white flex items-center justify-center shrink-0 shadow-xs transition-all group-hover:translate-x-0.5">
                        <ArrowRight className="w-4 h-4" />
                      </span>
                    </Link>
                  </Tilt3DCard>
                </motion.div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

// =========================================================================
// 3. CATEGORY DETAIL PAGE
// =========================================================================
export function CategoryDetailPage() {
  const { slug } = useParams();
  const { categories, listings, selectedCity } = useApp();
  const navigate = useNavigate();
  const [cityFilter, setCityFilter] = useState(selectedCity || 'All Cities');
  useEffect(() => {
    setCityFilter(selectedCity || 'All Cities');
  }, [selectedCity]);
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'reviews' | 'distance'>('recommended');

  const category = categories.find((c) => c.slug === slug);

  const items = useMemo(() => {
    if (!category) return [];
    return filterListings(
      listings.filter((l) => l.status === 'approved'),
      {
        categoryId: category.id,
        city: cityFilter,
        sortBy,
      }
    );
  }, [category, cityFilter, listings, sortBy]);

  if (!category) {
    return (
      <div className="w-[95%] mx-auto py-16">
        <EmptyState
          title="Category not found"
          description="We could not locate that category. Browse all active BizPot categories instead."
          actionLabel="View Categories"
          onAction={() => navigate('/categories')}
        />
      </div>
    );
  }

  return (
    <div>
      {/* Category Hero */}
      <section className="bp-mesh-bg border-b border-[#EBE4DA]">
        <div className="w-[95%] mx-auto py-10 sm:py-14">
          <Breadcrumb
            items={[
              { label: 'Home', to: '/' },
              { label: 'Categories', to: '/categories' },
              { label: category.name },
            ]}
          />
          <div className="mt-5 grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
            <div className="lg:col-span-8">
              <div className="inline-flex items-center gap-3 mb-3">
                <span
                  style={{ backgroundColor: category.bgTint, color: category.color }}
                  className="w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm"
                >
                  <CategoryIcon name={category.iconName} className="w-6 h-6" />
                </span>
                <span className="text-xs font-semibold text-[#E2682B]">Verified Local Directory</span>
              </div>
              <h1 className="text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">
                {category.name}
              </h1>
              <p className="mt-2.5 text-sm sm:text-base text-[#5B6280] max-w-2xl leading-relaxed">
                {category.description}
              </p>
            </div>
            {/* "In this category" stat card */}
            <div className="lg:col-span-4 bp-card rounded-[24px] p-5 flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#5B6280]">In this category</p>
                <p className="text-3xl font-display font-extrabold text-[#1E2A5E] mt-1 tabular-nums">
                  {items.length}
                </p>
                <p className="text-xs text-[#3E9B6B] font-medium mt-0.5">Active verified listings</p>
              </div>
              <Button variant="primary" size="sm" onClick={() => navigate('/add-listing')}>
                List yours
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Controls + Grid */}
      <section className="w-[95%] mx-auto py-10">
        <div className="flex flex-wrap items-center justify-between gap-3 mb-7">
          <div className="flex flex-wrap items-center gap-2">
            {['All Cities', selectedCity, 'Ahmedabad', 'Gandhinagar', 'Vadodara', 'Calangute']
              .filter((v, idx, arr) => arr.indexOf(v) === idx)
              .map((c) => (
                <Chip key={c} active={cityFilter === c} onClick={() => setCityFilter(c)}>
                  {c}
                </Chip>
              ))}
          </div>
          <div className="w-48">
            <Select
              aria-label="Sort category listings"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
              options={[
                { label: 'Recommended', value: 'recommended' },
                { label: 'Highest Rated', value: 'rating' },
                { label: 'Most Reviewed', value: 'reviews' },
                { label: 'Nearest First', value: 'distance' },
              ]}
            />
          </div>
        </div>

        {items.length === 0 ? (
          <EmptyState
            title={`No ${category.name} listings in ${cityFilter}`}
            description="Switch to All Cities or browse nearby neighborhoods to find verified providers."
            actionLabel="Show All Cities"
            onAction={() => setCityFilter('All Cities')}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {items.map((l) => (
              <ListingCard key={l.id} listing={l} />
            ))}
          </div>
        )}

        {/* Local Guide FAQ Cards */}
        <div className="mt-16 pt-12 border-t border-[#EBE4DA]">
          <p className="text-xs font-semibold text-[#E2682B]">Local guide</p>
          <h2 className="mt-1 text-2xl font-display font-bold text-[#1E2A5E]">
            Helpful tips for choosing {category.name.toLowerCase()}
          </h2>
          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-5">
            {[
              {
                q: 'How do I choose the best provider?',
                a: 'Check the green Verified badge, read recent neighborhood reviews with photos, and use BizPot Compare to inspect ratings, pricing tiers, and working hours side by side.',
              },
              {
                q: 'Can vendors offer deals?',
                a: 'Yes! Many listings publish exclusive weekend offers, promo codes, and seasonal combo packages directly on their BizPot profile and in our Offers hub.',
              },
              {
                q: 'Is BizPot free for users?',
                a: 'Always 100% free. Browse profiles, read all customer reviews, bookmark favorites, send inquiries, and apply for jobs with zero charges.',
              },
            ].map((card) => (
              <div key={card.q} className="bp-card rounded-[22px] p-6">
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{card.q}</h3>
                <p className="mt-2 text-xs text-[#5B6280] leading-relaxed">{card.a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}

// =========================================================================
// 4. ALL LISTINGS PAGE (Grid / List / Map + Filters + Mobile Sheet + Save Alert)
// =========================================================================
export function ListingsPage() {
  const { listings, categories, cities, addSavedAlert, selectedCity } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();

  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [city, setCity] = useState(searchParams.get('city') || selectedCity || 'All Cities');
  useEffect(() => {
    const paramCity = searchParams.get('city');
    if (!paramCity) {
      setCity(selectedCity || 'All Cities');
    }
  }, [selectedCity, searchParams]);
  const [categoryId, setCategoryId] = useState(searchParams.get('category') || 'all');
  const [minRating, setMinRating] = useState<number>(0);
  const [premiumOnly, setPremiumOnly] = useState(false);
  const [verifiedOnly, setVerifiedOnly] = useState(false);
  const [sortBy, setSortBy] = useState<'recommended' | 'rating' | 'reviews' | 'distance'>('recommended');
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'map'>('grid');
  const [page, setPage] = useState(1);
  const [mobileFilterOpen, setMobileFilterOpen] = useState(false);
  const [alertModalOpen, setAlertModalOpen] = useState(false);
  const [alertName, setAlertName] = useState('');
  const [alertFreq, setAlertFreq] = useState<'Instant' | 'Daily' | 'Weekly'>('Weekly');
  const [isLoadingSim, setIsLoadingSim] = useState(false);
  const [activePinId, setActivePinId] = useState<string | null>(null);

  const approvedListings = useMemo(() => listings.filter((l) => l.status === 'approved'), [listings]);

  const filtered = useMemo(
    () =>
      filterListings(approvedListings, {
        query,
        city,
        categoryId,
        minRating,
        premiumOnly,
        verifiedOnly,
        sortBy,
      }),
    [approvedListings, categoryId, city, minRating, premiumOnly, query, sortBy, verifiedOnly]
  );

  const pageSize = 9;
  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const triggerFilterPulse = () => {
    setPage(1);
    setIsLoadingSim(true);
    setTimeout(() => setIsLoadingSim(false), 180);
  };

  const clearFilters = () => {
    setQuery('');
    setCity('All Cities');
    setCategoryId('all');
    setMinRating(0);
    setPremiumOnly(false);
    setVerifiedOnly(false);
    setSortBy('recommended');
    setSearchParams({});
    setPage(1);
  };

  const cityCounts = useMemo(() => {
    const map: Record<string, number> = {};
    approvedListings.forEach((l) => {
      map[l.city] = (map[l.city] || 0) + 1;
    });
    return map;
  }, [approvedListings]);

  const filterPanelBody = (
    <div className="space-y-6">
      {/* City List with counts & View City Page */}
      <div>
        <div className="flex items-center justify-between mb-2.5">
          <h3 className="text-xs font-display font-bold text-[#1E2A5E]">City</h3>
          {city !== 'All Cities' && (
            <Link
              to={`/city/${city.toLowerCase()}`}
              className="text-[11px] font-semibold text-[#E2682B] hover:underline"
            >
              View city page &rarr;
            </Link>
          )}
        </div>
        <div className="space-y-1 max-h-52 overflow-y-auto pr-1">
          <button
            type="button"
            onClick={() => {
              setCity('All Cities');
              triggerFilterPulse();
            }}
            className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer ${
              city === 'All Cities' ? 'bg-[#1E2A5E] text-white font-semibold' : 'hover:bg-[#FFF3E6] text-[#1B2140]'
            }`}
          >
            <span>All Cities</span>
            <span className="tabular-nums opacity-80">{approvedListings.length}</span>
          </button>
          {cities.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => {
                setCity(c.name);
                triggerFilterPulse();
              }}
              className={`w-full flex items-center justify-between px-3 py-2 rounded-xl text-xs cursor-pointer ${
                city === c.name ? 'bg-[#1E2A5E] text-white font-semibold' : 'hover:bg-[#FFF3E6] text-[#1B2140]'
              }`}
            >
              <span>{c.name}</span>
              <span className="tabular-nums opacity-80">{cityCounts[c.name] || 0}</span>
            </button>
          ))}
        </div>
      </div>

      {/* Minimum Rating */}
      <div className="pt-4 border-t border-[#EBE4DA]">
        <h3 className="text-xs font-display font-bold text-[#1E2A5E] mb-2.5">Minimum Rating</h3>
        <div className="flex flex-wrap gap-1.5">
          {[0, 4, 4.5, 4.8].map((r) => (
            <Chip
              key={r}
              active={minRating === r}
              onClick={() => {
                setMinRating(r);
                triggerFilterPulse();
              }}
            >
              {r === 0 ? 'Any' : `${r}+ ★`}
            </Chip>
          ))}
        </div>
      </div>

      {/* Trust & Placement Flags */}
      <div className="pt-4 border-t border-[#EBE4DA] space-y-3">
        <h3 className="text-xs font-display font-bold text-[#1E2A5E]">Quality Filters</h3>
        <Checkbox
          checked={verifiedOnly}
          onChange={(v) => {
            setVerifiedOnly(v);
            triggerFilterPulse();
          }}
          label="Verified vendors only"
        />
        <Checkbox
          checked={premiumOnly}
          onChange={(v) => {
            setPremiumOnly(v);
            triggerFilterPulse();
          }}
          label="Premium spotlight only"
        />
      </div>

      {/* Category Chips */}
      <div className="pt-4 border-t border-[#EBE4DA]">
        <h3 className="text-xs font-display font-bold text-[#1E2A5E] mb-2.5">Categories</h3>
        <div className="flex flex-wrap gap-1.5">
          <Chip
            active={categoryId === 'all'}
            onClick={() => {
              setCategoryId('all');
              triggerFilterPulse();
            }}
          >
            All
          </Chip>
          {categories.map((cat) => (
            <Chip
              key={cat.id}
              active={categoryId === cat.id}
              onClick={() => {
                setCategoryId(cat.id);
                triggerFilterPulse();
              }}
            >
              {cat.name}
            </Chip>
          ))}
        </div>
      </div>

      <Button variant="secondary" size="sm" className="w-full" onClick={clearFilters}>
        Clear all filters
      </Button>
    </div>
  );

  const selectedMapListing =
    filtered.find((l) => l.id === activePinId) || filtered[0] || null;

  return (
    <div>
      {/* Compact, Impressive 3D Header with Pill Search & Stat Chips */}
      <section className="relative overflow-hidden bg-gradient-to-br from-[#EDF2FC] via-[#FFFBF6] to-[#FFF1E2] border-b border-[#EBE4DA]">
        {/* Animated Background Effects */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <div className="bp-aurora-1 absolute -top-24 -left-20 w-[380px] h-[380px] rounded-full bg-[#DCE6FF]/60 blur-3xl" />
          <div className="bp-aurora-2 absolute -top-20 right-0 w-[420px] h-[420px] rounded-full bg-[#FFE2C2]/50 blur-3xl" />
          <div className="hidden md:block bp-dot-grid absolute top-8 left-6 w-24 h-16 opacity-35" />

          {/* Sweeping Bottom-Right Wave Ribbon */}
          <svg viewBox="0 0 520 160" className="bp-wave-drift absolute -bottom-5 -right-14 w-[280px] sm:w-[400px] h-auto">
            <path d="M520,50 C410,105 310,140 150,130 C80,125 35,145 0,160 L520,160 Z" fill="#F58220" fillOpacity="0.44" />
            <path d="M520,95 C430,130 350,150 240,160 L520,160 Z" fill="#0D1B4C" />
          </svg>
        </div>

        <div className="relative z-10 w-[95%] mx-auto pt-2.5 pb-6 sm:pt-3 sm:pb-7">
          <Breadcrumb items={[{ label: 'Home', to: '/' }, { label: 'All Listings' }]} />

          <div className="mt-1.5 grid grid-cols-1 lg:grid-cols-12 gap-4 items-center">
            {/* Left Copy, Pill Search & Stat Pills */}
            <div className="lg:col-span-7">
              <h1 className="text-2xl sm:text-4xl lg:text-[40px] font-display font-extrabold text-[#0F1B44] tracking-tight leading-[1.1]">
                Discover <span className="text-[#F06B22]">Local Listings</span>
              </h1>
              <p className="mt-1.5 text-xs sm:text-sm text-[#4A5374] font-medium">
                Find verified businesses across India by city, category, and proximity.
              </p>

              {/* Pill Search Bar */}
              <div className="mt-4 max-w-2xl">
                <div className="flex items-center bg-white/95 backdrop-blur-md border border-[#E6E8F0] focus-within:border-[#F58220]/60 focus-within:shadow-[0_0_0_4px_rgba(245,130,32,0.12)] rounded-full pl-4 pr-1.5 py-1.5 shadow-[0_12px_30px_-10px_rgba(19,32,79,0.16)] transition-all">
                  <Search className="w-4 h-4 text-[#8E94AC] shrink-0" />
                  <input
                    value={query}
                    onChange={(e) => {
                      setQuery(e.target.value);
                      setPage(1);
                    }}
                    placeholder="Search by business name, specialty, area, or city..."
                    aria-label="Search listings"
                    className="w-full bg-transparent px-3 text-xs sm:text-sm text-[#1B2140] placeholder:text-[#8E94AC] outline-none"
                  />
                  {query && (
                    <button
                      type="button"
                      onClick={() => setQuery('')}
                      aria-label="Clear search"
                      className="mr-1.5 text-[#8E94AC] hover:text-[#13204F] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                  <span className="w-9 h-9 rounded-full bg-gradient-to-br from-[#F58220] to-[#E25A1D] text-white flex items-center justify-center shrink-0 shadow-sm">
                    <ArrowRight className="w-4 h-4" />
                  </span>
                </div>
              </div>

              {/* Compact Stat Chips */}
              <div className="mt-3.5 flex flex-wrap items-center gap-3">
                <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-white shadow-[0_10px_24px_-10px_rgba(19,32,79,0.16)] px-3.5 py-2">
                  <span className="w-8 h-8 rounded-xl bg-[#FFF3E6] text-[#F06B22] flex items-center justify-center">
                    <Store className="w-4 h-4" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-display font-extrabold text-[#13204F] tabular-nums">{filtered.length}</p>
                    <p className="text-[10px] font-semibold text-[#5B6280]">Listings Found</p>
                  </div>
                </div>

                <div className="inline-flex items-center gap-2.5 rounded-2xl bg-white/95 backdrop-blur-md border border-white shadow-[0_10px_24px_-10px_rgba(19,32,79,0.16)] px-3.5 py-2">
                  <span className="w-8 h-8 rounded-xl bg-[#EEF2FF] text-[#2955D9] flex items-center justify-center">
                    <Users className="w-4 h-4" />
                  </span>
                  <div className="leading-tight">
                    <p className="text-sm font-display font-extrabold text-[#F06B22] tabular-nums">{cities.length}+</p>
                    <p className="text-[10px] font-semibold text-[#5B6280]">Cities Active</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Floating 3D Storefront & City Showcase */}
            <div className="hidden lg:flex lg:col-span-5 items-center justify-end relative">
              <div className="relative flex items-center justify-center">
                <div className="absolute -inset-4 rounded-full bg-[#F58220]/15 blur-2xl" />
                <img
                  src="/images/listings-storefront-3d.png"
                  alt="BizPot Local Storefront and City"
                  className="bp-float-1 relative w-64 xl:w-72 h-44 object-contain drop-shadow-[0_20px_28px_rgba(19,32,79,0.22)]"
                />
                <div className="bp-float-2 absolute top-2 right-0 rounded-2xl bg-white/95 backdrop-blur-md border border-white shadow-lg px-3 py-1.5 text-[11px] font-bold text-[#13204F]">
                  Support <span className="text-[#E2682B]">Local Business</span>
                </div>
                <div className="bp-float-3 absolute bottom-4 -right-2 rounded-xl bg-white/90 backdrop-blur-md border border-white shadow-md px-3 py-1.5 text-right -rotate-3">
                  <p className="font-display font-extrabold text-xs text-[#1E3278]">Shop Local</p>
                  <p className="font-display font-bold text-[10px] text-[#F58220]">Grow Local</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content Layout */}
      <section className="w-[95%] mx-auto py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          {/* Desktop Left Filter Sidebar */}
          <aside className="hidden lg:block lg:col-span-3 bp-card rounded-[24px] p-5 sticky top-24">
            <div className="flex items-center justify-between mb-4 pb-3 border-b border-[#EBE4DA]">
              <span className="inline-flex items-center gap-2 text-sm font-display font-bold text-[#1E2A5E]">
                <Filter className="w-4 h-4 text-[#E2682B]" />
                Filters
              </span>
              <button
                type="button"
                onClick={clearFilters}
                className="text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
              >
                Reset
              </button>
            </div>
            {filterPanelBody}
          </aside>

          {/* Right Results Column */}
          <div className="lg:col-span-9 space-y-5">
            {/* Results Header Bar */}
            <div className="bp-card rounded-[20px] p-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 flex-wrap">
                <Button
                  variant="secondary"
                  size="sm"
                  className="lg:hidden"
                  onClick={() => setMobileFilterOpen(true)}
                >
                  <SlidersHorizontal className="w-4 h-4 text-[#E2682B]" />
                  Filters
                </Button>
                <p className="text-sm font-semibold text-[#1E2A5E] tabular-nums">
                  Showing {filtered.length} listing{filtered.length === 1 ? '' : 's'}
                  {city !== 'All Cities' ? ` in ${city}` : ''}
                </p>
              </div>

              <div className="flex items-center gap-2.5 flex-wrap">
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={() => {
                    setAlertName(
                      `${categoryId === 'all' ? 'All' : categories.find((c) => c.id === categoryId)?.name} in ${
                        city === 'All Cities' ? selectedCity : city
                      }`
                    );
                    setAlertModalOpen(true);
                  }}
                >
                  <BellPlus className="w-4 h-4 text-[#E2682B]" />
                  <span>Save search alert</span>
                </Button>

                <select
                  aria-label="Sort listings"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                  className="min-h-[38px] px-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] outline-none cursor-pointer"
                >
                  <option value="recommended">Recommended</option>
                  <option value="distance">Sort by distance</option>
                  <option value="rating">Highest rating</option>
                  <option value="reviews">Most reviewed</option>
                </select>

                {/* View Mode Toggle: Grid / List / Map */}
                <div className="inline-flex p-1 rounded-xl bg-[#FFF3E6] border border-[#EBE4DA]">
                  {[
                    { id: 'grid' as const, icon: Grid, label: 'Grid view' },
                    { id: 'list' as const, icon: List, label: 'List view' },
                    { id: 'map' as const, icon: MapIcon, label: 'Map view' },
                  ].map(({ id, icon: Icon, label }) => (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setViewMode(id)}
                      aria-label={label}
                      className={`p-2 rounded-lg transition-colors cursor-pointer ${
                        viewMode === id ? 'bg-white text-[#E2682B] shadow-sm' : 'text-[#5B6280] hover:text-[#1E2A5E]'
                      }`}
                    >
                      <Icon className="w-4 h-4" />
                    </button>
                  ))}
                </div>
              </div>
            </div>

            {/* Loading Skeleton */}
            {isLoadingSim ? (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="bp-card rounded-[22px] p-4 space-y-3">
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-5 w-3/4" />
                    <Skeleton className="h-4 w-1/2" />
                  </div>
                ))}
              </div>
            ) : filtered.length === 0 ? (
              <EmptyState
                title={`No listings in ${city === 'All Cities' ? 'this filter' : city}. Try another city or category.`}
                description="Reset one or more filters to discover top-rated neighborhood businesses nearby."
                actionLabel="Clear filters"
                onAction={clearFilters}
              />
            ) : viewMode === 'map' ? (
              /* Interactive Pin Map View */
              <div className="grid grid-cols-1 xl:grid-cols-12 gap-5">
                <div className="xl:col-span-8 relative h-[520px] rounded-[26px] border border-[#EBE4DA] bg-gradient-to-br from-[#FFF3E6] via-[#FFFBF6] to-[#EEF0FB] overflow-hidden shadow-md">
                  {/* Decorative Map Grid & River SVG */}
                  <svg viewBox="0 0 800 520" className="absolute inset-0 w-full h-full opacity-55" aria-hidden="true">
                    <defs>
                      <pattern id="bpGrid" width="48" height="48" patternUnits="userSpaceOnUse">
                        <path d="M 48 0 L 0 0 0 48" fill="none" stroke="#DFD5C7" strokeWidth="1" />
                      </pattern>
                    </defs>
                    <rect width="800" height="520" fill="url(#bpGrid)" />
                    <path d="M 0 360 Q 220 280 420 330 T 800 220" stroke="#93C5FD" strokeWidth="18" fill="none" opacity="0.4" />
                    <path d="M 120 0 L 210 520 M 490 0 L 420 520 M 0 180 L 800 160" stroke="#E8DEC8" strokeWidth="6" />
                  </svg>

                  {/* Interactive Pins */}
                  {filtered.slice(0, 18).map((l) => {
                    const selected = selectedMapListing?.id === l.id;
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setActivePinId(l.id)}
                        style={{ left: `${l.coords.x}%`, top: `${l.coords.y}%` }}
                        className={`absolute -translate-x-1/2 -translate-y-1/2 px-2.5 py-1.5 rounded-xl text-xs font-bold shadow-lg transition-all cursor-pointer flex items-center gap-1 ${
                          selected
                            ? 'bg-[#E2682B] text-white scale-110 z-20'
                            : 'bg-white text-[#1E2A5E] border border-[#EBE4DA] hover:bg-[#1E2A5E] hover:text-white z-10'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span className="tabular-nums">{l.rating.toFixed(1)}</span>
                      </button>
                    );
                  })}

                  <div className="absolute bottom-4 left-4 rounded-xl bg-white/95 border border-[#EBE4DA] px-3 py-2 text-xs text-[#5B6280] shadow-sm">
                    Tap any pin to preview business details
                  </div>
                </div>

                {/* Selected Map Listing Preview */}
                <div className="xl:col-span-4 space-y-4">
                  {selectedMapListing && (
                    <ListingCard listing={selectedMapListing} />
                  )}
                  <div className="bp-card rounded-2xl p-4 max-h-[210px] overflow-y-auto space-y-2">
                    <p className="text-xs font-bold text-[#1E2A5E]">Pins in view ({filtered.length})</p>
                    {filtered.slice(0, 8).map((l) => (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setActivePinId(l.id)}
                        className={`w-full text-left px-3 py-2 rounded-xl text-xs flex items-center justify-between cursor-pointer ${
                          selectedMapListing?.id === l.id ? 'bg-[#FFF3E6] text-[#E2682B] font-semibold' : 'hover:bg-[#FFFBF6]'
                        }`}
                      >
                        <span className="truncate">{l.name}</span>
                        <span className="tabular-nums shrink-0 ml-2">★ {l.rating.toFixed(1)}</span>
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            ) : viewMode === 'list' ? (
              <div className="space-y-4">
                {paginated.map((l) => (
                  <ListingCard key={l.id} listing={l} view="list" />
                ))}
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                {paginated.map((l) => (
                  <ListingCard key={l.id} listing={l} view="grid" />
                ))}
              </div>
            )}

            {viewMode !== 'map' && (
              <Pagination currentPage={page} totalPages={totalPages} onPageChange={setPage} />
            )}
          </div>
        </div>
      </section>

      {/* Mobile Bottom Sheet Filters */}
      <Drawer
        open={mobileFilterOpen}
        onClose={() => setMobileFilterOpen(false)}
        title="Filter Listings"
        side="bottom"
      >
        {filterPanelBody}
      </Drawer>

      {/* Save Search Alert Modal */}
      <Modal
        open={alertModalOpen}
        onClose={() => setAlertModalOpen(false)}
        title="Save Search Alert"
        subtitle="Get notified when new matching listings arrive"
      >
        <form
          onSubmit={(e) => {
            e.preventDefault();
            if (!alertName.trim()) return;
            addSavedAlert({
              name: alertName.trim(),
              query,
              city: city === 'All Cities' ? selectedCity : city,
              category: categoryId === 'all' ? 'All Categories' : categories.find((c) => c.id === categoryId)?.name || 'All',
              frequency: alertFreq,
              active: true,
            });
            setAlertModalOpen(false);
          }}
          className="space-y-4"
        >
          <Input
            label="Alert name"
            required
            value={alertName}
            onChange={(e) => setAlertName(e.target.value)}
            placeholder="e.g. Verified cafes in Ahmedabad"
          />
          <Select
            label="Notification frequency"
            value={alertFreq}
            onChange={(e) => setAlertFreq(e.target.value as typeof alertFreq)}
            options={[
              { label: 'Instant alerts', value: 'Instant' },
              { label: 'Daily summary', value: 'Daily' },
              { label: 'Weekly digest', value: 'Weekly' },
            ]}
          />
          <div className="flex justify-end gap-2 pt-2">
            <Button variant="secondary" onClick={() => setAlertModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" variant="primary">
              Save Alert
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}

// =========================================================================
// 7. CITY PAGE
// =========================================================================
export function CityPage() {
  const { citySlug } = useParams();
  const { cities, listings, categories, setSelectedCity } = useApp();
  const navigate = useNavigate();

  const cityInfo =
    cities.find((c) => c.slug.toLowerCase() === (citySlug || '').toLowerCase()) ||
    cities[0];

  const cityListings = listings.filter(
    (l) => l.status === 'approved' && l.city.toLowerCase() === cityInfo.name.toLowerCase()
  );

  return (
    <div>
      <section className="relative overflow-hidden border-b border-[#EBE4DA]">
        <SafeImage
          src={cityInfo.image}
          alt={cityInfo.name}
          className="absolute inset-0 w-full h-full object-cover opacity-25"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-[#FFFBF6] via-[#FFFBF6]/90 to-[#FFF3E6]/75" />
        <div className="relative z-10 w-[95%] mx-auto py-12 sm:py-16">
          <Breadcrumb
            items={[
              { label: 'Home', to: '/' },
              { label: 'Listings', to: '/listings' },
              { label: cityInfo.name },
            ]}
          />
          <div className="mt-4 flex flex-wrap items-end justify-between gap-6">
            <div className="max-w-2xl">
              <Badge variant="orange">{cityInfo.state}</Badge>
              <h1 className="mt-3 text-3xl sm:text-4xl font-display font-extrabold text-[#1E2A5E]">
                Discover {cityInfo.name}
              </h1>
              <p className="mt-2 text-sm sm:text-base text-[#5B6280]">{cityInfo.tagline}</p>
            </div>
            <Button
              variant="primary"
              onClick={() => {
                setSelectedCity(cityInfo.name);
                navigate(`/listings?city=${encodeURIComponent(cityInfo.name)}`);
              }}
            >
              <MapPin className="w-4 h-4" />
              Set {cityInfo.name} as my city
            </Button>
          </div>
        </div>
      </section>

      <section className="w-[95%] mx-auto py-12 space-y-12">
        <div>
          <h2 className="text-xl font-display font-bold text-[#1E2A5E] mb-4">
            Popular categories in {cityInfo.name}
          </h2>
          <div className="flex flex-wrap gap-2.5">
            {categories.slice(0, 8).map((c) => (
              <Link
                key={c.id}
                to={`/categories/${c.slug}`}
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-white border border-[#EBE4DA] hover:border-[#E2682B]/40 text-xs font-semibold text-[#1E2A5E]"
              >
                <span style={{ color: c.color }}>
                  <CategoryIcon name={c.iconName} className="w-4 h-4" />
                </span>
                {c.name}
              </Link>
            ))}
          </div>
        </div>

        <div>
          <h2 className="text-2xl font-display font-bold text-[#1E2A5E] mb-6">
            Listings in {cityInfo.name} ({cityListings.length})
          </h2>
          {cityListings.length === 0 ? (
            <EmptyState
              title={`More listings coming soon to ${cityInfo.name}`}
              description="Be one of the first local businesses to showcase your profile in this city."
              actionLabel="Add Listing"
              onAction={() => navigate('/add-listing')}
            />
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cityListings.map((l) => (
                <ListingCard key={l.id} listing={l} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
