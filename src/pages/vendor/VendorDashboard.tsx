import React, { useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Bell,
  Briefcase,
  CalendarHeart,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  MessageSquare,
  Package,
  Phone,
  Plus,
  Settings,
  Star,
  Store,
  Tag,
  Trash2,
  Upload,
  Users,
  Wrench,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { VENDOR_ANALYTICS_SERIES } from '../../data/mockData';
import { MEDIA } from '../../data/media';
import { checkPlanLimit, formatINR } from '../../utils/bizpotRules';
import { DashboardLayout, type DashboardNavItem } from '../../layouts/DashboardLayout';
import {
  Badge,
  Button,
  ChartCard,
  Input,
  Rating,
  Select,
  StatCard,
  Textarea,
  Toggle,
} from '../../components/ui/Primitives';
import { LockBlurOverlay, Modal, SafeImage, Tabs, UpgradeBanner } from '../../components/ui/Overlays';

export function VendorDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    demoRole,
    capabilities,
    currentVendorId,
    listings,
    setListings,
    services,
    setServices,
    products,
    setProducts,
    jobs,
    setJobs,
    events,
    setEvents,
    offers,
    setOffers,
    inquiries,
    setInquiries,
    jobApplications,
    setJobApplications,
    reviews,
    replyToReview,
    plans,
    payments,
    purchaseVendorPlan,
    notifications,
    markNotificationRead,
    addToast,
  } = useApp();

  const activeTab = section || 'overview';
  const setTab = (id: string) => navigate(id === 'overview' ? '/vendor' : `/vendor/${id}`);

  // Determine effective plan for the active Vendor Demo Role
  const hasActivePlan = capabilities.vendorCanSeeLeadDetails; // true for Gold, Platinum, or Admin; false for vendor_free
  const activePlan = useMemo(() => {
    if (demoRole === 'vendor_platinum') return plans.find((p) => p.slug === 'platinum') || plans[1];
    if (demoRole === 'vendor_gold' || demoRole === 'admin') return plans.find((p) => p.slug === 'gold') || plans[0];
    return null;
  }, [demoRole, plans]);

  const myListing = listings.find((l) => l.vendorId === currentVendorId) || listings[0];
  const myServices = services.filter((s) => s.vendorId === currentVendorId);
  const myProducts = products.filter((p) => p.vendorId === currentVendorId);
  const myJobs = jobs.filter((j) => j.vendorId === currentVendorId);
  const myEvents = events.filter((e) => e.vendorId === currentVendorId);
  const myOffers = offers.filter((o) => o.vendorId === currentVendorId);
  // Rule 5: Vendor sees ONLY their own inquiries, applications, and reviews
  const myInquiries = inquiries.filter((i) => i.vendorId === currentVendorId);
  const myApps = jobApplications.filter((a) => a.vendorId === currentVendorId);
  const myReviews = reviews.filter((r) => r.vendorId === currentVendorId);
  const myPayments = payments.filter((p) => p.vendorId === currentVendorId);
  const vendorNotifs = notifications.filter((n) => n.audience === 'vendor' || n.audience === 'all');

  // Limits based on active plan (free vendor has modest starter caps)
  const limits = activePlan?.limits || { products: 3, services: 3, events: 2, jobs: 2, galleryImages: 4 };
  const usageMeters = [
    { label: 'Products', ...checkPlanLimit(myProducts.length, limits.products) },
    { label: 'Services', ...checkPlanLimit(myServices.length, limits.services) },
    { label: 'Jobs', ...checkPlanLimit(myJobs.length, limits.jobs) },
    { label: 'Events', ...checkPlanLimit(myEvents.length, limits.events) },
  ];

  // Sub-tabs & Modals
  const [profileSubTab, setProfileSubTab] = useState('basic');
  const [profileDraft, setProfileDraft] = useState({
    name: myListing.name,
    tagline: myListing.tagline,
    about: myListing.about,
    phone: myListing.phone,
    email: myListing.email,
    website: myListing.website,
    address: myListing.address,
    seoTitle: `${myListing.name} — Best in ${myListing.city}`,
  });

  const [inqBucket, setInqBucket] = useState<'upcoming' | 'previous'>('upcoming');
  const [appBucket, setAppBucket] = useState<'upcoming' | 'previous'>('upcoming');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Quick Add modals for Services / Products / Jobs / Events / Offers
  const [addModal, setAddModal] = useState<'service' | 'product' | 'job' | 'event' | 'offer' | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('1500');
  const [newExtra, setNewExtra] = useState('60 mins');

  // Checkout Modal for Subscription & Billing
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);
  const [checkoutCycle, setCheckoutCycle] = useState<'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly'>('Yearly');
  const checkoutPlan = plans.find((p) => p.id === checkoutPlanId) || null;

  const getCyclePrice = (plan: typeof plans[0], cycle: typeof checkoutCycle) => {
    if (cycle === 'Monthly') return plan.pricing.monthly;
    if (cycle === 'Quarterly') return plan.pricing.quarterly;
    if (cycle === 'Half-Yearly') return plan.pricing.halfYearly;
    return plan.pricing.yearly;
  };

  const navItems: DashboardNavItem[] = [
    { id: 'overview', label: 'Overview', icon: LayoutDashboard },
    { id: 'profile', label: 'Business Profile', icon: Store },
    { id: 'services', label: 'Services', icon: Wrench, badge: myServices.length },
    { id: 'products', label: 'Products (Store)', icon: Package, badge: myProducts.length },
    { id: 'jobs', label: 'Jobs', icon: Briefcase, badge: myJobs.length },
    { id: 'applications', label: 'Job Applications', icon: Users, badge: myApps.length },
    { id: 'events', label: 'Events', icon: CalendarHeart, badge: myEvents.length },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: myInquiries.length },
    { id: 'reviews', label: 'Reviews', icon: Star, badge: myReviews.length },
    { id: 'gallery', label: 'Gallery & Brochure', icon: ImageIcon },
    { id: 'offers', label: 'Offers', icon: Tag, badge: myOffers.length },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'subscription', label: 'Subscription & Billing', icon: CreditCard },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: vendorNotifs.filter((n) => !n.read).length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const handleSaveNewItem = (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModal || !newTitle.trim()) return;
    const numPrice = Number(newPrice) || 999;

    if (addModal === 'service') {
      setServices((prev) => [
        {
          id: `srv-${Date.now()}`,
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: 'Restaurants',
          description: newDesc.trim() || 'Tailored local service by our team.',
          price: numPrice,
          duration: newExtra || '60 mins',
          image: MEDIA.dining,
          active: true,
        },
        ...prev,
      ]);
    } else if (addModal === 'product') {
      setProducts((prev) => [
        {
          id: `prd-${Date.now()}`,
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: 'Gourmet',
          description: newDesc.trim() || 'Crafted locally in small batches.',
          price: numPrice,
          originalPrice: Math.round(numPrice * 1.2),
          discountPercent: 17,
          inStock: true,
          images: [MEDIA.boutique],
          rating: 5.0,
          city: myListing.city,
        },
        ...prev,
      ]);
    } else if (addModal === 'job') {
      setJobs((prev) => [
        {
          id: `job-${Date.now()}`,
          listingId: myListing.id,
          vendorId: currentVendorId,
          companyName: myListing.name,
          title: newTitle.trim(),
          type: 'Full-time',
          location: myListing.city,
          salaryMin: numPrice,
          salaryMax: Math.round(numPrice * 1.35),
          experience: newExtra || '1-3 yrs',
          postedDate: '2026-12-02',
          description: newDesc.trim() || 'Join our neighborhood team.',
          skills: ['Hospitality', 'Teamwork'],
          status: 'active',
          applicantsCount: 0,
        },
        ...prev,
      ]);
    } else if (addModal === 'event') {
      setEvents((prev) => [
        {
          id: `evt-${Date.now()}`,
          listingId: myListing.id,
          vendorId: currentVendorId,
          organizerName: myListing.name,
          title: newTitle.trim(),
          category: 'Food & Music',
          date: '2026-12-24',
          time: newExtra || '07:00 PM - 10:00 PM',
          venue: `${myListing.name}, ${myListing.area}`,
          city: myListing.city,
          price: numPrice,
          description: newDesc.trim() || 'Neighborhood gathering.',
          image: MEDIA.localEvent,
          interestedCount: 1,
          status: 'upcoming',
        },
        ...prev,
      ]);
    } else if (addModal === 'offer') {
      setOffers((prev) => [
        {
          id: `off-${Date.now()}`,
          listingId: myListing.id,
          vendorId: currentVendorId,
          vendorName: myListing.name,
          title: newTitle.trim(),
          subtitle: newDesc.trim() || 'Limited time neighborhood promotion.',
          badge: newExtra || '20% OFF',
          discountText: 'BizPot Exclusive',
          code: 'BIZPOT20',
          validUntil: '2026-12-31',
          city: myListing.city,
          category: 'Restaurants',
          image: MEDIA.dining,
          spotlightType: 'weekend',
          active: true,
        },
        ...prev,
      ]);
    }
    addToast(`Added new ${addModal}`, newTitle.trim(), 'success');
    setNewTitle('');
    setNewDesc('');
    setAddModal(null);
  };

  return (
    <DashboardLayout
      portalTitle="Vendor Dashboard"
      portalAccent="#E2682B"
      portalBadge={activePlan ? activePlan.name : 'No Plan'}
      navItems={navItems}
      activeId={activeTab}
      onSelect={setTab}
      audience="vendor"
    >
      {/* Persistent Upgrade Banner when Vendor has NO active plan */}
      {!hasActivePlan && (
        <div className="mb-6">
          <UpgradeBanner
            title="You are currently on the Free Listing tier — customer contact details are locked"
            description={`You have ${myInquiries.length} inquiries, ${myApps.length} job applications, and ${myReviews.length} reviews waiting. Upgrade to Gold (₹1,000/mo) or Platinum to unlock full lead details, resume downloads, and brochure sharing.`}
            ctaLabel="Upgrade Plan Now"
            onUpgrade={() => setTab('subscription')}
          />
        </div>
      )}

      {/* ================= OVERVIEW ================= */}
      {activeTab === 'overview' && (
        <div className="space-y-6">
          {/* Welcome + Plan Status Card */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            <div className="lg:col-span-7 rounded-[24px] bg-gradient-to-br from-[#FFF3E6] via-white to-[#EEF0FB] border border-[#EBE4DA] p-6 flex flex-col justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E2682B]">Vendor Workspace · {myListing.city}</p>
                <h2 className="mt-1 text-2xl font-display font-extrabold text-[#1E2A5E]">{myListing.name}</h2>
                <p className="text-xs text-[#5B6280] mt-1">
                  Manage your public storefront, catalog, hiring pipeline, and verified customer leads.
                </p>
              </div>
              <div className="flex flex-wrap gap-2.5">
                <Button variant="primary" size="sm" onClick={() => setTab('profile')}>
                  Edit Business Profile
                </Button>
                <Button variant="secondary" size="sm" onClick={() => navigate(`/listings/${myListing.id}`)}>
                  <Eye className="w-4 h-4" /> View Live Listing
                </Button>
              </div>
            </div>

            <div className="lg:col-span-5 bp-card rounded-[24px] p-6 flex flex-col justify-between gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#5B6280]">Current Subscription</p>
                  <p className="text-xl font-display font-extrabold text-[#1E2A5E] mt-1 flex items-center gap-2">
                    <Crown className={`w-5 h-5 ${hasActivePlan ? 'text-[#F2B33D]' : 'text-[#8E94AC]'}`} />
                    {activePlan ? `${activePlan.name} Plan` : 'No Active Plan'}
                  </p>
                  <p className="text-xs text-[#5B6280] mt-1">
                    {hasActivePlan ? 'Valid until Mar 15, 2027 · 103 days left' : 'Leads & brochures are currently locked'}
                  </p>
                </div>
                <Badge variant={hasActivePlan ? 'success' : 'warning'}>
                  {hasActivePlan ? 'Active' : 'Locked'}
                </Badge>
              </div>
              <Button variant={hasActivePlan ? 'secondary' : 'primary'} size="sm" onClick={() => setTab('subscription')}>
                {hasActivePlan ? 'Manage Plan & Billing' : 'Unlock with Gold or Platinum'}
              </Button>
            </div>
          </div>

          {/* Count-style notification strip for No-Plan vendors */}
          {!hasActivePlan && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { text: `You have received ${myInquiries.length} new inquiries`, tab: 'inquiries' },
                { text: `${myApps.length} new job applications received`, tab: 'applications' },
                { text: `${myReviews.length} new customer reviews posted`, tab: 'reviews' },
              ].map((alert) => (
                <button
                  key={alert.text}
                  type="button"
                  onClick={() => setTab(alert.tab)}
                  className="bp-card rounded-2xl p-4 text-left flex items-center justify-between gap-3 hover:border-[#E2682B]/40 cursor-pointer"
                >
                  <div>
                    <p className="text-sm font-display font-bold text-[#1E2A5E]">{alert.text}</p>
                    <p className="text-xs text-[#E2682B] font-semibold mt-0.5 inline-flex items-center gap-1">
                      <Lock className="w-3 h-3" /> Upgrade to view full details
                    </p>
                  </div>
                </button>
              ))}
            </div>
          )}

          {/* KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            <StatCard label="Profile Views (7d)" value="1,562" delta="+24%" icon={<Eye className="w-5 h-5" />} sparkline={[12, 18, 16, 22, 29, 34, 31]} />
            <StatCard label="Total Inquiries" value={myInquiries.length} delta="+3 new" icon={<MessageSquare className="w-5 h-5" />} sparkline={[4, 7, 6, 9, 12, 15, 13]} />
            <StatCard label="Job Applications" value={myApps.length} delta="+2 this wk" icon={<Users className="w-5 h-5" />} />
            <StatCard label="Average Rating" value={`${myListing.rating.toFixed(1)} ★`} delta={`${myReviews.length} reviews`} icon={<Star className="w-5 h-5" />} />
          </div>

          {/* Usage Meters + Views Chart */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-8">
              <ChartCard title="Profile Views & Customer Inquiries" subtitle="Last 7 days performance">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={VENDOR_ANALYTICS_SERIES}>
                      <defs>
                        <linearGradient id="bpOrangeFill" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#E2682B" stopOpacity={0.3} />
                          <stop offset="95%" stopColor="#E2682B" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                      <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="views" stroke="#1E2A5E" fill="#EEF0FB" strokeWidth={2.5} name="Views" />
                      <Area type="monotone" dataKey="inquiries" stroke="#E2682B" fill="url(#bpOrangeFill)" strokeWidth={2.5} name="Inquiries" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            {/* Plan Usage Meters + Onboarding Checklist */}
            <div className="lg:col-span-4 space-y-5">
              <div className="bp-card rounded-[22px] p-5 space-y-3.5">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Plan Usage Limits</h3>
                  <button type="button" onClick={() => setTab('subscription')} className="text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer">
                    Increase
                  </button>
                </div>
                {usageMeters.map((m) => (
                  <div key={m.label} className="space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="font-medium text-[#1B2140]">{m.label}</span>
                      <span className="font-mono-num font-bold text-[#1E2A5E]">
                        {m.used} / {m.limit}
                      </span>
                    </div>
                    <div className="h-2 rounded-full bg-[#FFF3E6] overflow-hidden">
                      <div
                        style={{ width: `${m.percent}%` }}
                        className={`h-full rounded-full ${m.isReached ? 'bg-[#C9423B]' : m.isNearLimit ? 'bg-[#F2B33D]' : 'bg-[#3E9B6B]'}`}
                      />
                    </div>
                  </div>
                ))}
              </div>

              <div className="bp-card rounded-[22px] p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Onboarding Checklist</h3>
                  <Badge variant="success">85% complete</Badge>
                </div>
                <ul className="space-y-2 text-xs text-[#5B6280]">
                  <li className="flex items-center gap-2 text-[#1B2140]"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Business details &amp; cover uploaded</li>
                  <li className="flex items-center gap-2 text-[#1B2140]"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Services &amp; store items published</li>
                  <li className="flex items-center gap-2 text-[#1B2140]"><CheckCircle2 className="w-4 h-4 text-[#3E9B6B]" /> Working hours configured</li>
                  <li className="flex items-center gap-2">
                    <span className="w-4 h-4 rounded-full border-2 border-[#E2682B] shrink-0" />
                    Add seasonal video tour
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ================= BUSINESS PROFILE EDITOR ================= */}
      {activeTab === 'profile' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-8 bp-card rounded-[24px] p-6 space-y-5">
            <Tabs
              activeId={profileSubTab}
              onChange={setProfileSubTab}
              tabs={[
                { id: 'basic', label: 'Basic & About' },
                { id: 'contact', label: 'Contact & Address' },
                { id: 'hours', label: 'Working Hours' },
                { id: 'seo', label: 'Amenities & SEO' },
              ]}
            />
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setListings((prev) =>
                  prev.map((l) =>
                    l.id === myListing.id
                      ? { ...l, ...profileDraft }
                      : l
                  )
                );
                addToast('Business profile saved!', 'Live listing updated immediately.', 'success');
              }}
              className="space-y-4"
            >
              {profileSubTab === 'basic' && (
                <>
                  <Input label="Business Name" value={profileDraft.name} onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })} required />
                  <Input label="Tagline" value={profileDraft.tagline} onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })} required />
                  <Textarea label="About Business" value={profileDraft.about} onChange={(e) => setProfileDraft({ ...profileDraft, about: e.target.value })} />
                </>
              )}
              {profileSubTab === 'contact' && (
                <>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="Phone" value={profileDraft.phone} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
                    <Input label="Email" value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                  </div>
                  <Input label="Website" value={profileDraft.website} onChange={(e) => setProfileDraft({ ...profileDraft, website: e.target.value })} />
                  <Textarea label="Full Street Address" value={profileDraft.address} onChange={(e) => setProfileDraft({ ...profileDraft, address: e.target.value })} />
                </>
              )}
              {profileSubTab === 'hours' && (
                <div className="space-y-2.5">
                  {myListing.workingHours.map((wh) => (
                    <div key={wh.day} className="flex items-center justify-between p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs">
                      <span className="font-bold text-[#1E2A5E] w-28">{wh.day}</span>
                      <span className={wh.closed ? 'font-bold text-[#C9423B]' : 'text-[#5B6280]'}>
                        {wh.closed ? 'Closed' : `${wh.open} – ${wh.close}`}
                      </span>
                    </div>
                  ))}
                </div>
              )}
              {profileSubTab === 'seo' && (
                <>
                  <Input label="SEO Meta Title" value={profileDraft.seoTitle} onChange={(e) => setProfileDraft({ ...profileDraft, seoTitle: e.target.value })} />
                  <div>
                    <p className="text-xs font-bold text-[#1E2A5E] mb-2">Active Amenities</p>
                    <div className="flex flex-wrap gap-2">
                      {myListing.amenities.map((a) => (
                        <Badge key={a} variant="orange">{a}</Badge>
                      ))}
                    </div>
                  </div>
                </>
              )}
              <Button type="submit" variant="primary">Save Profile Changes</Button>
            </form>
          </div>

          {/* Live Preview Card */}
          <div className="lg:col-span-4 bp-card rounded-[24px] p-5 space-y-3">
            <p className="text-xs font-bold text-[#E2682B]">Live Storefront Preview</p>
            <SafeImage src={myListing.coverImage} alt={profileDraft.name} className="w-full h-40 rounded-2xl object-cover" />
            <h3 className="text-base font-display font-bold text-[#1E2A5E]">{profileDraft.name}</h3>
            <p className="text-xs text-[#5B6280]">{profileDraft.tagline}</p>
            <p className="text-xs text-[#5B6280]">{profileDraft.address}</p>
            <Link to={`/listings/${myListing.id}`} className="inline-block text-xs font-semibold text-[#E2682B] hover:underline">
              Open public page &rarr;
            </Link>
          </div>
        </div>
      )}

      {/* ================= SERVICES / PRODUCTS / JOBS / EVENTS / OFFERS CRUD ================= */}
      {(activeTab === 'services' || activeTab === 'products' || activeTab === 'jobs' || activeTab === 'events' || activeTab === 'offers') && (
        <div className="space-y-5">
          {(() => {
            const cfg = {
              services: { label: 'Services', count: myServices.length, limit: limits.services, kind: 'service' as const },
              products: { label: 'Store Products', count: myProducts.length, limit: limits.products, kind: 'product' as const },
              jobs: { label: 'Job Posts', count: myJobs.length, limit: limits.jobs, kind: 'job' as const },
              events: { label: 'Local Events', count: myEvents.length, limit: limits.events, kind: 'event' as const },
              offers: { label: 'Promotional Offers', count: myOffers.length, limit: 10, kind: 'offer' as const },
            }[activeTab];
            const check = checkPlanLimit(cfg.count, cfg.limit);

            return (
              <>
                <div className="bp-card rounded-[22px] p-5 flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h2 className="text-lg font-display font-bold text-[#1E2A5E]">{cfg.label}</h2>
                    <p className="text-xs text-[#5B6280] mt-0.5 tabular-nums">
                      Plan quota: <strong>{check.used} / {check.limit}</strong> used
                      {check.isReached && ' — Upgrade plan to publish more.'}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    {check.isReached && (
                      <Button variant="secondary" size="sm" onClick={() => setTab('subscription')}>
                        Upgrade Limit
                      </Button>
                    )}
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={check.isReached}
                      onClick={() => setAddModal(cfg.kind)}
                    >
                      <Plus className="w-4 h-4" /> Add {cfg.kind}
                    </Button>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {activeTab === 'services' &&
                    myServices.map((s) => (
                      <div key={s.id} className="bp-card rounded-[22px] p-5 flex flex-col justify-between gap-3">
                        <div>
                          <div className="flex justify-between items-start gap-2">
                            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{s.title}</h3>
                            <Badge variant={s.active ? 'success' : 'neutral'}>{s.active ? 'Active' : 'Paused'}</Badge>
                          </div>
                          <p className="text-xs text-[#5B6280] mt-1">{s.duration} · {formatINR(s.price)}</p>
                          <p className="text-xs text-[#5B6280] mt-2 line-clamp-2">{s.description}</p>
                        </div>
                        <div className="pt-3 border-t border-[#EBE4DA] flex justify-end">
                          <button
                            type="button"
                            onClick={() => {
                              setServices((prev) => prev.filter((x) => x.id !== s.id));
                              addToast('Service removed', undefined, 'info');
                            }}
                            className="text-xs font-semibold text-[#C9423B] hover:underline cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}

                  {activeTab === 'products' &&
                    myProducts.map((p) => (
                      <div key={p.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                        <div>
                          <SafeImage src={p.images[0]} alt={p.title} className="w-full h-36 object-cover" />
                          <div className="p-4">
                            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{p.title}</h3>
                            <p className="text-sm font-mono-num font-bold text-[#E2682B] mt-1">{formatINR(p.price)}</p>
                          </div>
                        </div>
                        <div className="px-4 pb-4 flex justify-between items-center text-xs">
                          <Badge variant={p.inStock ? 'success' : 'danger'}>{p.inStock ? 'In Stock' : 'Out of Stock'}</Badge>
                          <button
                            type="button"
                            onClick={() => setProducts((prev) => prev.filter((x) => x.id !== p.id))}
                            className="text-[#C9423B] font-semibold cursor-pointer"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}

                  {activeTab === 'jobs' &&
                    myJobs.map((j) => (
                      <div key={j.id} className="bp-card rounded-[22px] p-5 flex flex-col justify-between gap-3">
                        <div>
                          <Badge variant="navy">{j.type}</Badge>
                          <h3 className="mt-2 text-sm font-display font-bold text-[#1E2A5E]">{j.title}</h3>
                          <p className="text-xs text-[#3E9B6B] font-mono-num font-bold mt-1">
                            {formatINR(j.salaryMin)} – {formatINR(j.salaryMax)}/mo
                          </p>
                          <p className="text-xs text-[#5B6280] mt-1">{j.applicantsCount} applicants · Posted {j.postedDate}</p>
                        </div>
                        <div className="flex justify-between items-center pt-3 border-t border-[#EBE4DA] text-xs">
                          <button type="button" onClick={() => setTab('applications')} className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer">
                            View applicants &rarr;
                          </button>
                          <button type="button" onClick={() => setJobs((prev) => prev.filter((x) => x.id !== j.id))} className="text-[#C9423B] cursor-pointer">
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}

                  {activeTab === 'events' &&
                    myEvents.map((ev) => (
                      <div key={ev.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                        <div>
                          <SafeImage src={ev.image} alt={ev.title} className="w-full h-36 object-cover" />
                          <div className="p-4">
                            <p className="text-xs font-semibold text-[#E2682B]">{ev.date} · {ev.time}</p>
                            <h3 className="text-sm font-display font-bold text-[#1E2A5E] mt-1">{ev.title}</h3>
                            <p className="text-xs text-[#5B6280] mt-1">{ev.interestedCount} neighbors interested</p>
                          </div>
                        </div>
                        <div className="px-4 pb-4 flex justify-end">
                          <button type="button" onClick={() => setEvents((prev) => prev.filter((x) => x.id !== ev.id))} className="text-xs text-[#C9423B] font-semibold cursor-pointer">
                            Remove
                          </button>
                        </div>
                      </div>
                    ))}

                  {activeTab === 'offers' &&
                    myOffers.map((o) => (
                      <div key={o.id} className="bp-card rounded-[22px] p-5 space-y-2">
                        <Badge variant="orange">{o.badge}</Badge>
                        <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{o.title}</h3>
                        <p className="text-xs text-[#5B6280]">{o.subtitle}</p>
                        <p className="text-xs font-mono-num font-bold text-[#1E2A5E]">Code: {o.code} · Till {o.validUntil}</p>
                      </div>
                    ))}
                </div>
              </>
            );
          })()}
        </div>
      )}

      {/* ================= INQUIRIES (RULE 6 & 7: NO PLAN BLURRED vs ACTIVE PLAN FULL) ================= */}
      {activeTab === 'inquiries' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                Customer Inquiries ({myInquiries.length})
              </h2>
              <p className="text-xs text-[#5B6280]">
                {hasActivePlan
                  ? 'Full lead contact details unlocked on your active plan.'
                  : `You have received ${myInquiries.length} inquiries. Upgrade to reveal customer names, phone numbers, and messages.`}
              </p>
            </div>
            <Tabs
              activeId={inqBucket}
              onChange={(id) => setInqBucket(id as 'upcoming' | 'previous')}
              tabs={[
                { id: 'upcoming', label: 'Upcoming', count: myInquiries.filter((i) => i.bucket === 'upcoming').length },
                { id: 'previous', label: 'Previous', count: myInquiries.filter((i) => i.bucket === 'previous').length },
              ]}
            />
          </div>

          <LockBlurOverlay
            locked={!hasActivePlan}
            title={`You have received ${myInquiries.length} customer inquiries`}
            description="Customer phone numbers, emails, and full messages are locked on the Free tier. Upgrade to Gold or Platinum to contact customers directly."
            ctaLabel="Upgrade to View Inquiry Details"
            onCta={() => setTab('subscription')}
          >
            <div className="space-y-3.5">
              {myInquiries
                .filter((i) => i.bucket === inqBucket)
                .map((inq) => (
                  <div key={inq.id} className="bp-card rounded-[22px] p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="text-base font-display font-bold text-[#1E2A5E]">{inq.customerName}</h3>
                          <Badge variant={inq.status === 'New' ? 'orange' : inq.status === 'Contacted' ? 'navy' : 'success'}>
                            {inq.status}
                          </Badge>
                        </div>
                        <p className="text-xs font-semibold text-[#E2682B] mt-0.5">{inq.subject}</p>
                        <p className="text-xs text-[#5B6280] mt-1 font-mono-num">
                          {inq.customerPhone} · {inq.customerEmail} · {inq.date}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Status for ${inq.customerName}`}
                          value={inq.status}
                          onChange={(e) => {
                            const status = e.target.value as typeof inq.status;
                            setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status } : x)));
                            addToast(`Marked inquiry as ${status}`, undefined, 'info');
                          }}
                          className="px-3 py-2 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E]"
                        >
                          <option value="New">New</option>
                          <option value="Contacted">Contacted</option>
                          <option value="Closed">Closed</option>
                        </select>
                        <Button
                          size="sm"
                          variant="primary"
                          onClick={() => addToast(`Contacting ${inq.customerName}`, `Phone: ${inq.customerPhone}`, 'success')}
                        >
                          <Phone className="w-3.5 h-3.5" /> Contact
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-[#5B6280] bg-[#FFFBF6] p-3.5 rounded-xl border border-[#EBE4DA]">
                      {inq.message}
                    </p>
                  </div>
                ))}
            </div>
          </LockBlurOverlay>
        </div>
      )}

      {/* ================= JOB APPLICATIONS (RULE 6 & 7) ================= */}
      {activeTab === 'applications' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                Job Applications ({myApps.length})
              </h2>
              <p className="text-xs text-[#5B6280]">
                {hasActivePlan
                  ? 'Review resumes and update hiring stages for your open roles.'
                  : `You have ${myApps.length} job applications waiting. Upgrade to download resumes and contact candidates.`}
              </p>
            </div>
            <Tabs
              activeId={appBucket}
              onChange={(id) => setAppBucket(id as 'upcoming' | 'previous')}
              tabs={[
                { id: 'upcoming', label: 'Upcoming', count: myApps.filter((a) => a.bucket === 'upcoming').length },
                { id: 'previous', label: 'Previous', count: myApps.filter((a) => a.bucket === 'previous').length },
              ]}
            />
          </div>

          <LockBlurOverlay
            locked={!hasActivePlan}
            title={`${myApps.length} new job applications received`}
            description="Candidate resumes, phone numbers, and cover notes are locked without an active subscription."
            ctaLabel="Upgrade to Unlock Applicants"
            onCta={() => setTab('subscription')}
          >
            <div className="space-y-3.5">
              {myApps
                .filter((a) => a.bucket === appBucket)
                .map((app) => (
                  <div key={app.id} className="bp-card rounded-[22px] p-5 space-y-3">
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <h3 className="text-base font-display font-bold text-[#1E2A5E]">{app.applicantName}</h3>
                        <p className="text-xs font-semibold text-[#E2682B]">Applied for: {app.jobTitle}</p>
                        <p className="text-xs text-[#5B6280] mt-1 font-mono-num">
                          {app.applicantPhone} · {app.applicantEmail} · {app.appliedDate}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <select
                          aria-label={`Stage for ${app.applicantName}`}
                          value={app.status}
                          onChange={(e) => {
                            const status = e.target.value as typeof app.status;
                            setJobApplications((prev) => prev.map((x) => (x.id === app.id ? { ...x, status } : x)));
                            addToast(`Updated stage to ${status}`, undefined, 'success');
                          }}
                          className="px-3 py-2 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E]"
                        >
                          {['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Hired', 'Rejected'].map((st) => (
                            <option key={st} value={st}>{st}</option>
                          ))}
                        </select>
                        <Button
                          size="sm"
                          variant="secondary"
                          onClick={() => addToast('Resume downloaded', app.resumeName, 'success')}
                        >
                          <Download className="w-3.5 h-3.5 text-[#E2682B]" /> Resume
                        </Button>
                      </div>
                    </div>
                    <p className="text-xs text-[#5B6280] bg-[#FFFBF6] p-3.5 rounded-xl border border-[#EBE4DA]">
                      {app.coverNote}
                    </p>
                  </div>
                ))}
            </div>
          </LockBlurOverlay>
        </div>
      )}

      {/* ================= REVIEWS ================= */}
      {activeTab === 'reviews' && (
        <div className="space-y-4">
          <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
            Customer Reviews ({myReviews.length})
          </h2>
          <LockBlurOverlay
            locked={!hasActivePlan}
            title={`You have ${myReviews.length} customer reviews`}
            description="Upgrade to Gold or Platinum to manage reviews and post verified owner replies."
            ctaLabel="Upgrade to Manage Reviews"
            onCta={() => setTab('subscription')}
          >
            <div className="space-y-4">
              {myReviews.slice(0, 8).map((rev) => (
                <div key={rev.id} className="bp-card rounded-[22px] p-5 space-y-3">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-sm font-display font-bold text-[#1E2A5E]">{rev.userName}</p>
                      <p className="text-xs text-[#5B6280]">{rev.date}</p>
                    </div>
                    <Rating value={rev.rating} />
                  </div>
                  <p className="text-sm font-bold text-[#1B2140]">{rev.title}</p>
                  <p className="text-xs text-[#5B6280]">{rev.text}</p>
                  {rev.vendorReply ? (
                    <div className="p-3.5 rounded-xl bg-[#ECF8F1] text-xs text-[#26734B]">
                      <strong>Your reply:</strong> {rev.vendorReply.text}
                    </div>
                  ) : (
                    <div className="flex gap-2 pt-1">
                      <input
                        value={replyDrafts[rev.id] || ''}
                        onChange={(e) => setReplyDrafts({ ...replyDrafts, [rev.id]: e.target.value })}
                        placeholder="Write a warm owner reply..."
                        className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs outline-none focus:border-[#E2682B]"
                      />
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          const txt = (replyDrafts[rev.id] || '').trim();
                          if (!txt) return;
                          replyToReview(rev.id, txt);
                          setReplyDrafts({ ...replyDrafts, [rev.id]: '' });
                        }}
                      >
                        Reply
                      </Button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </LockBlurOverlay>
        </div>
      )}

      {/* ================= GALLERY & BROCHURE ================= */}
      {activeTab === 'gallery' && (
        <div className="space-y-6">
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-base font-display font-bold text-[#1E2A5E]">Photo Gallery</h2>
                <p className="text-xs text-[#5B6280]">
                  {myListing.gallery.length} / {limits.galleryImages} gallery slots used
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => addToast('Gallery image uploaded', undefined, 'success')}>
                <Upload className="w-4 h-4 text-[#E2682B]" /> Upload Photo
              </Button>
            </div>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              {myListing.gallery.map((img, i) => (
                <SafeImage key={i} src={img} alt="Gallery" className="w-full h-32 rounded-2xl object-cover" />
              ))}
            </div>
          </div>

          <div className="bp-card rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </span>
              <div>
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Business Brochure PDF</h3>
                <p className="text-xs text-[#5B6280]">{myListing.brochureTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={() => addToast('Brochure PDF updated', undefined, 'success')}>
                Replace PDF
              </Button>
              <Button
                variant="primary"
                size="sm"
                disabled={!hasActivePlan}
                onClick={() => addToast('Brochure downloaded', myListing.brochureTitle, 'success')}
              >
                {hasActivePlan ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {hasActivePlan ? 'Download Brochure' : 'Locked (No Plan)'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= ANALYTICS ================= */}
      {activeTab === 'analytics' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <ChartCard title="Daily Storefront Clicks" subtitle="WhatsApp, phone, and website clicks">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={VENDOR_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5B6280' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                  <Tooltip />
                  <Bar dataKey="clicks" fill="#E2682B" radius={[8, 8, 0, 0]} name="Clicks" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
          <ChartCard title="Views vs Inquiries Trend" subtitle="Weekly conversion momentum">
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={VENDOR_ANALYTICS_SERIES}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                  <XAxis dataKey="day" tick={{ fontSize: 12, fill: '#5B6280' }} />
                  <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="views" stroke="#1E2A5E" fill="#EEF0FB" strokeWidth={2.5} />
                  <Area type="monotone" dataKey="inquiries" stroke="#3E9B6B" fill="#ECF8F1" strokeWidth={2.5} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* ================= SUBSCRIPTION & BILLING ================= */}
      {activeTab === 'subscription' && (
        <div className="space-y-7">
          <div className="bp-card rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-4">
            <div>
              <p className="text-xs font-semibold text-[#E2682B]">Renewal &amp; Status</p>
              <h2 className="text-xl font-display font-extrabold text-[#1E2A5E] mt-0.5">
                {activePlan ? `${activePlan.name} Plan Active` : 'No Active Subscription'}
              </h2>
              <p className="text-xs text-[#5B6280] mt-1">
                {hasActivePlan
                  ? 'Valid till Mar 15, 2027 (103 days remaining) · Auto-renewal reminder enabled'
                  : 'Choose a plan below to instantly unlock leads, resumes, and brochure downloads.'}
              </p>
            </div>
            <Badge variant={hasActivePlan ? 'success' : 'warning'}>
              {hasActivePlan ? 'Unlocked' : 'Upgrade Needed'}
            </Badge>
          </div>

          {/* Plan Selection Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.filter((p) => p.status === 'active').map((plan) => {
              const isCurrent = activePlan?.id === plan.id;
              return (
                <div
                  key={plan.id}
                  className={`rounded-[24px] p-6 bg-white flex flex-col justify-between ${
                    plan.isPopular ? 'bp-gradient-border shadow-lg' : 'border border-[#EBE4DA]'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{plan.name}</h3>
                      {isCurrent ? <Badge variant="success">Current</Badge> : plan.isPopular ? <Badge variant="orange">Popular</Badge> : null}
                    </div>
                    <p className="text-xs text-[#5B6280] mt-1">{plan.description}</p>
                    <p className="mt-4 text-3xl font-display font-extrabold text-[#1E2A5E] tabular-nums">
                      {formatINR(plan.pricing.monthly)}
                      <span className="text-xs font-normal text-[#5B6280]"> / month</span>
                    </p>
                    <p className="text-xs text-[#3E9B6B] font-semibold mt-1 tabular-nums">
                      Quarterly {formatINR(plan.pricing.quarterly)} · Half-Yearly {formatINR(plan.pricing.halfYearly)} · Yearly {formatINR(plan.pricing.yearly)}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#1B2140]">
                      <li>• {plan.limits.products} products &amp; {plan.limits.services} services</li>
                      <li>• {plan.limits.jobs} jobs &amp; {plan.limits.events} events</li>
                      <li>• Full customer inquiry &amp; resume access</li>
                    </ul>
                  </div>
                  <Button
                    variant={isCurrent ? 'secondary' : 'primary'}
                    className="w-full mt-6"
                    onClick={() => setCheckoutPlanId(plan.id)}
                  >
                    {isCurrent ? 'Renew / Extend' : `Select ${plan.name}`}
                  </Button>
                </div>
              );
            })}
          </div>

          {/* Invoices List */}
          <div className="bp-card rounded-[24px] p-6">
            <h3 className="text-base font-display font-bold text-[#1E2A5E] mb-4">Billing Invoices</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-xs text-left">
                <thead>
                  <tr className="border-b border-[#EBE4DA] text-[#5B6280]">
                    <th className="py-2.5 pr-4">Invoice</th>
                    <th className="py-2.5 pr-4">Plan</th>
                    <th className="py-2.5 pr-4">Cycle</th>
                    <th className="py-2.5 pr-4">Date</th>
                    <th className="py-2.5 pr-4">Amount</th>
                    <th className="py-2.5">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE4DA]/70">
                  {myPayments.map((pay) => (
                    <tr key={pay.id}>
                      <td className="py-3 pr-4 font-mono-num font-bold text-[#1E2A5E]">{pay.invoiceNo}</td>
                      <td className="py-3 pr-4 font-semibold">{pay.planName}</td>
                      <td className="py-3 pr-4 text-[#5B6280]">{pay.billingCycle}</td>
                      <td className="py-3 pr-4 text-[#5B6280] tabular-nums">{pay.date}</td>
                      <td className="py-3 pr-4 font-mono-num font-bold">{formatINR(pay.amount)}</td>
                      <td className="py-3"><Badge variant="success">{pay.status}</Badge></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* ================= NOTIFICATIONS & SETTINGS ================= */}
      {activeTab === 'notifications' && (
        <div className="space-y-3 max-w-3xl">
          {vendorNotifs.map((n) => (
            <div key={n.id} onClick={() => markNotificationRead(n.id)} className="bp-card rounded-2xl p-4 cursor-pointer">
              <div className="flex justify-between">
                <p className="text-sm font-display font-bold text-[#1E2A5E]">{n.title}</p>
                <span className="text-xs text-[#5B6280]">{n.time}</span>
              </div>
              <p className="text-xs text-[#5B6280] mt-1">{n.message}</p>
            </div>
          ))}
        </div>
      )}

      {activeTab === 'settings' && (
        <div className="max-w-2xl bp-card rounded-[24px] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-[#1E2A5E]">Vendor Preferences</h2>
          <Toggle checked={true} onChange={() => addToast('Preference updated', undefined, 'info')} label="Instant WhatsApp lead alerts" description="Receive immediate WhatsApp alerts on new customer inquiries." />
          <Toggle checked={true} onChange={() => addToast('Preference updated', undefined, 'info')} label="Auto-reply greeting" description="Send an automatic thank-you note when customers submit inquiries." />
        </div>
      )}

      {/* QUICK ADD MODAL */}
      <Modal open={Boolean(addModal)} onClose={() => setAddModal(null)} title={`Add new ${addModal || ''}`}>
        <form onSubmit={handleSaveNewItem} className="space-y-4">
          <Input label="Title" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`Enter ${addModal} title`} />
          <div className="grid grid-cols-2 gap-3">
            <Input label={addModal === 'job' ? 'Min Monthly Salary (₹)' : 'Price (₹)'} type="number" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} />
            <Input
              label={addModal === 'job' ? 'Experience' : addModal === 'offer' ? 'Badge text' : 'Duration / Time'}
              value={newExtra}
              onChange={(e) => setNewExtra(e.target.value)}
            />
          </div>
          <Textarea label="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Short clear description..." />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setAddModal(null)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish {addModal}</Button>
          </div>
        </form>
      </Modal>

      {/* PLAN PURCHASE CHECKOUT MODAL */}
      <Modal
        open={Boolean(checkoutPlan)}
        onClose={() => setCheckoutPlanId(null)}
        title={`Activate ${checkoutPlan?.name || ''} Plan`}
        subtitle="Instant activation · Demo mock payment with confetti"
      >
        {checkoutPlan && (
          <div className="space-y-4">
            <Select
              label="Choose billing duration"
              value={checkoutCycle}
              onChange={(e) => setCheckoutCycle(e.target.value as typeof checkoutCycle)}
              options={[
                { label: `Monthly — ${formatINR(checkoutPlan.pricing.monthly)}`, value: 'Monthly' },
                { label: `Quarterly — ${formatINR(checkoutPlan.pricing.quarterly)}`, value: 'Quarterly' },
                { label: `Half-Yearly — ${formatINR(checkoutPlan.pricing.halfYearly)}`, value: 'Half-Yearly' },
                { label: `Yearly (Best Value) — ${formatINR(checkoutPlan.pricing.yearly)}`, value: 'Yearly' },
              ]}
            />
            <div className="p-4 rounded-2xl bg-[#FFF3E6]/75 border border-[#EBE4DA] flex items-center justify-between">
              <div>
                <p className="text-xs text-[#5B6280]">Total payable (incl. GST)</p>
                <p className="text-2xl font-mono-num font-extrabold text-[#1E2A5E]">
                  {formatINR(getCyclePrice(checkoutPlan, checkoutCycle))}
                </p>
              </div>
              <Badge variant="success">UPI / Card</Badge>
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <Button variant="secondary" onClick={() => setCheckoutPlanId(null)}>Cancel</Button>
              <Button
                variant="primary"
                onClick={() => {
                  purchaseVendorPlan(checkoutPlan, checkoutCycle, getCyclePrice(checkoutPlan, checkoutCycle));
                  setCheckoutPlanId(null);
                }}
              >
                Complete Payment &amp; Activate
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </DashboardLayout>
  );
}
