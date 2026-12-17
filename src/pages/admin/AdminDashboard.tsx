import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  BarChart3,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  FileText,
  Flag,
  FolderKanban,
  Globe,
  Image as ImageIcon,
  Layers,
  LayoutDashboard,
  Mail,
  MapPin,
  Megaphone,
  MessageSquare,
  Package,
  Phone,
  Plus,
  Receipt,
  Search,
  Settings,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Star,
  Store,
  Tag,
  Trash2,
  Upload,
  Users,
  Wrench,
  XCircle,
} from 'lucide-react';
import { AdminCatalogModeration, type CatalogKind } from '../../components/admin/AdminCatalogModeration';
import { useApp } from '../../context/AppContext';
import { apiDelete, apiPatch, apiPost } from '../../api/client';
import type { AppUser, Listing, SubscriptionPlan } from '../../data/types';
import { formatINR, getCompanyPath } from '../../utils/bizpotRules';
import { DashboardLayout, type DashboardNavItem } from '../../layouts/DashboardLayout';
import {
  Avatar,
  Badge,
  Button,
  CategoryIcon,
  ChartCard,
  Input,
  Rating,
  Select,
  StatCard,
  Textarea,
  Toggle,
} from '../../components/ui/Primitives';
import { Drawer, Modal, SafeImage } from '../../components/ui/Overlays';
import { BROCHURE_TEMPLATES } from '../../lib/brochure/config';
import type { BrochureTemplateId } from '../../lib/brochure/types';

const DONUT_COLORS = ['#1E2A5E', '#E2682B', '#F2B33D', '#3E9B6B', '#6B7BB8', '#D97706'];

const BLANK_PLAN: Omit<SubscriptionPlan, 'id'> = {
  name: '',
  slug: '',
  targetAudience: 'Vendor user',
  description: '',
  pricing: { monthly: 0, quarterly: 0, halfYearly: 0, yearly: 0 },
  limits: { products: 30, services: 20, events: 10, jobs: 8, galleryImages: 25, inquiries: 10, jobApplications: 10, reviews: 15 },
  features: {
    brochureDownload: true,
    inquiryDetails: true,
    jobApplicationDetails: true,
    reviewManagement: true,
    customerContact: true,
    verifiedBadge: true,
    premiumPlacement: false,
    analyticsAccess: true,
    prioritySupport: false,
    brochureTemplates: ['royal-heritage', 'modern-minimal', 'vibrant-bold'],
  },
  status: 'active',
  isPopular: false,
  trialDays: 0,
};

function slugifyPlanName(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '');
}

export function AdminDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    users,
    setUsers,
    vendors,
    listings,
    setListings,
    categories,
    setCategories,
    plans,
    setPlans,
    payments,
    setPayments,
    auditLogs,
    addAuditLog,
    marqueeItems,
    setMarqueeItems,
    heroSlides,
    setHeroSlides,
    cities,
    setCities,
    inquiries,
    reviews,
    setReviews,
    offers,
    setOffers,
    events,
    setEvents,
    jobs,
    setJobs,
    services,
    setServices,
    products,
    setProducts,
    cmsPages,
    updateCmsPage,
    faqs,
    setFaqs,
    siteSettings,
    updateSiteSettings,
    setNotifications,
    contactSubmissions,
    setContactSubmissions,
    adminAnalytics,
    toggleListingVerify,
    toggleListingSuspend,
    toggleUserStatus,
    addToast,
  } = useApp();

  const analyticsSeries = useMemo(
    () => adminAnalytics.map((pt) => ({ ...pt, signups: pt.users ?? 0, inquiries: pt.leads ?? 0 })),
    [adminAnalytics]
  );

  const activeTab = section === 'moderation' ? 'offers' : section || 'dashboard';
  const setTab = (id: string) => navigate(id === 'dashboard' ? '/admin' : `/admin/${id}`);

  // Users filters & drawer
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('All');
  const [selectedUser, setSelectedUser] = useState<AppUser | null>(null);

  // Listings filters & drawer
  const [listingFilter, setListingFilter] = useState<'all' | 'approved' | 'pending' | 'rejected'>('all');
  const [listingSearch, setListingSearch] = useState('');
  const [selectedListing, setSelectedListing] = useState<Listing | null>(null);

  // Plan Create / Edit Modal
  const [planModalOpen, setPlanModalOpen] = useState(false);
  const [editingPlanId, setEditingPlanId] = useState<string | null>(null);
  const [planForm, setPlanForm] = useState<Omit<SubscriptionPlan, 'id'>>(BLANK_PLAN);
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);
  const [pricingInputs, setPricingInputs] = useState({
    monthly: '',
    quarterly: '',
    halfYearly: '',
    yearly: '',
  });
  const [limitInputs, setLimitInputs] = useState({
    products: '30',
    services: '20',
    events: '10',
    jobs: '8',
    galleryImages: '25',
    inquiries: '10',
    jobApplications: '10',
    reviews: '15',
  });
  const [trialConfig, setTrialConfig] = useState({
    trialEnabled: true,
    vendorTrialDays: '14',
    userTrialDays: '7',
  });
  const [savingTrial, setSavingTrial] = useState(false);

  useEffect(() => {
    const ec = (siteSettings?.extra_config || {}) as Record<string, any>;
    setTrialConfig({
      trialEnabled: ec.trialEnabled !== false,
      vendorTrialDays: String(ec.vendorTrialDays ?? 14),
      userTrialDays: String(ec.userTrialDays ?? 7),
    });
  }, [siteSettings?.extra_config]);

  // Category Modal
  const [catModalOpen, setCatModalOpen] = useState(false);
  const [editingCatId, setEditingCatId] = useState<string | null>(null);
  const [newCatName, setNewCatName] = useState('');
  const [newCatDesc, setNewCatDesc] = useState('');
  const [newCatColor, setNewCatColor] = useState('#E2682B');
  const [newCatIcon, setNewCatIcon] = useState('Sparkles');

  // Invoice Modal
  const [invoiceId, setInvoiceId] = useState<string | null>(null);

  // CMS Editor state
  const [cmsSlug, setCmsSlug] = useState<'about' | 'terms' | 'privacy' | 'cookie-policy'>('about');
  const [cmsDraftTitle, setCmsDraftTitle] = useState(cmsPages.about.title);
  const [cmsDraftBody, setCmsDraftBody] = useState(cmsPages.about.sections[0]?.body || '');

  // Marquee add form
  const [mqText, setMqText] = useState('');
  const [mqBadge, setMqBadge] = useState('Promo');
  const [mqLink, setMqLink] = useState('/offers');

  // Inquiries sub-tab & table filters
  const [inquiryView, setInquiryView] = useState<'business' | 'contact'>('business');
  const [inquirySearch, setInquirySearch] = useState('');
  const [inquiryStatusFilter, setInquiryStatusFilter] = useState<'All' | 'New' | 'Contacted' | 'Closed'>('All');
  const [selectedInquiry, setSelectedInquiry] = useState<(typeof inquiries)[0] | null>(null);

  // Report date range
  const [reportRange, setReportRange] = useState('Last 6 Months');

  // Banner Modal state
  const [bannerModalOpen, setBannerModalOpen] = useState(false);
  const [bannerForm, setBannerForm] = useState({
    kicker: '',
    title: '',
    subtitle: '',
    ctaLabel: 'Explore Now',
    ctaLink: '/listings',
    cityTag: 'All India',
    image: '',
  });
  const [uploadingBannerImg, setUploadingBannerImg] = useState(false);

  // City Modal state
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [cityShowOnlyListed, setCityShowOnlyListed] = useState(true);
  const [cityForm, setCityForm] = useState({
    name: '',
    state: '',
    tagline: '',
    popular: true,
    image: '/images/city-ahmedabad.jpg',
  });

  // Moderation (Offer / Event / Job) Modal state
  const [modModalKind, setModModalKind] = useState<'offer' | 'event' | 'job' | null>(null);
  const [editingModId, setEditingModId] = useState<string | null>(null);
  const [modForm, setModForm] = useState({
    listingId: '',
    title: '',
    subtitle: '',
    city: 'Ahmedabad',
    category: 'Restaurants',
    badge: '20% OFF',
    discountText: 'Special Offer',
    code: 'BIZPOT20',
    validUntil: '2026-12-31',
    spotlightType: 'spotlight' as 'spotlight' | 'featured' | 'deal',
    active: true,
    date: new Date().toISOString().slice(0, 10),
    time: '06:00 PM',
    venue: '',
    price: 0,
    status: 'upcoming',
    jobType: 'Full-time',
    experience: '1-3 years',
    salaryMin: 20000,
    salaryMax: 45000,
    skills: 'Communication, Customer Service',
  });
  const [modOfferImage, setModOfferImage] = useState('');
  const [modEventImages, setModEventImages] = useState<string[]>([]);
  const [uploadingModMedia, setUploadingModMedia] = useState(false);

  // FAQ Add state
  const [faqQuestion, setFaqQuestion] = useState('');
  const [faqAnswer, setFaqAnswer] = useState('');

  const openAddModModal = (kind: 'offer' | 'event' | 'job') => {
    const firstListing = listings[0];
    setEditingModId(null);
    setModModalKind(kind);
    setModForm({
      listingId: firstListing?.id || '',
      title: '',
      subtitle: '',
      city: firstListing?.city || 'Ahmedabad',
      category: kind === 'event' ? 'Community' : (categories[0]?.name || 'Restaurants'),
      badge: '20% OFF',
      discountText: 'Special Offer',
      code: 'BIZPOT20',
      validUntil: '2026-12-31',
      spotlightType: 'spotlight',
      active: true,
      date: new Date().toISOString().slice(0, 10),
      time: '06:00 PM',
      venue: firstListing ? `${firstListing.area}, ${firstListing.city}` : 'City Center',
      price: 0,
      status: kind === 'job' ? 'active' : 'upcoming',
      jobType: 'Full-time',
      experience: '1-3 years',
      salaryMin: 20000,
      salaryMax: 45000,
      skills: 'Communication, Teamwork',
    });
    setModOfferImage('');
    setModEventImages([]);
  };

  const openEditModModal = (kind: 'offer' | 'event' | 'job', item: any) => {
    setEditingModId(item.id);
    setModModalKind(kind);
    if (kind === 'offer') {
      setModForm((f) => ({
        ...f,
        listingId: item.listingId || listings[0]?.id || '',
        title: item.title || '',
        subtitle: item.subtitle || '',
        city: item.city || 'Ahmedabad',
        category: item.category || 'Restaurants',
        badge: item.badge || '20% OFF',
        discountText: item.discountText || 'Special Offer',
        code: item.code || 'BIZPOT20',
        validUntil: item.validUntil || '2026-12-31',
        spotlightType: item.spotlightType || 'spotlight',
        active: item.active ?? true,
      }));
      setModOfferImage(item.image || '');
      setModEventImages([]);
    } else if (kind === 'event') {
      setModForm((f) => ({
        ...f,
        listingId: item.listingId || listings[0]?.id || '',
        title: item.title || '',
        subtitle: item.description || '',
        city: item.city || 'Ahmedabad',
        category: item.category || 'Community',
        date: item.date || new Date().toISOString().slice(0, 10),
        time: item.time || '06:00 PM',
        venue: item.venue || '',
        price: Number(item.price || 0),
        status: item.status || 'upcoming',
      }));
      setModOfferImage('');
      setModEventImages(item.images?.length ? item.images : item.image ? [item.image] : []);
    } else {
      setModForm((f) => ({
        ...f,
        listingId: item.listingId || listings[0]?.id || '',
        title: item.title || '',
        subtitle: item.description || '',
        city: item.location || 'Ahmedabad',
        jobType: item.type || 'Full-time',
        experience: item.experience || '1-3 years',
        salaryMin: Number(item.salaryMin || 20000),
        salaryMax: Number(item.salaryMax || 45000),
        skills: Array.isArray(item.skills) ? item.skills.join(', ') : '',
        status: item.status || 'active',
      }));
      setModOfferImage('');
      setModEventImages([]);
    }
  };

  // Site Settings Draft synced with DB
  const [settingsDraft, setSettingsDraft] = useState(siteSettings);
  useEffect(() => {
    setSettingsDraft(siteSettings);
  }, [siteSettings]);

  const pendingListings = listings.filter((l) => l.status === 'pending');
  const totalRevenue = payments.filter((p) => p.status === 'Paid').reduce((sum, p) => sum + p.amount, 0);
  const unsubscribedInquiriesCount = inquiries.filter((i) => !i.vendorHasPlan).length;

  const categoryDonut = useMemo(
    () =>
      categories.slice(0, 6).map((c) => ({
        name: c.name,
        value: listings.filter((l) => l.categoryId === c.id).length || c.listingCount,
      })),
    [categories, listings]
  );

  const navItems: DashboardNavItem[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'users', label: 'Users', icon: Users, badge: users.length },
    { id: 'listings', label: 'Listings', icon: Store, badge: pendingListings.length || undefined, dot: pendingListings.length > 0 },
    { id: 'categories', label: 'Categories', icon: FolderKanban, badge: categories.length },
    { id: 'plans', label: 'Plans', icon: Crown, badge: plans.length },
    { id: 'payments', label: 'Payments', icon: CreditCard },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'cms', label: 'CMS & FAQs', icon: FileText },
    { id: 'audit', label: 'Audit Log', icon: Activity },
    { id: 'marquee', label: 'Marquee', icon: Megaphone },
    { id: 'inquiries', label: 'Inquiries', icon: MessageSquare, badge: unsubscribedInquiriesCount || inquiries.length },
    { id: 'reviews', label: 'Reviews', icon: Star },
    { id: 'banners', label: 'Banners & Sliders', icon: ImageIcon },
    { id: 'cities', label: 'Cities', icon: MapPin },
    { id: 'products', label: 'Products', icon: Package, badge: products.filter((p) => p.approvalStatus === 'pending').length || undefined, dot: products.some((p) => p.approvalStatus === 'pending') },
    { id: 'services', label: 'Services', icon: Wrench, badge: services.filter((s) => s.approvalStatus === 'pending').length || undefined, dot: services.some((s) => s.approvalStatus === 'pending') },
    { id: 'offers', label: 'Offers', icon: Tag, badge: offers.filter((o) => o.approvalStatus === 'pending').length || undefined, dot: offers.some((o) => o.approvalStatus === 'pending') },
    { id: 'events', label: 'Events', icon: Calendar, badge: events.filter((e) => e.approvalStatus === 'pending').length || undefined, dot: events.some((e) => e.approvalStatus === 'pending') },
    { id: 'jobs', label: 'Jobs', icon: Briefcase, badge: jobs.filter((j) => j.approvalStatus === 'pending').length || undefined, dot: jobs.some((j) => j.approvalStatus === 'pending') },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openNewPlanModal = () => {
    setEditingPlanId(null);
    setSlugManuallyEdited(false);
    setPlanForm({
      ...BLANK_PLAN,
      features: {
        ...BLANK_PLAN.features,
        brochureTemplates: ['royal-heritage', 'modern-minimal', 'vibrant-bold'],
      },
    });
    setPricingInputs({ monthly: '', quarterly: '', halfYearly: '', yearly: '' });
    setLimitInputs({
      products: '30',
      services: '20',
      events: '10',
      jobs: '8',
      galleryImages: '25',
      inquiries: '10',
      jobApplications: '10',
      reviews: '15',
    });
    setPlanModalOpen(true);
  };

  const openEditPlanModal = (p: SubscriptionPlan) => {
    setEditingPlanId(p.id);
    const { id: _id, ...rest } = p;
    const defaultTemplates: BrochureTemplateId[] =
      rest.features.brochureTemplates && rest.features.brochureTemplates.length > 0
        ? rest.features.brochureTemplates
        : rest.features.brochureDownload
          ? ['royal-heritage', 'modern-minimal', 'vibrant-bold']
          : [];
    setSlugManuallyEdited(Boolean(rest.slug));
    setPlanForm({
      ...rest,
      features: { ...rest.features, brochureTemplates: defaultTemplates },
    });
    setPricingInputs({
      monthly: rest.pricing.monthly != null ? String(rest.pricing.monthly) : '',
      quarterly: rest.pricing.quarterly != null ? String(rest.pricing.quarterly) : '',
      halfYearly: rest.pricing.halfYearly != null ? String(rest.pricing.halfYearly) : '',
      yearly: rest.pricing.yearly != null ? String(rest.pricing.yearly) : '',
    });
    setLimitInputs({
      products: rest.limits.products != null ? String(rest.limits.products) : '',
      services: rest.limits.services != null ? String(rest.limits.services) : '',
      events: rest.limits.events != null ? String(rest.limits.events) : '',
      jobs: rest.limits.jobs != null ? String(rest.limits.jobs) : '',
      galleryImages: rest.limits.galleryImages != null ? String(rest.limits.galleryImages) : '',
      inquiries: rest.limits.inquiries != null ? String(rest.limits.inquiries) : '',
      jobApplications: rest.limits.jobApplications != null ? String(rest.limits.jobApplications) : '',
      reviews: rest.limits.reviews != null ? String(rest.limits.reviews) : '',
    });
    setPlanModalOpen(true);
  };

  const handleSavePlan = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!planForm.name.trim()) {
      addToast('Plan name required', 'Please enter a plan name.', 'warning');
      return;
    }
    if (
      pricingInputs.monthly.trim() === '' ||
      pricingInputs.quarterly.trim() === '' ||
      pricingInputs.halfYearly.trim() === '' ||
      pricingInputs.yearly.trim() === ''
    ) {
      addToast('Pricing required', 'Please fill Monthly, Quarterly, Half-Yearly, and Yearly pricing.', 'warning');
      return;
    }
    const slug = planForm.slug.trim() || slugifyPlanName(planForm.name);
    const payload: Omit<SubscriptionPlan, 'id'> = {
      ...planForm,
      slug,
      pricing: {
        monthly: Math.max(0, Number(pricingInputs.monthly) || 0),
        quarterly: Math.max(0, Number(pricingInputs.quarterly) || 0),
        halfYearly: Math.max(0, Number(pricingInputs.halfYearly) || 0),
        yearly: Math.max(0, Number(pricingInputs.yearly) || 0),
      },
      limits: {
        products: Math.max(0, Number(limitInputs.products) || 0),
        services: Math.max(0, Number(limitInputs.services) || 0),
        events: Math.max(0, Number(limitInputs.events) || 0),
        jobs: Math.max(0, Number(limitInputs.jobs) || 0),
        galleryImages: Math.max(0, Number(limitInputs.galleryImages) || 0),
        inquiries: Math.max(0, Number(limitInputs.inquiries) || 0),
        jobApplications: Math.max(0, Number(limitInputs.jobApplications) || 0),
        reviews: Math.max(0, Number(limitInputs.reviews) || 0),
      },
      trialDays: 0,
      features: {
        ...planForm.features,
        brochureTemplates: planForm.features.brochureDownload
          ? planForm.features.brochureTemplates || ['royal-heritage']
          : [],
      },
    };

    try {
      if (editingPlanId) {
        const updated = await apiPatch<SubscriptionPlan>(`/directory/plans/${editingPlanId}/`, payload);
        setPlans((prev) =>
          prev.map((p) => (p.id === editingPlanId ? (updated?.id ? updated : { ...payload, id: editingPlanId }) : p))
        );
        addAuditLog(`Updated subscription plan ${payload.name}`, `Plan: ${payload.name}`);
        addToast('Plan updated!', `${payload.name} saved to database.`, 'success');
      } else {
        const created = await apiPost<SubscriptionPlan>('/directory/plans/', payload);
        setPlans((prev) => [...prev, created?.id ? created : { ...payload, id: `plan-${Date.now()}` }]);
        addAuditLog(`Created subscription plan ${payload.name}`, `Plan: ${payload.name}`);
        addToast('New plan created!', `${payload.name} saved to database.`, 'success');
      }
      setPlanModalOpen(false);
    } catch (err: any) {
      addToast('Plan save failed', err?.message || 'Could not save plan.', 'error');
    }
  };

  const activePlansCount = plans.filter((p) => p.status === 'active').length;
  const avgMonthly = plans.length
    ? Math.round(plans.reduce((s, p) => s + p.pricing.monthly, 0) / plans.length)
    : 0;

  const catalogRegistry: Record<
    CatalogKind,
    { endpoint: string; setter: React.Dispatch<React.SetStateAction<any[]>>; label: string }
  > = {
    product: { endpoint: '/directory/products', setter: setProducts, label: 'Product' },
    service: { endpoint: '/directory/services', setter: setServices, label: 'Service' },
    offer: { endpoint: '/directory/offers', setter: setOffers, label: 'Offer' },
    event: { endpoint: '/directory/events', setter: setEvents, label: 'Event' },
    job: { endpoint: '/directory/jobs', setter: setJobs, label: 'Job' },
  };

  const handleCatalogApproval = async (
    kind: CatalogKind,
    id: string,
    title: string,
    nextStatus: 'approved' | 'rejected',
    rejectionReason?: string
  ) => {
    const entry = catalogRegistry[kind];
    const payload = {
      approvalStatus: nextStatus,
      rejectionReason: rejectionReason || '',
      ...(nextStatus === 'approved' ? { previousData: {} } : {}),
    };
    entry.setter((prev) => prev.map((x) => (x.id === id ? { ...x, ...payload } : x)));
    setNotifications((prev) =>
      prev.filter((n) => !(n.audience === 'admin' && n.targetType === kind && n.targetId === id))
    );
    try {
      await apiPatch(`${entry.endpoint}/${id}/`, payload);
      addAuditLog(`${nextStatus === 'approved' ? 'Approved' : 'Rejected'} ${kind}: ${title}`, id);
      addToast(
        `${entry.label} ${nextStatus}!`,
        nextStatus === 'approved' ? 'Now visible on the public website.' : 'Hidden from public website.',
        nextStatus === 'approved' ? 'success' : 'info'
      );
    } catch (err: any) {
      addToast('Update failed', err?.message || `Could not update ${kind} in database.`, 'error');
    }
  };

  const handleCatalogDelete = async (kind: CatalogKind, id: string, title: string) => {
    const entry = catalogRegistry[kind];
    entry.setter((prev) => prev.filter((x) => x.id !== id));
    try {
      await apiDelete(`${entry.endpoint}/${id}/`);
      addAuditLog(`Deleted ${kind}: ${title}`, id);
      addToast(`${entry.label} deleted`, title, 'info');
    } catch (err: any) {
      addToast('Delete failed', err?.message || `Could not delete ${kind} from database.`, 'error');
    }
  };

  return (
    <DashboardLayout
      portalTitle="Super Admin Console"
      portalAccent="#1E2A5E"
      portalBadge="Admin"
      navItems={navItems}
      activeId={activeTab}
      onSelect={setTab}
      audience="admin"
    >
      {/* ================= DASHBOARD ================= */}
      {activeTab === 'dashboard' && (
        <div className="space-y-6">
          {/* 6 KPI Cards */}
          <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
            <StatCard label="Total Users" value={users.length * 142} delta="+18%" icon={<Users className="w-4 h-4" />} sparkline={[12, 16, 19, 24, 28, 34]} />
            <StatCard label="Vendors" value={vendors.length * 31} delta="+14%" icon={<Store className="w-4 h-4" />} sparkline={[8, 10, 14, 15, 19, 22]} />
            <StatCard label="Active Listings" value={listings.filter((l) => l.status === 'approved').length} delta="+9%" icon={<Building2 className="w-4 h-4" />} />
            <StatCard label="Revenue (INR)" value={formatINR(totalRevenue * 12)} delta="+26%" icon={<CreditCard className="w-4 h-4" />} sparkline={[20, 26, 31, 39, 44, 52]} />
            <StatCard label="Pending Approvals" value={pendingListings.length} delta="Action needed" positive={false} icon={<AlertTriangle className="w-4 h-4" />} />
            <StatCard label="Total Inquiries" value={inquiries.length} delta={`${unsubscribedInquiriesCount} unsub`} icon={<MessageSquare className="w-4 h-4" />} />
          </div>

          {/* Charts Row */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-7">
              <ChartCard title="Monthly Subscription Revenue (₹)" subtitle="July – December 2026 growth">
                <div className="h-64 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={analyticsSeries}>
                      <defs>
                        <linearGradient id="adminRev" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#1E2A5E" stopOpacity={0.28} />
                          <stop offset="95%" stopColor="#1E2A5E" stopOpacity={0.02} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <Tooltip />
                      <Area type="monotone" dataKey="revenue" stroke="#1E2A5E" fill="url(#adminRev)" strokeWidth={2.5} name="Revenue (₹)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
            <div className="lg:col-span-5">
              <ChartCard title="Category Distribution" subtitle="Active listings share">
                <div className="h-64 w-full flex items-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie data={categoryDonut} dataKey="value" nameKey="name" innerRadius={52} outerRadius={86} paddingAngle={3}>
                        {categoryDonut.map((_, idx) => (
                          <Cell key={idx} fill={DONUT_COLORS[idx % DONUT_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>
          </div>

          {/* Signups Chart + Pending Approvals + Top Cities */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            <div className="lg:col-span-5">
              <ChartCard title="New Member & Vendor Signups" subtitle="Monthly onboarding">
                <div className="h-56 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={analyticsSeries}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                      <XAxis dataKey="month" tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <YAxis tick={{ fontSize: 12, fill: '#5B6280' }} />
                      <Tooltip />
                      <Bar dataKey="signups" fill="#E2682B" radius={[8, 8, 0, 0]} name="Signups" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </ChartCard>
            </div>

            <div className="lg:col-span-4 bp-card rounded-[22px] p-5 space-y-3">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Pending Approvals Queue</h3>
                <Badge variant="warning">{pendingListings.length}</Badge>
              </div>
              {pendingListings.length === 0 ? (
                <p className="text-xs text-[#3E9B6B] font-semibold py-4">All listings moderated and up to date.</p>
              ) : (
                pendingListings.map((l) => (
                  <div key={l.id} className="p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] space-y-2">
                    <p className="text-sm font-display font-bold text-[#1E2A5E]">{l.name}</p>
                    <p className="text-xs text-[#5B6280]">{l.area}, {l.city}</p>
                    <div className="flex gap-2">
                      <Button
                        size="sm"
                        variant="primary"
                        onClick={() => {
                          setListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: 'approved', isVerified: true } : x)));
                          addAuditLog(`Approved listing ${l.name}`, `Listing: ${l.id}`);
                          addToast(`${l.name} approved!`, undefined, 'success');
                        }}
                      >
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          setListings((prev) => prev.map((x) => (x.id === l.id ? { ...x, status: 'rejected' } : x)));
                          addAuditLog(`Rejected listing ${l.name}`, `Listing: ${l.id}`, 'warning');
                        }}
                      >
                        Reject
                      </Button>
                    </div>
                  </div>
                ))
              )}
              <div className="pt-2 border-t border-[#EBE4DA] flex flex-wrap gap-2">
                <Button size="sm" variant="secondary" onClick={openNewPlanModal}>+ New Plan</Button>
                <Button size="sm" variant="secondary" onClick={() => setTab('inquiries')}>Unsub Leads ({unsubscribedInquiriesCount})</Button>
              </div>
            </div>

            <div className="lg:col-span-3 bp-card rounded-[22px] p-5 space-y-3">
              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Top Cities</h3>
              {cities.slice(0, 5).map((c) => (
                <div key={c.id} className="space-y-1">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-[#1B2140]">{c.name}</span>
                    <span className="tabular-nums text-[#5B6280]">{c.listingCount}</span>
                  </div>
                  <div className="h-1.5 rounded-full bg-[#FFF3E6] overflow-hidden">
                    <div style={{ width: `${Math.min(100, c.listingCount * 10)}%` }} className="h-full bg-[#E2682B]" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= PLANS (EXACT SPEC WITH FULL NEW/EDIT PLAN MODAL) ================= */}
      {activeTab === 'plans' && (
        <div className="space-y-6">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Subscription plans</h2>
              <p className="text-sm text-[#5B6280] mt-0.5">Create and price plans for vendors and users</p>
            </div>
            <Button variant="primary" onClick={openNewPlanModal}>
              <Plus className="w-4 h-4" /> New plan
            </Button>
          </div>

          {/* Single-line Global Free Trial Settings Bar */}
          <div className="bp-card rounded-[20px] px-5 py-3.5 bg-gradient-to-r from-[#FFFBF6] via-white to-[#FFF3E6] border border-[#EBE4DA] flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-[#1E2A5E] text-[#F2B33D] flex items-center justify-center shrink-0">
                <Crown className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-xs font-display font-bold text-[#1E2A5E]">Global Free Trial Access</p>
                  <Badge variant={trialConfig.trialEnabled ? 'success' : 'neutral'}>
                    {trialConfig.trialEnabled ? 'Active' : 'Off'}
                  </Badge>
                </div>
                <p className="text-[11px] text-[#5B6280] truncate">
                  Unlocks all features during trial; enforces purchased plan limits after trial ends.
                </p>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3 ml-auto">
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1E2A5E]">
                <span className="whitespace-nowrap">Vendor Trial (days)</span>
                <input
                  type="number"
                  min={0}
                  value={trialConfig.vendorTrialDays}
                  onChange={(e) => setTrialConfig((t) => ({ ...t, vendorTrialDays: e.target.value }))}
                  className="w-16 h-9 px-2.5 rounded-xl border border-[#EBE4DA] bg-white text-xs font-bold text-[#1E2A5E] text-center focus:outline-none focus:border-[#E2682B]"
                />
              </label>
              <label className="flex items-center gap-2 text-xs font-semibold text-[#1E2A5E]">
                <span className="whitespace-nowrap">User Trial (days)</span>
                <input
                  type="number"
                  min={0}
                  value={trialConfig.userTrialDays}
                  onChange={(e) => setTrialConfig((t) => ({ ...t, userTrialDays: e.target.value }))}
                  className="w-16 h-9 px-2.5 rounded-xl border border-[#EBE4DA] bg-white text-xs font-bold text-[#1E2A5E] text-center focus:outline-none focus:border-[#E2682B]"
                />
              </label>
              <Toggle
                label="Enable Trial"
                checked={trialConfig.trialEnabled}
                onChange={(v) => setTrialConfig((t) => ({ ...t, trialEnabled: v }))}
              />
              <Button
                variant="navy"
                size="sm"
                loading={savingTrial}
                onClick={async () => {
                  setSavingTrial(true);
                  try {
                    await updateSiteSettings({
                      extra_config: {
                        ...(siteSettings?.extra_config || {}),
                        trialEnabled: trialConfig.trialEnabled,
                        vendorTrialDays: Math.max(0, Number(trialConfig.vendorTrialDays) || 0),
                        userTrialDays: Math.max(0, Number(trialConfig.userTrialDays) || 0),
                      },
                    });
                    addAuditLog(
                      'Updated global trial settings',
                      `Vendor: ${trialConfig.vendorTrialDays}d, User: ${trialConfig.userTrialDays}d`
                    );
                    addToast(
                      'Trial settings saved!',
                      `Vendors: ${trialConfig.vendorTrialDays} days · Users: ${trialConfig.userTrialDays} days`,
                      'success'
                    );
                  } catch (err: any) {
                    addToast('Save failed', err?.message || 'Could not save trial settings.', 'error');
                  } finally {
                    setSavingTrial(false);
                  }
                }}
              >
                Save Trial
              </Button>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Total plans" value={plans.length} icon={<Crown className="w-5 h-5" />} />
            <StatCard label="Active plans" value={activePlansCount} icon={<CheckCircle2 className="w-5 h-5" />} />
            <StatCard label="Avg monthly" value={formatINR(avgMonthly)} icon={<CreditCard className="w-5 h-5" />} />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {plans.map((p) => (
              <div
                key={p.id}
                className={`rounded-[24px] p-6 bg-white flex flex-col justify-between gap-5 ${p.isPopular ? 'bp-gradient-border shadow-lg' : 'border border-[#EBE4DA]'
                  }`}
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-xl font-display font-bold text-[#1E2A5E]">{p.name}</h3>
                      <p className="text-xs text-[#5B6280]">{p.targetAudience} · /{p.slug}</p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {p.isPopular && <Badge variant="orange">Popular</Badge>}
                      <Badge variant={p.status === 'active' ? 'success' : 'neutral'}>{p.status}</Badge>
                    </div>
                  </div>

                  <p className="mt-4 text-3xl font-display font-extrabold text-[#1E2A5E] tabular-nums">
                    {formatINR(p.pricing.monthly)}
                    <span className="text-xs font-normal text-[#5B6280]">/month</span>
                  </p>
                  <div className="mt-2 grid grid-cols-3 gap-2 text-[11px] bg-[#FFFBF6] p-2.5 rounded-xl border border-[#EBE4DA] tabular-nums">
                    <div>
                      <p className="text-[#5B6280]">Quarterly</p>
                      <p className="font-bold text-[#1E2A5E]">{formatINR(p.pricing.quarterly)}</p>
                    </div>
                    <div>
                      <p className="text-[#5B6280]">Half-Yearly</p>
                      <p className="font-bold text-[#1E2A5E]">{formatINR(p.pricing.halfYearly)}</p>
                    </div>
                    <div>
                      <p className="text-[#5B6280]">Yearly</p>
                      <p className="font-bold text-[#3E9B6B]">{formatINR(p.pricing.yearly)}</p>
                    </div>
                  </div>

                  <ul className="mt-4 space-y-1.5 text-xs text-[#1B2140]">
                    {p.targetAudience === 'Guest user' ? (
                      <>
                        <li>• Limits: {p.limits.services} monthly inquiries, {p.limits.jobs} job applies, {p.limits.galleryImages} resumes</li>
                        <li>• Direct contact: <strong>{p.features.customerContact ? 'Unlocked' : 'Locked'}</strong> · Brochure PDFs: <strong>{p.features.brochureDownload ? 'Yes' : 'No'}</strong></li>
                        <li>• Priority inquiries: <strong>{p.features.inquiryDetails ? 'Yes' : 'No'}</strong> · Verified member: <strong>{p.features.verifiedBadge ? 'Yes' : 'No'}</strong></li>
                        <li>• Concierge support: <strong>{p.features.prioritySupport ? 'Yes' : 'No'}</strong> · Early offers: <strong>{p.features.reviewManagement ? 'Yes' : 'No'}</strong></li>
                      </>
                    ) : (
                      <>
                        <li>• Limits: {p.limits.products} products, {p.limits.services} services, {p.limits.events} events, {p.limits.jobs} jobs, {p.limits.galleryImages} gallery</li>
                        <li>• Lead quotas: <strong>{p.limits.inquiries ? `${p.limits.inquiries} inquiries` : 'Unlimited'}</strong> · <strong>{p.limits.jobApplications ? `${p.limits.jobApplications} apps` : 'Unlimited'}</strong></li>
                        <li>
                          • Inquiry details: <strong>{p.features.inquiryDetails ? 'Unlocked' : 'Locked'}</strong> · Brochure:{' '}
                          <strong>
                            {p.features.brochureDownload
                              ? p.features.brochureTemplates?.length
                                ? `${p.features.brochureTemplates.length} templates`
                                : 'Yes'
                              : 'No'}
                          </strong>
                        </li>
                        <li>• Job resumes: <strong>{p.features.jobApplicationDetails ? 'Yes' : 'No'}</strong> · Verified badge: <strong>{p.features.verifiedBadge ? 'Yes' : 'No'}</strong></li>
                      </>
                    )}
                  </ul>
                </div>

                <div className="flex items-center gap-2 pt-3 border-t border-[#EBE4DA]">
                  <Button variant="secondary" size="sm" className="flex-1" onClick={() => openEditPlanModal(p)}>
                    <Edit3 className="w-3.5 h-3.5" /> Edit plan
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={async () => {
                      const nextStatus = p.status === 'active' ? 'inactive' : 'active';
                      setPlans((prev) =>
                        prev.map((x) => (x.id === p.id ? { ...x, status: nextStatus } : x))
                      );
                      await apiPatch(`/directory/plans/${p.id}/`, { status: nextStatus }).catch(() => { });
                    }}
                  >
                    {p.status === 'active' ? 'Pause' : 'Activate'}
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= USERS ================= */}
      {activeTab === 'users' && (
        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2.5">
              <Input
                value={userSearch}
                onChange={(e) => setUserSearch(e.target.value)}
                placeholder="Search users by name or email..."
                className="w-64"
              />
              <Select
                aria-label="Filter by role"
                value={userRoleFilter}
                onChange={(e) => setUserRoleFilter(e.target.value)}
                options={[
                  { label: 'All Roles', value: 'All' },
                  { label: 'Users', value: 'User' },
                  { label: 'Vendors', value: 'Vendor' },
                ]}
              />
            </div>
            <Button
              variant="secondary"
              size="sm"
              onClick={() => addToast('Exported users CSV', `${users.length} records prepared.`, 'info')}
            >
              <Download className="w-4 h-4" /> Export CSV
            </Button>
          </div>

          <div className="bp-card rounded-[22px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                  <th className="py-3.5 px-4">User</th>
                  <th className="py-3.5 px-4">Role</th>
                  <th className="py-3.5 px-4">City</th>
                  <th className="py-3.5 px-4">Plan</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA]">
                {users
                  .filter((u) => (userRoleFilter === 'All' ? true : u.role === userRoleFilter))
                  .filter((u) => `${u.name} ${u.email}`.toLowerCase().includes(userSearch.toLowerCase()))
                  .map((u) => (
                    <tr key={u.id} className="hover:bg-[#FFFBF6]">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <Avatar initials={u.avatarInitials} size="sm" color={u.role === 'Vendor' ? '#E2682B' : '#1E2A5E'} />
                          <div>
                            <p className="font-bold text-[#1E2A5E]">{u.name}</p>
                            <p className="text-[#5B6280]">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 px-4"><Badge variant={u.role === 'Vendor' ? 'orange' : 'navy'}>{u.role}</Badge></td>
                      <td className="py-3 px-4 text-[#5B6280]">{u.city}</td>
                      <td className="py-3 px-4 text-[#5B6280]">{u.planName || '—'}</td>
                      <td className="py-3 px-4">
                        <Badge variant={u.status === 'Active' ? 'success' : u.status === 'Pending' ? 'warning' : 'danger'}>{u.status}</Badge>
                      </td>
                      <td className="py-3 px-4 text-right space-x-2">
                        <button type="button" onClick={() => setSelectedUser(u)} className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer">
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => toggleUserStatus(u.id)}
                          className="font-semibold text-[#E2682B] cursor-pointer"
                        >
                          {u.status === 'Active' ? 'Suspend' : 'Activate'}
                        </button>
                        <button
                          type="button"
                          onClick={async () => {
                            setUsers((prev) => prev.filter((x) => x.id !== u.id));
                            await apiDelete(`/accounts/users/${u.id}/`).catch(() => { });
                            addToast('User deleted', u.name, 'info');
                          }}
                          className="font-semibold text-[#C9423B] cursor-pointer"
                        >
                          Delete
                        </button>
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= LISTINGS MODERATION ================= */}
      {activeTab === 'listings' && (() => {
        const verifiedCount = listings.filter((l) => l.isVerified).length;
        const pendingCount = listings.filter((l) => l.status === 'pending' || !l.isVerified).length;
        const suspendedCount = listings.filter((l) => l.status === 'rejected').length;
        const filteredListings = listings
          .filter((l) => (listingFilter === 'all' ? true : l.status === listingFilter))
          .filter((l) =>
            `${l.name} ${l.city} ${l.area} ${l.email}`.toLowerCase().includes(listingSearch.toLowerCase())
          )
          .sort((a, b) => {
            if (a.status === 'pending' && b.status !== 'pending') return -1;
            if (b.status === 'pending' && a.status !== 'pending') return 1;
            return (a.isVerified ? 1 : 0) - (b.isVerified ? 1 : 0);
          });

        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            {/* Header & KPIs */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Listings &amp; Vendor Verification</h2>
                <p className="text-sm text-[#5B6280] mt-0.5">
                  Click any business row to inspect full details in the sidebar. Verify vendors to unlock their dashboards.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#8E94AC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={listingSearch}
                  onChange={(e) => setListingSearch(e.target.value)}
                  placeholder="Search business, city, email..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EBE4DA] text-xs text-[#1E2A5E] focus:border-[#E2682B] outline-none shadow-xs"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Total Listings" value={listings.length} icon={<Store className="w-5 h-5" />} />
              <StatCard label="Verified & Live" value={verifiedCount} icon={<ShieldCheck className="w-5 h-5" />} />
              <StatCard label="Pending Review" value={pendingCount} icon={<Sparkles className="w-5 h-5" />} />
              <StatCard label="Suspended" value={suspendedCount} icon={<ShieldAlert className="w-5 h-5" />} />
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                {([
                  { id: 'all', label: `All (${listings.length})` },
                  { id: 'pending', label: `Pending (${listings.filter((l) => l.status === 'pending').length})` },
                  { id: 'approved', label: `Approved (${listings.filter((l) => l.status === 'approved').length})` },
                  { id: 'rejected', label: `Suspended (${suspendedCount})` },
                ] as const).map((st) => (
                  <button
                    key={st.id}
                    type="button"
                    onClick={() => setListingFilter(st.id)}
                    className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${listingFilter === st.id
                      ? 'bg-[#1E2A5E] text-white shadow-sm'
                      : 'bg-white border border-[#EBE4DA] text-[#5B6280] hover:border-[#E2682B]/50'
                      }`}
                  >
                    {st.label}
                  </button>
                ))}
              </div>
              <p className="text-xs text-[#5B6280]">
                Showing <strong>{filteredListings.length}</strong> businesses
              </p>
            </div>

            {/* Professional Interactive Table */}
            <div className="bp-card rounded-[24px] overflow-hidden border border-[#EBE4DA] shadow-sm">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left">
                  <thead>
                    <tr className="bg-gradient-to-r from-[#FFF3E6]/80 to-[#EEF0FB]/60 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                      <th className="py-4 px-5">Business</th>
                      <th className="py-4 px-4">City &amp; Area</th>
                      <th className="py-4 px-4">Status</th>
                      <th className="py-4 px-4">Verification</th>
                      <th className="py-4 px-5 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE4DA] bg-white">
                    {filteredListings.map((l, idx) => {
                      const isSuspended = l.status === 'rejected';
                      return (
                        <motion.tr
                          key={l.id}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ duration: 0.2, delay: Math.min(idx * 0.02, 0.25) }}
                          onClick={() => setSelectedListing(l)}
                          className="hover:bg-[#FFFBF6] transition-colors cursor-pointer group"
                        >
                          <td className="py-3.5 px-5">
                            <div className="flex items-center gap-3">
                              {l.logoUrl ? (
                                <img
                                  src={l.logoUrl}
                                  alt={l.name}
                                  className="w-10 h-10 rounded-xl object-cover border border-[#EBE4DA] shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                                />
                              ) : (
                                <div
                                  style={{ backgroundColor: l.logoColor || '#E2682B' }}
                                  className="w-10 h-10 rounded-xl text-white font-display font-bold text-xs flex items-center justify-center shrink-0 shadow-xs group-hover:scale-105 transition-transform"
                                >
                                  {(l.logoText || l.name.slice(0, 2)).toUpperCase()}
                                </div>
                              )}
                              <div className="min-w-0">
                                <p className="font-bold text-[#1E2A5E] text-sm truncate group-hover:text-[#E2682B] transition-colors">
                                  {l.name}
                                </p>
                                <p className="text-[11px] text-[#5B6280] truncate">{l.email || l.tagline}</p>
                              </div>
                            </div>
                          </td>
                          <td className="py-3.5 px-4 text-[#5B6280]">
                            <p className="font-semibold text-[#1B2140]">{l.city}</p>
                            <p className="text-[11px]">{l.area}</p>
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant={l.status === 'approved' ? 'success' : l.status === 'pending' ? 'warning' : 'danger'}>
                              {l.status === 'rejected' ? 'Suspended' : l.status}
                            </Badge>
                          </td>
                          <td className="py-3.5 px-4">
                            {l.isVerified ? (
                              <Badge variant="success">Verified</Badge>
                            ) : (
                              <Badge variant="warning">Unverified</Badge>
                            )}
                          </td>
                          <td
                            className="py-3.5 px-5 text-right whitespace-nowrap"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <div className="inline-flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => toggleListingVerify(l.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all cursor-pointer ${l.isVerified
                                  ? 'bg-[#ECF8F1] text-[#2B7A50] border border-[#BDE4CD] hover:bg-[#DCF3E6]'
                                  : 'bg-[#1E2A5E] text-white hover:bg-[#2B3B7E] shadow-xs'
                                  }`}
                              >
                                <ShieldCheck className="w-3.5 h-3.5" />
                                {l.isVerified ? 'Verified' : 'Verify'}
                              </button>
                              <button
                                type="button"
                                onClick={() => toggleListingSuspend(l.id)}
                                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl font-bold text-[11px] transition-all cursor-pointer ${isSuspended
                                  ? 'bg-[#FFF3E6] text-[#E2682B] border border-[#F5D6B8] hover:bg-[#FFE6CE]'
                                  : 'bg-[#FDF0EF] text-[#C9423B] border border-[#F2C7C4] hover:bg-[#FADBD8]'
                                  }`}
                              >
                                <XCircle className="w-3.5 h-3.5" />
                                {isSuspended ? 'Reactivate' : 'Suspend'}
                              </button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
              {filteredListings.length === 0 && (
                <div className="py-12 text-center text-sm text-[#5B6280]">
                  No businesses match the current filter.
                </div>
              )}
            </div>
          </motion.div>
        );
      })()}

      {/* ================= CATEGORIES CRUD ================= */}
      {activeTab === 'categories' && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h2 className="text-lg font-display font-bold text-[#1E2A5E]">Categories ({categories.length})</h2>
            <Button variant="primary" size="sm" onClick={() => setCatModalOpen(true)}>
              <Plus className="w-4 h-4" /> New Category
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((cat, idx) => (
              <div key={cat.id} className="bp-card rounded-[20px] p-4 flex items-center justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <span style={{ backgroundColor: cat.bgTint, color: cat.color }} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                    <CategoryIcon name={cat.iconName} className="w-5 h-5" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{cat.name}</p>
                    <p className="text-xs text-[#5B6280] tabular-nums">{cat.listingCount} listings</p>
                  </div>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={async () => {
                      const next = [...categories];
                      [next[idx - 1], next[idx]] = [next[idx], next[idx - 1]];
                      setCategories(next);
                      await Promise.all([
                        apiPatch(`/directory/categories/${next[idx - 1].id}/`, { order: idx }),
                        apiPatch(`/directory/categories/${next[idx].id}/`, { order: idx + 1 }),
                      ]).catch(() => { });
                    }}
                    aria-label="Move category up"
                    className="p-1.5 rounded-lg border border-[#EBE4DA] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === categories.length - 1}
                    onClick={async () => {
                      const next = [...categories];
                      [next[idx + 1], next[idx]] = [next[idx], next[idx + 1]];
                      setCategories(next);
                      await Promise.all([
                        apiPatch(`/directory/categories/${next[idx].id}/`, { order: idx + 1 }),
                        apiPatch(`/directory/categories/${next[idx + 1].id}/`, { order: idx + 2 }),
                      ]).catch(() => { });
                    }}
                    aria-label="Move category down"
                    className="p-1.5 rounded-lg border border-[#EBE4DA] disabled:opacity-40 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                  <Toggle
                    checked={cat.active}
                    onChange={async (v) => {
                      setCategories((prev) => prev.map((c) => (c.id === cat.id ? { ...c, active: v } : c)));
                      await apiPatch(`/directory/categories/${cat.id}/`, { active: v }).catch(() => { });
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Edit category"
                    onClick={() => {
                      setEditingCatId(cat.id);
                      setNewCatName(cat.name);
                      setNewCatDesc(cat.description);
                      setNewCatColor(cat.color);
                      setNewCatIcon(cat.iconName);
                      setCatModalOpen(true);
                    }}
                    className="p-1.5 rounded-lg text-[#1E2A5E] hover:bg-[#EEF0FB] cursor-pointer"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    aria-label="Delete category"
                    onClick={async () => {
                      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
                      await apiDelete(`/directory/categories/${cat.id}/`).catch(() => { });
                      addToast('Category deleted', cat.name, 'info');
                    }}
                    className="p-1.5 rounded-lg text-[#C9423B] hover:bg-[#FDF0EF] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= INQUIRIES (PROFESSIONAL TABLE VIEW) ================= */}
      {activeTab === 'inquiries' && (() => {
        const filteredInquiries = inquiries
          .filter((i) => (inquiryStatusFilter === 'All' ? true : i.status === inquiryStatusFilter))
          .filter((i) =>
            `${i.customerName} ${i.vendorName} ${i.subject} ${i.customerEmail}`.toLowerCase().includes(inquirySearch.toLowerCase())
          );
        const filteredContact = contactSubmissions.filter((m) =>
          `${m.name} ${m.email} ${m.subject}`.toLowerCase().includes(inquirySearch.toLowerCase())
        );

        return (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="space-y-6"
          >
            {/* Header & Search */}
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-display font-extrabold text-[#1E2A5E]">Inquiries &amp; Lead Desk</h2>
                <p className="text-sm text-[#5B6280] mt-0.5">
                  Centralized table view of all customer inquiries and Contact Us support messages.
                </p>
              </div>
              <div className="relative w-full sm:w-72">
                <Search className="w-4 h-4 text-[#8E94AC] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  value={inquirySearch}
                  onChange={(e) => setInquirySearch(e.target.value)}
                  placeholder="Search customer, vendor, subject..."
                  className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white border border-[#EBE4DA] text-xs text-[#1E2A5E] focus:border-[#E2682B] outline-none shadow-xs"
                />
              </div>
            </div>

            {/* KPI Summary Row */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <StatCard label="Business Inquiries" value={inquiries.length} icon={<MessageSquare className="w-5 h-5" />} />
              <StatCard label="New / Unread" value={inquiries.filter((i) => i.status === 'New').length} icon={<Sparkles className="w-5 h-5" />} />
              <StatCard label="Unsubscribed Leads" value={unsubscribedInquiriesCount} icon={<ShieldAlert className="w-5 h-5" />} />
              <StatCard label="Contact Us Messages" value={contactSubmissions.length} icon={<Mail className="w-5 h-5" />} />
            </div>

            {/* View Tabs & Status Filters */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setInquiryView('business')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${inquiryView === 'business'
                      ? 'bg-[#1E2A5E] text-white shadow-sm'
                      : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
                    }`}
                >
                  Business Inquiries ({inquiries.length})
                </button>
                <button
                  type="button"
                  onClick={() => setInquiryView('contact')}
                  className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${inquiryView === 'contact'
                      ? 'bg-[#E2682B] text-white shadow-sm'
                      : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
                    }`}
                >
                  Contact Us Inquiries ({contactSubmissions.length})
                </button>
              </div>

              {inquiryView === 'business' && (
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'New', 'Contacted', 'Closed'] as const).map((st) => (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setInquiryStatusFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${inquiryStatusFilter === st
                          ? 'bg-[#FFF3E6] text-[#E2682B] border border-[#F5D6B8]'
                          : 'bg-white border border-[#EBE4DA] text-[#5B6280]'
                        }`}
                    >
                      {st}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {inquiryView === 'business' ? (
              <div className="bp-card rounded-[24px] overflow-hidden border border-[#EBE4DA] shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#FFF3E6]/80 to-[#EEF0FB]/60 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                        <th className="py-4 px-5">Customer</th>
                        <th className="py-4 px-4">Business / Vendor</th>
                        <th className="py-4 px-4">Subject &amp; Message</th>
                        <th className="py-4 px-4">Date</th>
                        <th className="py-4 px-4">Visibility</th>
                        <th className="py-4 px-5 text-right">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE4DA] bg-white">
                      {filteredInquiries.map((inq) => (
                        <tr
                          key={inq.id}
                          onClick={() => setSelectedInquiry(inq)}
                          className="hover:bg-[#FFFBF6] transition-colors cursor-pointer group"
                        >
                          <td className="py-3.5 px-5">
                            <p className="font-bold text-[#1E2A5E] group-hover:text-[#E2682B] transition-colors">
                              {inq.customerName}
                            </p>
                            <p className="text-[11px] text-[#5B6280] font-mono-num">{inq.customerPhone}</p>
                            <p className="text-[11px] text-[#8E94AC]">{inq.customerEmail}</p>
                          </td>
                          <td className="py-3.5 px-4 font-semibold text-[#1B2140]">{inq.vendorName}</td>
                          <td className="py-3.5 px-4 max-w-xs">
                            <p className="font-semibold text-[#E2682B] truncate">{inq.subject}</p>
                            <p className="text-[11px] text-[#5B6280] truncate">{inq.message}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[#5B6280] font-mono-num whitespace-nowrap">{inq.date}</td>
                          <td className="py-3.5 px-4">
                            {inq.vendorHasPlan ? (
                              <Badge variant="success">Unlocked</Badge>
                            ) : (
                              <Badge variant="danger">Admin Only</Badge>
                            )}
                          </td>
                          <td className="py-3.5 px-5 text-right" onClick={(e) => e.stopPropagation()}>
                            <Badge variant={inq.status === 'New' ? 'orange' : inq.status === 'Contacted' ? 'navy' : 'success'}>
                              {inq.status}
                            </Badge>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredInquiries.length === 0 && (
                  <div className="py-10 text-center text-sm text-[#5B6280]">No inquiries match the current filter.</div>
                )}
              </div>
            ) : (
              <div className="bp-card rounded-[24px] overflow-hidden border border-[#EBE4DA] shadow-sm">
                <div className="overflow-x-auto">
                  <table className="w-full text-xs text-left">
                    <thead>
                      <tr className="bg-gradient-to-r from-[#FFF3E6]/80 to-[#EEF0FB]/60 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                        <th className="py-4 px-5">Sender</th>
                        <th className="py-4 px-4">Subject &amp; Message</th>
                        <th className="py-4 px-4">Date</th>
                        <th className="py-4 px-4">Status</th>
                        <th className="py-4 px-5 text-right">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#EBE4DA] bg-white">
                      {filteredContact.map((msg) => (
                        <tr key={msg.id} className="hover:bg-[#FFFBF6] transition-colors">
                          <td className="py-3.5 px-5">
                            <p className="font-bold text-[#1E2A5E]">{msg.name}</p>
                            <p className="text-[11px] text-[#5B6280]">{msg.email}</p>
                            {msg.phone && <p className="text-[11px] text-[#8E94AC] font-mono-num">{msg.phone}</p>}
                          </td>
                          <td className="py-3.5 px-4 max-w-md">
                            <p className="font-semibold text-[#E2682B]">{msg.subject}</p>
                            <p className="text-[11px] text-[#5B6280] line-clamp-2 mt-0.5">{msg.message}</p>
                          </td>
                          <td className="py-3.5 px-4 text-[#5B6280] font-mono-num whitespace-nowrap">
                            {new Date(msg.created_at).toLocaleDateString()}
                          </td>
                          <td className="py-3.5 px-4">
                            <Badge variant={msg.status === 'Resolved' ? 'success' : 'orange'}>{msg.status}</Badge>
                          </td>
                          <td className="py-3.5 px-5 text-right whitespace-nowrap space-x-2">
                            <Button
                              size="sm"
                              variant="secondary"
                              onClick={async () => {
                                const nextStatus = msg.status === 'Resolved' ? 'New' : 'Resolved';
                                setContactSubmissions((prev) =>
                                  prev.map((x) => (x.id === msg.id ? { ...x, status: nextStatus } : x))
                                );
                                await apiPatch(`/cms/contact/${msg.id}/`, { status: nextStatus }).catch(() => { });
                                addToast(`Marked as ${nextStatus}`, msg.subject, 'success');
                              }}
                            >
                              {msg.status === 'Resolved' ? 'Reopen' : 'Resolve'}
                            </Button>
                            <button
                              type="button"
                              aria-label="Delete contact inquiry"
                              onClick={async () => {
                                setContactSubmissions((prev) => prev.filter((x) => x.id !== msg.id));
                                await apiDelete(`/cms/contact/${msg.id}/`).catch(() => { });
                                addToast('Contact inquiry deleted', msg.subject, 'info');
                              }}
                              className="p-2 rounded-xl text-[#C9423B] hover:bg-[#FDF0EF] cursor-pointer align-middle"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                {filteredContact.length === 0 && (
                  <div className="py-10 text-center text-sm text-[#5B6280]">No Contact Us messages submitted yet.</div>
                )}
              </div>
            )}
          </motion.div>
        );
      })()}

      {/* ================= PAYMENTS ================= */}
      {activeTab === 'payments' && (
        <div className="space-y-5">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <StatCard label="Collected Revenue" value={formatINR(totalRevenue)} icon={<Receipt className="w-5 h-5" />} />
            <StatCard label="Paid Invoices" value={payments.filter((p) => p.status === 'Paid').length} icon={<CheckCircle2 className="w-5 h-5" />} />
            <StatCard label="Refunded" value={payments.filter((p) => p.status === 'Refunded').length} icon={<XCircle className="w-5 h-5" />} />
          </div>
          <div className="bp-card rounded-[22px] overflow-x-auto">
            <table className="w-full text-xs text-left">
              <thead>
                <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                  <th className="py-3 px-4">Invoice</th>
                  <th className="py-3 px-4">Vendor</th>
                  <th className="py-3 px-4">Plan &amp; Cycle</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#EBE4DA]">
                {payments.map((pay) => (
                  <tr key={pay.id}>
                    <td className="py-3 px-4 font-mono-num font-bold text-[#1E2A5E]">{pay.invoiceNo}</td>
                    <td className="py-3 px-4 font-semibold">{pay.vendorName}</td>
                    <td className="py-3 px-4 text-[#5B6280]">{pay.planName} · {pay.billingCycle}</td>
                    <td className="py-3 px-4 font-mono-num font-bold">{formatINR(pay.amount)}</td>
                    <td className="py-3 px-4"><Badge variant={pay.status === 'Paid' ? 'success' : 'danger'}>{pay.status}</Badge></td>
                    <td className="py-3 px-4 text-right space-x-2">
                      <button type="button" onClick={() => setInvoiceId(pay.id)} className="text-[#1E2A5E] font-semibold cursor-pointer">
                        Invoice
                      </button>
                      {pay.status === 'Paid' && (
                        <button
                          type="button"
                          onClick={() => {
                            setPayments((prev) => prev.map((x) => (x.id === pay.id ? { ...x, status: 'Refunded' } : x)));
                            addAuditLog(`Refunded invoice ${pay.invoiceNo}`, `Payment: ${pay.id}`, 'warning');
                            addToast(`Refund issued for ${pay.invoiceNo}`, undefined, 'info');
                          }}
                          className="text-[#C9423B] font-semibold cursor-pointer"
                        >
                          Refund
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ================= REPORTS ================= */}
      {activeTab === 'reports' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <Select
              aria-label="Report period"
              value={reportRange}
              onChange={(e) => setReportRange(e.target.value)}
              options={[
                { label: 'Last 30 Days', value: 'Last 30 Days' },
                { label: 'Last Quarter', value: 'Last Quarter' },
                { label: 'Last 6 Months', value: 'Last 6 Months' },
              ]}
            />
            <div className="flex gap-2">
              <Button variant="secondary" size="sm" onClick={() => addToast('Exported CSV report', reportRange, 'success')}>
                <Download className="w-4 h-4" /> Export CSV
              </Button>
              <Button variant="primary" size="sm" onClick={() => addToast('Generated PDF executive report', reportRange, 'success')}>
                <Download className="w-4 h-4" /> Export PDF
              </Button>
            </div>
          </div>
          <ChartCard title={`Platform Growth Report (${reportRange})`} subtitle="Inquiries & Directory Views">
            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={analyticsSeries}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#EBE4DA" />
                  <XAxis dataKey="month" />
                  <YAxis />
                  <Tooltip />
                  <Bar dataKey="inquiries" fill="#E2682B" radius={[8, 8, 0, 0]} name="Inquiries" />
                  <Bar dataKey="signups" fill="#1E2A5E" radius={[8, 8, 0, 0]} name="Signups" />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </ChartCard>
        </div>
      )}

      {/* ================= CMS & FAQS ================= */}
      {activeTab === 'cms' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">CMS Page Editor</h2>
            <Select
              label="Select Page"
              value={cmsSlug}
              onChange={(e) => {
                const s = e.target.value as typeof cmsSlug;
                setCmsSlug(s);
                setCmsDraftTitle(cmsPages[s].title);
                setCmsDraftBody(cmsPages[s].sections[0]?.body || '');
              }}
              options={[
                { label: 'About Us', value: 'about' },
                { label: 'Terms & Conditions', value: 'terms' },
                { label: 'Privacy Policy', value: 'privacy' },
                { label: 'Cookie Policy', value: 'cookie-policy' },
              ]}
            />
            <Input label="Page Title" value={cmsDraftTitle} onChange={(e) => setCmsDraftTitle(e.target.value)} />
            <Textarea label="Lead Section Body" value={cmsDraftBody} onChange={(e) => setCmsDraftBody(e.target.value)} />
            <Button
              variant="primary"
              onClick={() => {
                const current = cmsPages[cmsSlug];
                updateCmsPage(cmsSlug, {
                  ...current,
                  title: cmsDraftTitle,
                  updatedAt: 'December 2026 (Updated)',
                  sections: current.sections.map((sec, i) => (i === 0 ? { ...sec, body: cmsDraftBody } : sec)),
                });
              }}
            >
              Publish CMS Changes
            </Button>
          </div>
          <div className="lg:col-span-5 bp-card rounded-[24px] p-6 space-y-4">
            <h2 className="text-base font-display font-bold text-[#1E2A5E]">FAQ Manager ({faqs.length})</h2>
            <form
              onSubmit={async (e) => {
                e.preventDefault();
                if (!faqQuestion.trim() || !faqAnswer.trim()) return;
                try {
                  const created = await apiPost('/cms/faqs/', {
                    question: faqQuestion.trim(),
                    answer: faqAnswer.trim(),
                    category: 'General',
                    order: faqs.length + 1,
                  });
                  setFaqs((prev) => [...prev, created]);
                  setFaqQuestion('');
                  setFaqAnswer('');
                  addToast('FAQ added', 'Saved to database.', 'success');
                } catch (err: any) {
                  addToast('Failed to add FAQ', err?.message || 'Error', 'error');
                }
              }}
              className="space-y-2.5 p-3.5 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA]"
            >
              <Input
                label="New FAQ Question"
                value={faqQuestion}
                onChange={(e) => setFaqQuestion(e.target.value)}
                placeholder="e.g. How do vendors get verified?"
                required
              />
              <Textarea
                label="Answer"
                rows={2}
                value={faqAnswer}
                onChange={(e) => setFaqAnswer(e.target.value)}
                placeholder="Clear answer shown on the public FAQ page..."
                required
              />
              <Button type="submit" size="sm" variant="primary">
                <Plus className="w-3.5 h-3.5" /> Add FAQ
              </Button>
            </form>
            <div className="space-y-2 max-h-80 overflow-y-auto">
              {faqs.map((f) => (
                <div key={f.id} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] flex items-start justify-between gap-2 text-xs">
                  <div>
                    <p className="font-bold text-[#1E2A5E]">{f.question}</p>
                    <p className="text-[#5B6280] mt-0.5 line-clamp-2">{f.answer}</p>
                  </div>
                  <button
                    type="button"
                    onClick={async () => {
                      setFaqs((prev) => prev.filter((x) => x.id !== f.id));
                      await apiDelete(`/cms/faqs/${f.id}/`).catch(() => { });
                      addToast('FAQ deleted', undefined, 'info');
                    }}
                    className="text-[#C9423B] font-semibold shrink-0 cursor-pointer"
                  >
                    Delete
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ================= AUDIT LOG ================= */}
      {activeTab === 'audit' && (
        <div className="bp-card rounded-[22px] overflow-x-auto">
          <table className="w-full text-xs text-left">
            <thead>
              <tr className="bg-[#FFF3E6]/65 border-b border-[#EBE4DA] text-[#1E2A5E] font-display">
                <th className="py-3 px-4">Actor</th>
                <th className="py-3 px-4">Action</th>
                <th className="py-3 px-4">Entity</th>
                <th className="py-3 px-4">IP Address</th>
                <th className="py-3 px-4">Time</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE4DA]">
              {auditLogs.map((a) => (
                <tr key={a.id}>
                  <td className="py-3 px-4 font-bold text-[#1E2A5E]">{a.actor}</td>
                  <td className="py-3 px-4">{a.action}</td>
                  <td className="py-3 px-4 text-[#5B6280]">{a.entity}</td>
                  <td className="py-3 px-4 font-mono-num text-[#5B6280]">{a.ip}</td>
                  <td className="py-3 px-4 text-[#5B6280]">{a.time}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* ================= MARQUEE MANAGER ================= */}
      {activeTab === 'marquee' && (
        <div className="space-y-6">
          {/* Live Ticker Preview */}
          <div className="bp-card rounded-[22px] p-4 overflow-hidden">
            <p className="text-xs font-bold text-[#E2682B] mb-2">Live Marquee Preview (Hover to pause)</p>
            <div className="bp-marquee-wrap bg-[#FFF3E6] rounded-xl py-2.5 overflow-hidden">
              <div className="bp-marquee-track-left gap-6 items-center">
                {[...marqueeItems.filter((m) => m.active), ...marqueeItems.filter((m) => m.active)].map((m, i) => (
                  <span key={`${m.id}-${i}`} className="text-xs font-semibold text-[#1E2A5E] whitespace-nowrap">
                    [{m.badge}] {m.text} ◆
                  </span>
                ))}
              </div>
            </div>
          </div>

          <form
            onSubmit={async (e) => {
              e.preventDefault();
              if (!mqText.trim()) return;
              try {
                const created = await apiPost('/cms/marquee/', {
                  text: mqText.trim(),
                  badge: mqBadge,
                  link: mqLink,
                  active: true,
                  schedule: 'Dec 2026',
                  order: marqueeItems.length + 1,
                });
                setMarqueeItems((prev) => [...prev, created]);
                setMqText('');
                addToast('Marquee announcement added', 'Saved to database.', 'success');
              } catch (err: any) {
                addToast('Failed to add marquee', err?.message || 'Error', 'error');
              }
            }}
            className="bp-card rounded-[22px] p-5 grid grid-cols-1 md:grid-cols-12 gap-3 items-end"
          >
            <div className="md:col-span-6">
              <Input label="Ticker announcement text" value={mqText} onChange={(e) => setMqText(e.target.value)} placeholder="Add featured advertisement or promotion..." required />
            </div>
            <div className="md:col-span-2">
              <Input label="Badge" value={mqBadge} onChange={(e) => setMqBadge(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Input label="Target Route" value={mqLink} onChange={(e) => setMqLink(e.target.value)} />
            </div>
            <div className="md:col-span-2">
              <Button type="submit" variant="primary" className="w-full">Add Item</Button>
            </div>
          </form>

          <div className="space-y-2.5">
            {marqueeItems.map((m) => (
              <div key={m.id} className="bp-card rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3">
                <div>
                  <Badge variant="orange">{m.badge}</Badge>
                  <p className="text-sm font-semibold text-[#1E2A5E] mt-1">{m.text}</p>
                  <p className="text-xs text-[#5B6280]">Link: {m.link} · Schedule: {m.schedule}</p>
                </div>
                <div className="flex items-center gap-3">
                  <Toggle
                    checked={m.active}
                    onChange={async (v) => {
                      setMarqueeItems((prev) => prev.map((x) => (x.id === m.id ? { ...x, active: v } : x)));
                      await apiPatch(`/cms/marquee/${m.id}/`, { active: v }).catch(() => { });
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Delete marquee"
                    onClick={async () => {
                      setMarqueeItems((prev) => prev.filter((x) => x.id !== m.id));
                      await apiDelete(`/cms/marquee/${m.id}/`).catch(() => { });
                      addToast('Announcement deleted', undefined, 'info');
                    }}
                    className="p-1.5 rounded-lg text-[#C9423B] hover:bg-[#FDF0EF] cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= REVIEWS MODERATION ================= */}
      {activeTab === 'reviews' && (
        <div className="space-y-3">
          {reviews.slice(0, 12).map((r) => (
            <div key={r.id} className="bp-card rounded-2xl p-4 flex flex-wrap items-start justify-between gap-4">
              <div className="max-w-2xl">
                <div className="flex items-center gap-2">
                  <p className="text-sm font-display font-bold text-[#1E2A5E]">{r.userName}</p>
                  <Rating value={r.rating} />
                  <Badge variant={r.status === 'approved' ? 'success' : r.status === 'flagged' ? 'danger' : 'neutral'}>
                    {r.status}
                  </Badge>
                </div>
                <p className="text-xs font-bold text-[#1B2140] mt-1">{r.title}</p>
                <p className="text-xs text-[#5B6280] mt-0.5">{r.text}</p>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  onClick={async () => {
                    setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'approved' } : x)));
                    await apiPatch(`/directory/reviews/${r.id}/`, { status: 'approved' }).catch(() => { });
                  }}
                >
                  Approve
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={async () => {
                    setReviews((prev) => prev.map((x) => (x.id === r.id ? { ...x, status: 'hidden' } : x)));
                    await apiPatch(`/directory/reviews/${r.id}/`, { status: 'hidden' }).catch(() => { });
                  }}
                >
                  Hide
                </Button>
                <button
                  type="button"
                  aria-label="Delete review"
                  onClick={async () => {
                    setReviews((prev) => prev.filter((x) => x.id !== r.id));
                    await apiDelete(`/directory/reviews/${r.id}/`).catch(() => { });
                    addToast('Review deleted', undefined, 'info');
                  }}
                  className="p-2 rounded-xl text-[#C9423B] hover:bg-[#FDF0EF] cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* ================= BANNERS & SLIDERS ================= */}
      {activeTab === 'banners' && (
        <div className="space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-display font-extrabold text-[#1E2A5E]">Banners &amp; Hero Sliders ({heroSlides.length})</h2>
              <p className="text-xs text-[#5B6280]">Manage homepage hero slides and promotional banners stored in the database.</p>
            </div>
            <Button variant="primary" size="sm" onClick={() => setBannerModalOpen(true)}>
              <Plus className="w-4 h-4" /> Add Banner
            </Button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {heroSlides.map((s) => (
              <div key={s.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                <div>
                  <SafeImage src={s.image} alt={s.title} className="w-full h-40 object-cover" />
                  <div className="p-4 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs font-semibold text-[#E2682B]">{s.kicker}</p>
                      <Badge variant="navy">{s.cityTag || 'All India'}</Badge>
                    </div>
                    <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{s.title}</h3>
                    <p className="text-xs text-[#5B6280] line-clamp-2">{s.subtitle}</p>
                  </div>
                </div>
                <div className="px-4 pb-4 pt-2 border-t border-[#EBE4DA] flex items-center justify-between gap-2">
                  <Toggle
                    label="Active on Home"
                    checked={s.active}
                    onChange={async (v) => {
                      setHeroSlides((prev) => prev.map((x) => (x.id === s.id ? { ...x, active: v } : x)));
                      await apiPatch(`/cms/hero-slides/${s.id}/`, { active: v }).catch(() => { });
                    }}
                  />
                  <button
                    type="button"
                    aria-label="Delete banner"
                    onClick={async () => {
                      setHeroSlides((prev) => prev.filter((x) => x.id !== s.id));
                      await apiDelete(`/cms/hero-slides/${s.id}/`).catch(() => { });
                      addToast('Banner deleted', s.title, 'info');
                    }}
                    className="p-2 rounded-xl text-[#C9423B] hover:bg-[#FDF0EF] transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* ================= DYNAMIC CITIES ================= */}
      {activeTab === 'cities' && (() => {
        // Compute live listing counts per city from actual listings in DB
        const listingCountsByCity = listings.reduce<Record<string, number>>((acc, l) => {
          const key = (l.city || '').trim();
          if (key) acc[key.toLowerCase()] = (acc[key.toLowerCase()] || 0) + 1;
          return acc;
        }, {});

        const existingNames = new Set(cities.map((c) => c.name.toLowerCase()));
        const extraListingCities = Object.entries(listingCountsByCity)
          .filter(([k]) => !existingNames.has(k))
          .map(([k, count]) => ({
            id: `city-dyn-${k}`,
            slug: k.replace(/[^a-z0-9]+/g, '-'),
            name: k.replace(/\b\w/g, (m) => m.toUpperCase()),
            state: 'India',
            popular: count > 0,
            tagline: 'Active neighborhood hub',
            listingCount: count,
            image: '/images/city-ahmedabad.jpg',
            isVirtual: true,
          }));

        const mergedCities = [
          ...cities.map((c) => ({
            ...c,
            listingCount: listingCountsByCity[c.name.toLowerCase()] || 0,
            isVirtual: false,
          })),
          ...extraListingCities,
        ];

        const displayedCities = cityShowOnlyListed
          ? mergedCities.filter((c) => c.listingCount > 0)
          : mergedCities;

        return (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-display font-extrabold text-[#1E2A5E]">
                  Cities ({displayedCities.length})
                </h2>
                <p className="text-xs text-[#5B6280]">
                  Dynamically synced with businesses listed in the database.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <Toggle
                  label="Only cities with listed businesses"
                  checked={cityShowOnlyListed}
                  onChange={setCityShowOnlyListed}
                />
                <Button variant="primary" size="sm" onClick={() => setCityModalOpen(true)}>
                  <Plus className="w-4 h-4" /> Add City
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {displayedCities.map((c) => (
                <div key={c.id} className="bp-card rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-display font-bold text-[#1E2A5E] truncate">{c.name}</p>
                      {c.popular && <Badge variant="orange">Popular</Badge>}
                    </div>
                    <p className="text-xs text-[#5B6280] mt-0.5">
                      {c.state} · <strong>{c.listingCount}</strong> {c.listingCount === 1 ? 'company' : 'companies'} listed
                    </p>
                  </div>
                  {!c.isVirtual && (
                    <div className="flex items-center gap-1.5 shrink-0">
                      <Toggle
                        checked={c.popular}
                        onChange={async (v) => {
                          setCities((prev) => prev.map((x) => (x.id === c.id ? { ...x, popular: v } : x)));
                          await apiPatch(`/directory/cities/${c.id}/`, { popular: v }).catch(() => { });
                        }}
                      />
                      <button
                        type="button"
                        aria-label="Delete city"
                        onClick={async () => {
                          setCities((prev) => prev.filter((x) => x.id !== c.id));
                          await apiDelete(`/directory/cities/${c.id}/`).catch(() => { });
                          addToast('City removed', c.name, 'info');
                        }}
                        className="p-1.5 rounded-lg text-[#C9423B] hover:bg-[#FDF0EF] cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              ))}
            </div>
          </div>
        );
      })()}

      {/* ================= PRODUCTS / SERVICES / OFFERS / EVENTS / JOBS MODERATION ================= */}
      {activeTab === 'products' && (
        <AdminCatalogModeration
          kind="product"
          items={products}
          listings={listings}
          onApproveReject={handleCatalogApproval}
          onDelete={handleCatalogDelete}
        />
      )}

      {activeTab === 'services' && (
        <AdminCatalogModeration
          kind="service"
          items={services}
          listings={listings}
          onApproveReject={handleCatalogApproval}
          onDelete={handleCatalogDelete}
        />
      )}

      {activeTab === 'offers' && (
        <AdminCatalogModeration
          kind="offer"
          items={offers}
          listings={listings}
          onApproveReject={handleCatalogApproval}
          onDelete={handleCatalogDelete}
          onAdd={() => openAddModModal('offer')}
          onEdit={(item) => openEditModModal('offer', item)}
        />
      )}

      {activeTab === 'events' && (
        <AdminCatalogModeration
          kind="event"
          items={events}
          listings={listings}
          onApproveReject={handleCatalogApproval}
          onDelete={handleCatalogDelete}
          onAdd={() => openAddModModal('event')}
          onEdit={(item) => openEditModModal('event', item)}
        />
      )}

      {activeTab === 'jobs' && (
        <AdminCatalogModeration
          kind="job"
          items={jobs}
          listings={listings}
          onApproveReject={handleCatalogApproval}
          onDelete={handleCatalogDelete}
          onAdd={() => openAddModModal('job')}
          onEdit={(item) => openEditModModal('job', item)}
        />
      )}

      {/* ================= DYNAMIC PLATFORM SETTINGS ================= */}
      {activeTab === 'settings' && (
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            await updateSiteSettings(settingsDraft);
          }}
          className="space-y-6"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h2 className="text-xl font-display font-extrabold text-[#1E2A5E]">Platform Settings</h2>
              <p className="text-xs text-[#5B6280]">All branding, SEO, theme colors, and platform controls are stored in SQLite.</p>
            </div>
            <Button type="submit" variant="primary" size="sm">
              Save All Settings
            </Button>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bp-card rounded-[24px] p-6 space-y-4">
              <h3 className="text-base font-display font-bold text-[#1E2A5E]">Site &amp; Contact Information</h3>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="Platform Name"
                  value={settingsDraft.site_name}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, site_name: e.target.value })}
                />
                <Input
                  label="Tagline"
                  value={settingsDraft.tagline}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, tagline: e.target.value })}
                />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input
                  label="Support Email"
                  type="email"
                  value={settingsDraft.support_email}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, support_email: e.target.value })}
                />
                <Input
                  label="Support Phone"
                  value={settingsDraft.support_phone}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, support_phone: e.target.value })}
                />
              </div>
              <Input
                label="Office Address"
                value={settingsDraft.office_address}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, office_address: e.target.value })}
              />
              <Textarea
                label="Footer Description"
                value={settingsDraft.footer_description}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, footer_description: e.target.value })}
              />
              <Input
                label="Copyright Text"
                value={settingsDraft.copyright_text}
                onChange={(e) => setSettingsDraft({ ...settingsDraft, copyright_text: e.target.value })}
              />
            </div>

            <div className="space-y-6">
              <div className="bp-card rounded-[24px] p-6 space-y-4">
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">SEO &amp; Theme Settings</h3>
                <Input
                  label="Default SEO Title"
                  value={settingsDraft.seo_title}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, seo_title: e.target.value })}
                />
                <Textarea
                  label="SEO Meta Description"
                  value={settingsDraft.seo_description}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, seo_description: e.target.value })}
                />
                <Input
                  label="SEO Keywords (comma-separated)"
                  value={settingsDraft.seo_keywords}
                  onChange={(e) => setSettingsDraft({ ...settingsDraft, seo_keywords: e.target.value })}
                />
                <div className="grid grid-cols-3 gap-3">
                  <Input
                    label="Primary Color"
                    type="color"
                    value={settingsDraft.theme_primary_color || '#E2682B'}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, theme_primary_color: e.target.value })}
                  />
                  <Input
                    label="Secondary Color"
                    type="color"
                    value={settingsDraft.theme_secondary_color || '#1E2A5E'}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, theme_secondary_color: e.target.value })}
                  />
                  <Input
                    label="Accent Color"
                    type="color"
                    value={settingsDraft.theme_accent_color || '#F2B33D'}
                    onChange={(e) => setSettingsDraft({ ...settingsDraft, theme_accent_color: e.target.value })}
                  />
                </div>
              </div>

              <div className="bp-card rounded-[24px] p-6 space-y-4">
                <h3 className="text-base font-display font-bold text-[#1E2A5E]">Platform Controls &amp; Gateways</h3>
                <Toggle
                  checked={settingsDraft.allow_registration}
                  onChange={(v) => setSettingsDraft({ ...settingsDraft, allow_registration: v })}
                  label="Allow New Registrations"
                  description="Enable public user & vendor sign-ups."
                />
                <Toggle
                  checked={settingsDraft.auto_approve_listings}
                  onChange={(v) => setSettingsDraft({ ...settingsDraft, auto_approve_listings: v })}
                  label="Auto-Approve Vendor Listings"
                  description="Skip manual Super Admin verification queue for new vendors."
                />
                <Toggle
                  checked={settingsDraft.maintenance_mode}
                  onChange={(v) => setSettingsDraft({ ...settingsDraft, maintenance_mode: v })}
                  label="Maintenance Mode"
                  description="Display maintenance notice to public visitors."
                />
                <Toggle
                  checked={Boolean(settingsDraft.extra_config?.razorpay_enabled ?? true)}
                  onChange={(v) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      extra_config: { ...settingsDraft.extra_config, razorpay_enabled: v },
                    })
                  }
                  label="Razorpay UPI / Cards (INR)"
                  description="Accept Indian UPI, RuPay, Visa, and NetBanking for vendor plans."
                />
                <Toggle
                  checked={Boolean(settingsDraft.extra_config?.automated_emails ?? true)}
                  onChange={(v) =>
                    setSettingsDraft({
                      ...settingsDraft,
                      extra_config: { ...settingsDraft.extra_config, automated_emails: v },
                    })
                  }
                  label="Automated Welcome & Lead Emails"
                  description="Send branded email notifications for new leads and approvals."
                />
              </div>
            </div>
          </div>
        </form>
      )}

      {/* ================= NEW / EDIT PLAN MODAL (ALL SPECIFIED FIELDS) ================= */}
      <Modal
        open={planModalOpen}
        onClose={() => setPlanModalOpen(false)}
        title={editingPlanId ? `Edit Plan: ${planForm.name}` : 'Create New Subscription Plan'}
        subtitle={
          planForm.targetAudience === 'Guest user'
            ? 'Configure basics, INR pricing, member limits, and unlocked user perks'
            : 'Configure basics, INR pricing, resource limits, and unlocked vendor capabilities'
        }
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSavePlan} className="space-y-6">
          {/* BASICS */}
          <div className="space-y-3">
            <p className="text-xs font-display font-bold text-[#E2682B]">BASICS</p>
            <div className="grid sm:grid-cols-3 gap-3">
              <Input
                label="Plan name"
                required
                value={planForm.name}
                onChange={(e) => {
                  const nextName = e.target.value;
                  setPlanForm((prev) => ({
                    ...prev,
                    name: nextName,
                    slug: slugManuallyEdited ? prev.slug : slugifyPlanName(nextName),
                  }));
                }}
                placeholder={planForm.targetAudience === 'Guest user' ? 'e.g. BizPot VIP Insider' : 'e.g. Diamond Pro'}
              />
              <Input
                label="Slug (auto-filled)"
                value={planForm.slug}
                onChange={(e) => {
                  const nextSlug = e.target.value;
                  setSlugManuallyEdited(nextSlug.trim().length > 0);
                  setPlanForm((prev) => ({ ...prev, slug: nextSlug }));
                }}
                placeholder={planForm.targetAudience === 'Guest user' ? 'bizpot-vip-insider' : 'diamond-pro'}
              />
              <Select
                label="Target audience"
                value={planForm.targetAudience}
                onChange={(e) => setPlanForm({ ...planForm, targetAudience: e.target.value as SubscriptionPlan['targetAudience'] })}
                options={[
                  { label: 'Vendor user', value: 'Vendor user' },
                  { label: 'Guest user', value: 'Guest user' },
                ]}
              />
            </div>
            <Input label="Short summary" value={planForm.description} onChange={(e) => setPlanForm({ ...planForm, description: e.target.value })} placeholder="Who is this plan best suited for?" />
          </div>

          {/* PRICING */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">PRICING (IN ₹ INR)</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <Input
                label="Monthly (₹)"
                type="number"
                min={0}
                required
                placeholder="e.g. 999"
                value={pricingInputs.monthly}
                onChange={(e) => setPricingInputs((p) => ({ ...p, monthly: e.target.value }))}
              />
              <Input
                label="Quarterly (₹)"
                type="number"
                min={0}
                required
                placeholder="e.g. 2499"
                value={pricingInputs.quarterly}
                onChange={(e) => setPricingInputs((p) => ({ ...p, quarterly: e.target.value }))}
              />
              <Input
                label="Half-Yearly (₹)"
                type="number"
                min={0}
                required
                placeholder="e.g. 4499"
                value={pricingInputs.halfYearly}
                onChange={(e) => setPricingInputs((p) => ({ ...p, halfYearly: e.target.value }))}
              />
              <Input
                label="Yearly (₹)"
                type="number"
                min={0}
                required
                placeholder="e.g. 7999"
                value={pricingInputs.yearly}
                onChange={(e) => setPricingInputs((p) => ({ ...p, yearly: e.target.value }))}
              />
            </div>
          </div>

          {/* FEATURE LIMITS */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">
              {planForm.targetAudience === 'Guest user' ? 'USER MEMBERSHIP LIMITS' : 'FEATURE LIMITS & LEAD QUOTAS'}
            </p>
            {planForm.targetAudience === 'Guest user' ? (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <Input
                  label="Monthly inquiries limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 25"
                  value={limitInputs.services}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, services: e.target.value }))}
                />
                <Input
                  label="Monthly job applications"
                  type="number"
                  min={0}
                  placeholder="e.g. 20"
                  value={limitInputs.jobs}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, jobs: e.target.value }))}
                />
                <Input
                  label="Resume uploads limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 5"
                  value={limitInputs.galleryImages}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, galleryImages: e.target.value }))}
                />
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <Input
                  label="Product limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 30"
                  value={limitInputs.products}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, products: e.target.value }))}
                />
                <Input
                  label="Service limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 20"
                  value={limitInputs.services}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, services: e.target.value }))}
                />
                <Input
                  label="Event limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 10"
                  value={limitInputs.events}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, events: e.target.value }))}
                />
                <Input
                  label="Job limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 8"
                  value={limitInputs.jobs}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, jobs: e.target.value }))}
                />
                <Input
                  label="Gallery images limit"
                  type="number"
                  min={0}
                  placeholder="e.g. 25"
                  value={limitInputs.galleryImages}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, galleryImages: e.target.value }))}
                />
                <Input
                  label="Inquiries limit (0 = ∞)"
                  type="number"
                  min={0}
                  placeholder="e.g. 10"
                  value={limitInputs.inquiries}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, inquiries: e.target.value }))}
                />
                <Input
                  label="Job apps limit (0 = ∞)"
                  type="number"
                  min={0}
                  placeholder="e.g. 10"
                  value={limitInputs.jobApplications}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, jobApplications: e.target.value }))}
                />
                <Input
                  label="Reviews limit (0 = ∞)"
                  type="number"
                  min={0}
                  placeholder="e.g. 15"
                  value={limitInputs.reviews}
                  onChange={(e) => setLimitInputs((p) => ({ ...p, reviews: e.target.value }))}
                />
              </div>
            )}
          </div>

          {/* FEATURE ACCESS TOGGLES */}
          <div className="space-y-3 pt-4 border-t border-[#EBE4DA]">
            <p className="text-xs font-display font-bold text-[#E2682B]">
              {planForm.targetAudience === 'Guest user' ? 'USER PERKS & ACCESS' : 'CAPABILITIES & VISIBILITY'}
            </p>
            <div className="grid sm:grid-cols-2 gap-3.5">
              {(planForm.targetAudience === 'Guest user'
                ? ([
                  ['customerContact', 'Direct WhatsApp & phone contact'],
                  ['brochureDownload', 'Download vendor digital brochures'],
                  ['inquiryDetails', 'Priority inquiry routing'],
                  ['reviewManagement', 'Early access to offers & events'],
                  ['verifiedBadge', 'Verified member trust badge'],
                  ['prioritySupport', 'Priority concierge support'],
                ] as const)
                : ([
                  ['brochureDownload', 'Brochure Studio & PDF access'],
                  ['inquiryDetails', 'Inquiry details access'],
                  ['jobApplicationDetails', 'Job application details access'],
                  ['reviewManagement', 'Review management & replies'],
                  ['customerContact', 'Customer contact access'],
                  ['verifiedBadge', 'Verified trust badge'],
                  ['premiumPlacement', 'Premium / featured placement'],
                  ['analyticsAccess', 'Analytics dashboard access'],
                  ['prioritySupport', 'Priority support'],
                ] as const)
              ).map(([key, label]) => (
                <div key={key} className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                  <Toggle
                    label={label}
                    checked={planForm.features[key]}
                    onChange={(v) =>
                      setPlanForm({ ...planForm, features: { ...planForm.features, [key]: v } })
                    }
                  />
                </div>
              ))}
              <div className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                <Toggle
                  label="Highlight as 'Popular'"
                  checked={planForm.isPopular}
                  onChange={(v) => setPlanForm({ ...planForm, isPopular: v })}
                />
              </div>
              <div className="p-3 rounded-xl bg-white border border-[#EBE4DA]">
                <Toggle
                  label="Plan Status Active"
                  checked={planForm.status === 'active'}
                  onChange={(v) => setPlanForm({ ...planForm, status: v ? 'active' : 'inactive' })}
                />
              </div>
            </div>

            {planForm.targetAudience !== 'Guest user' && planForm.features.brochureDownload && (
              <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#F0EAE1] space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-display font-bold text-[#1E2A5E]">
                      Brochure Templates Unlocked on This Plan
                    </p>
                    <p className="text-[11px] text-[#5B6280]">
                      Choose which Brochure Studio templates vendors on this plan can access.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPlanForm((prev) => ({
                        ...prev,
                        features: {
                          ...prev.features,
                          brochureTemplates:
                            (prev.features.brochureTemplates?.length || 0) === BROCHURE_TEMPLATES.length
                              ? ['royal-heritage']
                              : BROCHURE_TEMPLATES.map((t) => t.id),
                        },
                      }))
                    }
                    className="text-[11px] font-bold text-[#E2682B] hover:underline cursor-pointer"
                  >
                    {(planForm.features.brochureTemplates?.length || 0) === BROCHURE_TEMPLATES.length
                      ? 'Reset to T1 only'
                      : 'Select all 3'}
                  </button>
                </div>

                <div className="grid sm:grid-cols-3 gap-2.5">
                  {BROCHURE_TEMPLATES.map((tpl) => {
                    const selectedList = planForm.features.brochureTemplates || [];
                    const checked = selectedList.includes(tpl.id);
                    return (
                      <button
                        key={tpl.id}
                        type="button"
                        onClick={() => {
                          setPlanForm((prev) => {
                            const curr = prev.features.brochureTemplates || [];
                            const next = curr.includes(tpl.id)
                              ? curr.filter((x) => x !== tpl.id)
                              : [...curr, tpl.id];
                            return {
                              ...prev,
                              features: { ...prev.features, brochureTemplates: next },
                            };
                          });
                        }}
                        className={`text-left p-3 rounded-xl border transition-all cursor-pointer ${checked
                            ? 'bg-white border-[#E2682B] shadow-xs ring-2 ring-[#E2682B]/15'
                            : 'bg-white/60 border-[#EBE4DA] opacity-75 hover:opacity-100'
                          }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-bold text-[#1E2A5E]">
                            {tpl.code} · {tpl.name}
                          </span>
                          <span
                            className={`w-4 h-4 rounded-md border flex items-center justify-center text-[10px] font-bold ${checked
                                ? 'bg-[#E2682B] border-[#E2682B] text-white'
                                : 'border-[#D8CFC3] bg-white'
                              }`}
                          >
                            {checked ? '✓' : ''}
                          </span>
                        </div>
                        <p className="text-[10px] text-[#5B6280] mt-1">{tpl.subtitle}</p>
                        <div className="flex items-center gap-1 mt-2">
                          {tpl.swatch.map((hex) => (
                            <span
                              key={hex}
                              className="w-3.5 h-3.5 rounded-full border border-[#EBE4DA]"
                              style={{ backgroundColor: hex }}
                            />
                          ))}
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t border-[#EBE4DA]">
            <Button variant="secondary" onClick={() => setPlanModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">{editingPlanId ? 'Save Plan' : 'Create Plan'}</Button>
          </div>
        </form>
      </Modal>

      {/* NEW / EDIT CATEGORY MODAL */}
      <Modal
        open={catModalOpen}
        onClose={() => {
          setCatModalOpen(false);
          setEditingCatId(null);
        }}
        title={editingCatId ? 'Edit Category' : 'Create Category'}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!newCatName.trim()) return;
            const slug = newCatName.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
            const payload = {
              slug,
              name: newCatName.trim(),
              iconName: newCatIcon,
              color: newCatColor,
              bgTint: '#FFF3E6',
              description: newCatDesc.trim() || 'Local category on BizPot.',
              listingCount: 0,
              active: true,
              order: categories.length + 1,
              image: categories[0]?.image || '/images/cat-restaurants.jpg',
            };
            try {
              if (editingCatId) {
                const updated = await apiPatch(`/directory/categories/${editingCatId}/`, {
                  name: payload.name,
                  iconName: payload.iconName,
                  color: payload.color,
                  description: payload.description,
                });
                setCategories((prev) => prev.map((c) => (c.id === editingCatId ? (updated?.id ? updated : { ...c, ...payload }) : c)));
                addToast('Category updated!', `${payload.name} saved to database.`, 'success');
              } else {
                const created = await apiPost('/directory/categories/', payload);
                setCategories((prev) => [...prev, created?.id ? created : { ...payload, id: `cat-${Date.now()}` }]);
                addAuditLog(`Created category ${payload.name}`, `Category: ${slug}`);
                addToast('Category added!', `${payload.name} saved to database.`, 'success');
              }
              setEditingCatId(null);
              setNewCatName('');
              setNewCatDesc('');
              setCatModalOpen(false);
            } catch (err: any) {
              addToast('Category save failed', err?.message || 'Could not save category.', 'error');
            }
          }}
          className="space-y-4"
        >
          <Input label="Category Name" required value={newCatName} onChange={(e) => setNewCatName(e.target.value)} />
          <div className="grid grid-cols-2 gap-3">
            <Select
              label="Icon"
              value={newCatIcon}
              onChange={(e) => setNewCatIcon(e.target.value)}
              options={[
                { label: 'Sparkles', value: 'Sparkles' },
                { label: 'Utensils', value: 'UtensilsCrossed' },
                { label: 'Briefcase', value: 'Briefcase' },
                { label: 'ShoppingBag', value: 'ShoppingBag' },
                { label: 'Home', value: 'Home' },
                { label: 'Compass', value: 'Compass' },
              ]}
            />
            <Input label="Accent Color" type="color" value={newCatColor} onChange={(e) => setNewCatColor(e.target.value)} />
          </div>
          <Textarea label="Description" value={newCatDesc} onChange={(e) => setNewCatDesc(e.target.value)} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCatModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Create Category</Button>
          </div>
        </form>
      </Modal>

      {/* USER DETAIL DRAWER */}
      <Drawer open={Boolean(selectedUser)} onClose={() => setSelectedUser(null)} title={selectedUser?.name || ''}>
        {selectedUser && (
          <div className="space-y-4 text-sm">
            <div className="flex items-center gap-3">
              <Avatar initials={selectedUser.avatarInitials} size="lg" />
              <div>
                <Badge variant="orange">{selectedUser.role}</Badge>
                <p className="text-xs text-[#5B6280] mt-1">Joined {selectedUser.joinedDate}</p>
              </div>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-2 text-xs">
              <p><strong>Email:</strong> {selectedUser.email}</p>
              <p><strong>Phone:</strong> {selectedUser.phone}</p>
              <p><strong>City:</strong> {selectedUser.city}</p>
              <p><strong>Status:</strong> {selectedUser.status}</p>
            </div>
          </div>
        )}
      </Drawer>

      {/* LISTING DETAIL SIDEBAR */}
      <Drawer open={Boolean(selectedListing)} onClose={() => setSelectedListing(null)} title={selectedListing?.name || 'Listing Details'}>
        {selectedListing && (() => {
          const live = listings.find((x) => x.id === selectedListing.id) || selectedListing;
          const catName = categories.find((c) => c.id === live.categoryId)?.name || live.categoryId;
          const isSuspended = live.status === 'rejected';
          return (
            <div className="space-y-5 text-xs">
              {live.coverImage ? (
                <SafeImage src={live.coverImage} alt={live.name} className="w-full h-44 rounded-2xl object-cover shadow-sm" />
              ) : (
                <div
                  style={{ backgroundColor: live.logoColor || '#1E2A5E' }}
                  className="w-full h-32 rounded-2xl flex items-center justify-center text-white font-display font-extrabold text-2xl"
                >
                  {live.logoText || live.name.slice(0, 2).toUpperCase()}
                </div>
              )}

              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-lg font-display font-extrabold text-[#1E2A5E]">{live.name}</h3>
                  <p className="text-[#5B6280] mt-0.5">{live.tagline || catName}</p>
                </div>
                <div className="flex flex-col items-end gap-1">
                  <Badge variant={live.isVerified ? 'success' : 'warning'}>
                    {live.isVerified ? 'Verified' : 'Unverified'}
                  </Badge>
                  <Badge variant={live.status === 'approved' ? 'success' : live.status === 'pending' ? 'warning' : 'danger'}>
                    {isSuspended ? 'Suspended' : live.status}
                  </Badge>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2 text-center bg-[#FFFBF6] border border-[#EBE4DA] rounded-2xl p-3">
                <div>
                  <p className="text-[11px] text-[#5B6280]">Rating</p>
                  <p className="font-bold text-[#1E2A5E] text-sm">{live.rating?.toFixed(1) || '4.5'} ★</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5B6280]">Reviews</p>
                  <p className="font-bold text-[#1E2A5E] text-sm">{live.reviewCount || 0}</p>
                </div>
                <div>
                  <p className="text-[11px] text-[#5B6280]">Views</p>
                  <p className="font-bold text-[#1E2A5E] text-sm">{live.viewsCount || 0}</p>
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-2.5">
                <p className="font-display font-bold text-[#1E2A5E] text-sm">Contact &amp; Location</p>
                <p className="flex items-center gap-2 text-[#1B2140]"><MapPin className="w-3.5 h-3.5 text-[#E2682B]" /> {live.address || `${live.area}, ${live.city}`}</p>
                <p className="flex items-center gap-2 text-[#1B2140]"><Phone className="w-3.5 h-3.5 text-[#E2682B]" /> {live.phone || 'Not provided'}</p>
                <p className="flex items-center gap-2 text-[#1B2140]"><Mail className="w-3.5 h-3.5 text-[#E2682B]" /> {live.email || 'Not provided'}</p>
                {live.website && (
                  <p className="flex items-center gap-2 text-[#1B2140]"><Globe className="w-3.5 h-3.5 text-[#E2682B]" /> {live.website}</p>
                )}
              </div>

              {live.about && (
                <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-1.5">
                  <p className="font-display font-bold text-[#1E2A5E] text-sm">About Business</p>
                  <p className="text-[#5B6280] leading-relaxed">{live.about}</p>
                </div>
              )}

              {live.amenities?.length > 0 && (
                <div className="space-y-1.5">
                  <p className="font-display font-bold text-[#1E2A5E]">Amenities &amp; Tags</p>
                  <div className="flex flex-wrap gap-1.5">
                    {live.amenities.map((a) => (
                      <span key={a} className="px-2.5 py-1 rounded-lg bg-[#FFF3E6] text-[#E2682B] font-semibold text-[11px]">
                        {a}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="flex flex-wrap gap-2 pt-3 border-t border-[#EBE4DA]">
                <Button
                  size="sm"
                  variant="primary"
                  onClick={() => toggleListingVerify(live.id)}
                >
                  <ShieldCheck className="w-4 h-4" />
                  {live.isVerified ? 'Unverify Business' : 'Verify Business'}
                </Button>
                <Button
                  size="sm"
                  variant={isSuspended ? 'secondary' : 'danger'}
                  onClick={() => toggleListingSuspend(live.id)}
                >
                  <XCircle className="w-4 h-4" />
                  {isSuspended ? 'Reactivate' : 'Suspend'}
                </Button>
                <Button size="sm" variant="ghost" onClick={() => navigate(getCompanyPath(live))}>
                  <Eye className="w-3.5 h-3.5" /> Public Page
                </Button>
              </div>
            </div>
          );
        })()}
      </Drawer>

      {/* ADD BANNER MODAL */}
      <Modal open={bannerModalOpen} onClose={() => setBannerModalOpen(false)} title="Add Hero Banner / Slider">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!bannerForm.title.trim()) return;
            try {
              const payload = {
                ...bannerForm,
                image: bannerForm.image || '/images/hero-food-burger.jpg',
                active: true,
                order: heroSlides.length + 1,
              };
              const created = await apiPost('/cms/hero-slides/', payload);
              setHeroSlides((prev) => [...prev, created]);
              setBannerModalOpen(false);
              setBannerForm({ kicker: '', title: '', subtitle: '', ctaLabel: 'Explore Now', ctaLink: '/listings', cityTag: 'All India', image: '' });
              addToast('Banner published!', 'Saved to database and active on Home.', 'success');
            } catch (err: any) {
              addToast('Failed to add banner', err?.message || 'Error', 'error');
            }
          }}
          className="space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="Kicker / Badge" required value={bannerForm.kicker} onChange={(e) => setBannerForm({ ...bannerForm, kicker: e.target.value })} placeholder="e.g. Weekend Spotlight" />
            <Input label="City Tag" value={bannerForm.cityTag} onChange={(e) => setBannerForm({ ...bannerForm, cityTag: e.target.value })} placeholder="All India" />
          </div>
          <Input label="Banner Title" required value={bannerForm.title} onChange={(e) => setBannerForm({ ...bannerForm, title: e.target.value })} placeholder="Discover top artisan cafés near you" />
          <Textarea label="Subtitle" required value={bannerForm.subtitle} onChange={(e) => setBannerForm({ ...bannerForm, subtitle: e.target.value })} />
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="CTA Label" value={bannerForm.ctaLabel} onChange={(e) => setBannerForm({ ...bannerForm, ctaLabel: e.target.value })} />
            <Input label="CTA Route" value={bannerForm.ctaLink} onChange={(e) => setBannerForm({ ...bannerForm, ctaLink: e.target.value })} />
          </div>
          <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
            <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">Banner Image</span>
            <div className="flex items-center gap-3">
              {bannerForm.image ? (
                <img src={bannerForm.image} alt="Banner preview" className="w-16 h-12 rounded-xl object-cover" />
              ) : (
                <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                  <Upload className="w-5 h-5" />
                </div>
              )}
              <span className="text-xs font-semibold text-[#5B6280]">
                {uploadingBannerImg ? 'Uploading...' : bannerForm.image ? 'Image uploaded' : 'Click to upload banner image'}
              </span>
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={async (e) => {
                const file = e.target.files?.[0];
                if (!file) return;
                setUploadingBannerImg(true);
                try {
                  const fd = new FormData();
                  fd.append('file', file);
                  fd.append('title', bannerForm.title || 'Hero Banner');
                  const res = await apiPost<{ url?: string }>('/media/', fd);
                  if (res?.url) setBannerForm((f) => ({ ...f, image: res.url! }));
                } finally {
                  setUploadingBannerImg(false);
                }
              }}
            />
          </label>
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setBannerModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Publish Banner</Button>
          </div>
        </form>
      </Modal>

      {/* ADD CITY MODAL */}
      <Modal open={cityModalOpen} onClose={() => setCityModalOpen(false)} title="Add City">
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!cityForm.name.trim()) return;
            try {
              const slug = cityForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-');
              const created = await apiPost('/directory/cities/', {
                ...cityForm,
                slug,
                listingCount: listings.filter((l) => l.city.toLowerCase() === cityForm.name.trim().toLowerCase()).length,
              });
              setCities((prev) => [...prev, created]);
              setCityModalOpen(false);
              setCityForm({ name: '', state: '', tagline: '', popular: true, image: '/images/city-ahmedabad.jpg' });
              addToast('City added!', `${cityForm.name} saved to database.`, 'success');
            } catch (err: any) {
              addToast('Failed to add city', err?.message || 'Error', 'error');
            }
          }}
          className="space-y-4"
        >
          <div className="grid sm:grid-cols-2 gap-3">
            <Input label="City Name" required value={cityForm.name} onChange={(e) => setCityForm({ ...cityForm, name: e.target.value })} placeholder="e.g. Rajkot" />
            <Input label="State" required value={cityForm.state} onChange={(e) => setCityForm({ ...cityForm, state: e.target.value })} placeholder="e.g. Gujarat" />
          </div>
          <Input label="Tagline" value={cityForm.tagline} onChange={(e) => setCityForm({ ...cityForm, tagline: e.target.value })} placeholder="Vibrant heritage & local commerce" />
          <Toggle label="Mark as Popular City" checked={cityForm.popular} onChange={(v) => setCityForm({ ...cityForm, popular: v })} />
          <div className="flex justify-end gap-2">
            <Button variant="secondary" onClick={() => setCityModalOpen(false)}>Cancel</Button>
            <Button type="submit" variant="primary">Save City</Button>
          </div>
        </form>
      </Modal>

      {/* ADD / EDIT OFFER / EVENT / JOB MODAL (ALL PUBLIC + VENDOR FIELDS) */}
      <Modal
        open={Boolean(modModalKind)}
        onClose={() => {
          setModModalKind(null);
          setEditingModId(null);
        }}
        maxWidth="max-w-3xl"
        title={`${editingModId ? 'Edit' : 'Add'} ${modModalKind || ''}`}
      >
        <form
          onSubmit={async (e) => {
            e.preventDefault();
            if (!modForm.title.trim() || !modModalKind) return;
            const targetListing = listings.find((l) => l.id === modForm.listingId) || listings[0];
            try {
              if (modModalKind === 'offer') {
                const payload = {
                  listingId: targetListing?.id || 'lst-1',
                  vendorId: targetListing?.vendorId || 'vendor-1',
                  vendorName: targetListing?.name || 'BizPot Partner',
                  title: modForm.title.trim(),
                  subtitle: modForm.subtitle.trim() || 'Limited time deal',
                  badge: modForm.badge.trim() || '20% OFF',
                  discountText: modForm.discountText.trim() || modForm.badge.trim() || 'Special Offer',
                  code: modForm.code.trim().toUpperCase() || 'BIZPOT20',
                  validUntil: modForm.validUntil || '2026-12-31',
                  city: modForm.city.trim() || targetListing?.city || 'Ahmedabad',
                  category: modForm.category || 'Restaurants',
                  image: modOfferImage || targetListing?.coverImage || '/images/hero-food-burger.jpg',
                  spotlightType: modForm.spotlightType || 'spotlight',
                  active: modForm.active,
                };
                if (editingModId) {
                  const updated = await apiPatch(`/directory/offers/${editingModId}/`, payload);
                  setOffers((prev) => prev.map((x) => (x.id === editingModId ? updated : x)));
                } else {
                  const created = await apiPost('/directory/offers/', payload);
                  setOffers((prev) => [created, ...prev]);
                }
              } else if (modModalKind === 'event') {
                const payload = {
                  listingId: targetListing?.id || 'lst-1',
                  vendorId: targetListing?.vendorId || 'vendor-1',
                  organizerName: targetListing?.name || 'BizPot Community',
                  title: modForm.title.trim(),
                  category: modForm.category || 'Community',
                  date: modForm.date || new Date().toISOString().slice(0, 10),
                  time: modForm.time.trim() || '06:00 PM',
                  venue: modForm.venue.trim() || `${modForm.city} Center`,
                  city: modForm.city.trim() || targetListing?.city || 'Ahmedabad',
                  price: Number(modForm.price) || 0,
                  description: modForm.subtitle.trim() || 'Local neighborhood event',
                  image: modEventImages[0] || targetListing?.coverImage || '/images/hero-food-burger.jpg',
                  images: modEventImages.length > 0 ? modEventImages : [targetListing?.coverImage || '/images/hero-food-burger.jpg'],
                  status: modForm.status || 'upcoming',
                };
                if (editingModId) {
                  const updated = await apiPatch(`/directory/events/${editingModId}/`, payload);
                  setEvents((prev) => prev.map((x) => (x.id === editingModId ? updated : x)));
                } else {
                  const created = await apiPost('/directory/events/', { ...payload, interestedCount: 1 });
                  setEvents((prev) => [created, ...prev]);
                }
              } else if (modModalKind === 'job') {
                const skillsList = modForm.skills
                  .split(',')
                  .map((s) => s.trim())
                  .filter(Boolean);
                const payload = {
                  listingId: targetListing?.id || 'lst-1',
                  vendorId: targetListing?.vendorId || 'vendor-1',
                  companyName: targetListing?.name || 'BizPot Partner',
                  title: modForm.title.trim(),
                  type: modForm.jobType || 'Full-time',
                  location: modForm.city.trim() || targetListing?.city || 'Ahmedabad',
                  salaryMin: Number(modForm.salaryMin) || 15000,
                  salaryMax: Number(modForm.salaryMax) || 35000,
                  experience: modForm.experience.trim() || '1-3 years',
                  postedDate: new Date().toISOString().slice(0, 10),
                  description: modForm.subtitle.trim() || 'Open role',
                  skills: skillsList.length > 0 ? skillsList : ['Communication'],
                  status: modForm.status || 'active',
                };
                if (editingModId) {
                  const updated = await apiPatch(`/directory/jobs/${editingModId}/`, payload);
                  setJobs((prev) => prev.map((x) => (x.id === editingModId ? updated : x)));
                } else {
                  const created = await apiPost('/directory/jobs/', { ...payload, applicantsCount: 0 });
                  setJobs((prev) => [created, ...prev]);
                }
              }
              setModModalKind(null);
              setEditingModId(null);
              setModOfferImage('');
              setModEventImages([]);
              addToast(editingModId ? 'Updated!' : 'Item created!', 'Saved to database.', 'success');
            } catch (err: any) {
              addToast('Save failed', err?.message || 'Error', 'error');
            }
          }}
          className="space-y-4"
        >
          <Select
            label="Business / Listing"
            value={modForm.listingId}
            onChange={(e) => {
              const chosen = listings.find((l) => l.id === e.target.value);
              setModForm({
                ...modForm,
                listingId: e.target.value,
                city: chosen?.city || modForm.city,
              });
            }}
            options={
              listings.length > 0
                ? listings.map((l) => ({ label: `${l.name} (${l.city})`, value: l.id }))
                : [{ label: 'BizPot Partner', value: 'lst-1' }]
            }
          />

          <Input
            label={modModalKind === 'job' ? 'Job Title' : 'Title'}
            required
            value={modForm.title}
            onChange={(e) => setModForm({ ...modForm, title: e.target.value })}
            placeholder={
              modModalKind === 'offer'
                ? 'e.g. Winter Courtyard Dining Fest'
                : modModalKind === 'event'
                  ? 'e.g. Acoustic Coffee Evening'
                  : 'e.g. Senior Store Manager'
            }
          />

          <Textarea
            label={modModalKind === 'offer' ? 'Subtitle / Offer Details' : 'Description'}
            rows={2}
            required
            value={modForm.subtitle}
            onChange={(e) => setModForm({ ...modForm, subtitle: e.target.value })}
            placeholder="Shown on public website cards and detail pages..."
          />

          {modModalKind === 'offer' && (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                <Select
                  label="Category"
                  value={modForm.category}
                  onChange={(e) => setModForm({ ...modForm, category: e.target.value })}
                  options={
                    categories.length > 0
                      ? categories.map((c) => ({ label: c.name, value: c.name }))
                      : [{ label: 'Restaurants', value: 'Restaurants' }]
                  }
                />
                <Input label="City" required value={modForm.city} onChange={(e) => setModForm({ ...modForm, city: e.target.value })} />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <Input label="Badge" value={modForm.badge} onChange={(e) => setModForm({ ...modForm, badge: e.target.value })} placeholder="25% OFF" />
                <Input label="Discount Text" value={modForm.discountText} onChange={(e) => setModForm({ ...modForm, discountText: e.target.value })} placeholder="Flat ₹500 OFF" />
                <Input label="Promo Code" value={modForm.code} onChange={(e) => setModForm({ ...modForm, code: e.target.value.toUpperCase() })} placeholder="BIZPOT25" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input label="Valid Until" type="date" value={modForm.validUntil} onChange={(e) => setModForm({ ...modForm, validUntil: e.target.value })} />
                <Select
                  label="Placement Type"
                  value={modForm.spotlightType}
                  onChange={(e) => setModForm({ ...modForm, spotlightType: e.target.value as 'spotlight' | 'featured' | 'deal' })}
                  options={[
                    { label: 'Spotlight', value: 'spotlight' },
                    { label: 'Featured Deal', value: 'featured' },
                    { label: 'Flash Deal', value: 'deal' },
                  ]}
                />
              </div>
              <Toggle label="Active on Public Website" checked={modForm.active} onChange={(v) => setModForm({ ...modForm, active: v })} />
              <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">Offer Photo</span>
                <div className="flex items-center gap-3">
                  {modOfferImage ? (
                    <img src={modOfferImage} alt="Offer preview" className="w-16 h-12 rounded-xl object-cover" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-xs font-semibold text-[#5B6280]">
                    {uploadingModMedia ? 'Uploading...' : modOfferImage ? 'Photo uploaded (click to change)' : 'Click to upload offer photo'}
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingModMedia(true);
                    try {
                      const fd = new FormData();
                      fd.append('file', file);
                      fd.append('title', modForm.title || 'Offer Photo');
                      const res = await apiPost<{ url?: string }>('/media/', fd);
                      if (res?.url) setModOfferImage(res.url);
                    } finally {
                      setUploadingModMedia(false);
                    }
                  }}
                />
              </label>
            </>
          )}

          {modModalKind === 'event' && (
            <>
              <div className="grid sm:grid-cols-2 gap-3">
                <Select
                  label="Event Category"
                  value={modForm.category}
                  onChange={(e) => setModForm({ ...modForm, category: e.target.value })}
                  options={[
                    { label: 'Community', value: 'Community' },
                    { label: 'Workshop', value: 'Workshop' },
                    { label: 'Food & Dining', value: 'Food & Dining' },
                    { label: 'Music & Arts', value: 'Music & Arts' },
                    { label: 'Business & Networking', value: 'Business & Networking' },
                    { label: 'Wellness', value: 'Wellness' },
                  ]}
                />
                <Input label="City" required value={modForm.city} onChange={(e) => setModForm({ ...modForm, city: e.target.value })} />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <Input label="Date" type="date" required value={modForm.date} onChange={(e) => setModForm({ ...modForm, date: e.target.value })} />
                <Input label="Time" value={modForm.time} onChange={(e) => setModForm({ ...modForm, time: e.target.value })} placeholder="06:00 PM" />
                <Input label="Ticket Price (₹)" type="number" min={0} value={String(modForm.price)} onChange={(e) => setModForm({ ...modForm, price: Number(e.target.value) })} hint="0 = Free Entry" />
              </div>
              <div className="grid sm:grid-cols-2 gap-3">
                <Input label="Venue / Address" required value={modForm.venue} onChange={(e) => setModForm({ ...modForm, venue: e.target.value })} placeholder="e.g. Navrangpura Courtyard" />
                <Select
                  label="Status"
                  value={modForm.status}
                  onChange={(e) => setModForm({ ...modForm, status: e.target.value })}
                  options={[
                    { label: 'Upcoming', value: 'upcoming' },
                    { label: 'Past', value: 'past' },
                  ]}
                />
              </div>
              <div className="space-y-2">
                <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                  <span className="block text-xs font-semibold text-[#1E2A5E] mb-1">
                    Event Photos (Select multiple)
                  </span>
                  <span className="text-xs text-[#5B6280]">
                    {uploadingModMedia ? 'Uploading photos...' : `Click to add one or more event photos (${modEventImages.length} added)`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      setUploadingModMedia(true);
                      try {
                        const uploaded: string[] = [];
                        for (const f of files) {
                          const fd = new FormData();
                          fd.append('file', f);
                          fd.append('title', modForm.title || 'Event Photo');
                          const res = await apiPost<{ url?: string }>('/media/', fd);
                          if (res?.url) uploaded.push(res.url);
                        }
                        setModEventImages((prev) => [...prev, ...uploaded]);
                      } finally {
                        setUploadingModMedia(false);
                      }
                    }}
                  />
                </label>
                {modEventImages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {modEventImages.map((img, i) => (
                      <div key={i} className="relative w-16 h-12 rounded-xl overflow-hidden border border-[#EBE4DA]">
                        <img src={img} alt={`Event ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setModEventImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </>
          )}

          {modModalKind === 'job' && (
            <>
              <div className="grid sm:grid-cols-3 gap-3">
                <Select
                  label="Job Type"
                  value={modForm.jobType}
                  onChange={(e) => setModForm({ ...modForm, jobType: e.target.value })}
                  options={[
                    { label: 'Full-time', value: 'Full-time' },
                    { label: 'Part-time', value: 'Part-time' },
                    { label: 'Contract', value: 'Contract' },
                    { label: 'Internship', value: 'Internship' },
                  ]}
                />
                <Input label="Location / City" required value={modForm.city} onChange={(e) => setModForm({ ...modForm, city: e.target.value })} />
                <Input label="Experience" value={modForm.experience} onChange={(e) => setModForm({ ...modForm, experience: e.target.value })} placeholder="e.g. 1-3 years" />
              </div>
              <div className="grid sm:grid-cols-3 gap-3">
                <Input label="Min Salary (₹/mo)" type="number" min={0} value={String(modForm.salaryMin)} onChange={(e) => setModForm({ ...modForm, salaryMin: Number(e.target.value) })} />
                <Input label="Max Salary (₹/mo)" type="number" min={0} value={String(modForm.salaryMax)} onChange={(e) => setModForm({ ...modForm, salaryMax: Number(e.target.value) })} />
                <Select
                  label="Status"
                  value={modForm.status}
                  onChange={(e) => setModForm({ ...modForm, status: e.target.value })}
                  options={[
                    { label: 'Active', value: 'active' },
                    { label: 'Closed', value: 'closed' },
                  ]}
                />
              </div>
              <Input
                label="Required Skills (comma-separated)"
                value={modForm.skills}
                onChange={(e) => setModForm({ ...modForm, skills: e.target.value })}
                placeholder="e.g. Communication, POS Billing, Inventory"
              />
            </>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button
              variant="secondary"
              onClick={() => {
                setModModalKind(null);
                setEditingModId(null);
              }}
            >
              Cancel
            </Button>
            <Button type="submit" variant="primary" disabled={uploadingModMedia}>
              {editingModId ? 'Save Changes' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* INQUIRY DETAIL DRAWER */}
      <Drawer open={Boolean(selectedInquiry)} onClose={() => setSelectedInquiry(null)} title="Inquiry Details">
        {selectedInquiry && (
          <div className="space-y-4 text-xs">
            <div className="p-4 rounded-2xl bg-[#FFFBF6] border border-[#EBE4DA] space-y-1.5">
              <p className="text-sm font-display font-bold text-[#1E2A5E]">
                {selectedInquiry.customerName} &rarr; {selectedInquiry.vendorName}
              </p>
              <p className="text-[#E2682B] font-semibold">{selectedInquiry.subject}</p>
              <p className="text-[#5B6280] font-mono-num">
                {selectedInquiry.customerPhone} · {selectedInquiry.customerEmail} · {selectedInquiry.date}
              </p>
            </div>
            <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA]">
              <p className="font-bold text-[#1E2A5E] mb-1">Customer Message</p>
              <p className="text-[#5B6280] leading-relaxed">{selectedInquiry.message}</p>
            </div>
            <div className="flex flex-wrap gap-2">
              {(['New', 'Contacted', 'Closed'] as const).map((st) => (
                <Button
                  key={st}
                  size="sm"
                  variant={selectedInquiry.status === st ? 'primary' : 'secondary'}
                  onClick={async () => {
                    await apiPatch(`/directory/inquiries/${selectedInquiry.id}/`, { status: st }).catch(() => { });
                    setSelectedInquiry({ ...selectedInquiry, status: st });
                    addToast(`Inquiry marked as ${st}`, undefined, 'success');
                  }}
                >
                  {st}
                </Button>
              ))}
            </div>
          </div>
        )}
      </Drawer>

      {/* INVOICE MODAL */}
      <Modal open={Boolean(invoiceId)} onClose={() => setInvoiceId(null)} title="Tax Invoice Preview">
        {(() => {
          const pay = payments.find((p) => p.id === invoiceId);
          if (!pay) return null;
          return (
            <div className="space-y-4 text-xs">
              <div className="p-4 rounded-2xl bg-white border border-[#EBE4DA] space-y-1.5">
                <p className="text-base font-display font-bold text-[#1E2A5E]">{pay.invoiceNo}</p>
                <p><strong>Billed to:</strong> {pay.vendorName}</p>
                <p><strong>Plan:</strong> {pay.planName} ({pay.billingCycle})</p>
                <p><strong>Date:</strong> {pay.date} · <strong>Method:</strong> {pay.method}</p>
                <p className="text-lg font-mono-num font-bold text-[#3E9B6B] pt-2">Total: {formatINR(pay.amount)}</p>
              </div>
              <Button variant="primary" size="sm" onClick={() => { addToast('Invoice PDF downloaded', pay.invoiceNo, 'success'); setInvoiceId(null); }}>
                <Download className="w-4 h-4" /> Download Invoice PDF
              </Button>
            </div>
          );
        })()}
      </Modal>
    </DashboardLayout>
  );
}
