import React, { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { motion } from 'motion/react';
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
  BookOpen,
  Briefcase,
  CalendarHeart,
  CheckCircle2,
  Clock,
  CreditCard,
  Crown,
  Download,
  Edit3,
  Eye,
  FileDown,
  FileSpreadsheet,
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  LayoutGrid,
  Lock,
  MessageSquare,
  MousePointerClick,
  Package,
  RefreshCw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Phone,
  Plus,
  Settings,
  Star,
  Store,
  Table2,
  Tag,
  Trash2,
  Upload,
  Users,
  Wrench,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { apiDelete, apiPatch, apiPost } from '../../api/client';
import { MEDIA } from '../../data/media';
import type { WorkingHour } from '../../data/types';
import { checkPlanLimit, countsTowardQuota, formatDateDDMMYYYY, formatINR, getCompanyPath, getTrialStatus } from '../../utils/bizpotRules';
import { exportToExcel, exportToPdf, type ExportColumn } from '../../utils/exportReport';
import { ScheduleCountdownBadge } from '../../components/ui/QuotaAndSchedule';
import { SocialShareBar } from '../../components/ui/SocialShareBar';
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
import { EmptyState, LockBlurOverlay, Modal, SafeImage, Tabs, UpgradeBanner } from '../../components/ui/Overlays';
import { BrochureStudio } from '../../components/brochure/BrochureStudio';
import { resolvePlanTier } from '../../lib/brochure/config';

export function VendorDashboard() {
  const { section } = useParams();
  const navigate = useNavigate();
  const {
    isBootstrapping,
    demoRole,
    capabilities,
    currentVendorId,
    userProfile,
    categories,
    vendors,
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
    vendorAnalytics,
    siteSettings,
    users,
    refreshBootstrap,
    authLogout,
    addToast,
  } = useApp();

  const vendorSeries = useMemo(
    () => vendorAnalytics.map((pt) => ({ ...pt, day: pt.month, inquiries: pt.leads ?? 0, clicks: pt.listings ?? 0 })),
    [vendorAnalytics]
  );

  const activeTab = section || 'overview';
  const setTab = (id: string) => navigate(id === 'overview' ? '/vendor' : `/vendor/${id}`);

  // Determine effective plan dynamically from vendor's purchased plan in DB
  const myVendor = vendors.find((v) => v.id === currentVendorId);
  const activePlan = useMemo(() => {
    if (myVendor?.planId) {
      const matched = plans.find((p) => p.id === myVendor.planId);
      if (matched) return matched;
    }
    if (capabilities.activePlanId) {
      const matched = plans.find((p) => p.id === capabilities.activePlanId);
      if (matched) return matched;
    }
    if (demoRole === 'vendor_platinum') return plans.find((p) => p.slug === 'platinum') || plans[1];
    if (demoRole === 'vendor_gold' || demoRole === 'admin') return plans.find((p) => p.slug === 'gold') || plans[0];
    return null;
  }, [myVendor?.planId, capabilities.activePlanId, demoRole, plans]);

  const myVendorUser = users.find((u) => u.id === myVendor?.userId);
  const trialExtra = (siteSettings?.extra_config || {}) as Record<string, any>;
  const vendorTrial = getTrialStatus(
    myVendorUser?.joinedDate,
    Number(trialExtra.vendorTrialDays ?? 14),
    trialExtra.trialEnabled !== false
  );
  const inFreeTrial = !activePlan && vendorTrial.inTrial;

  const hasActivePlan =
    demoRole === 'admin' ||
    Boolean(activePlan) ||
    inFreeTrial ||
    capabilities.vendorCanSeeLeadDetails;

  const canSeeInquiries = demoRole === 'admin' || inFreeTrial || Boolean(activePlan?.features?.inquiryDetails);
  const canSeeJobApps = demoRole === 'admin' || inFreeTrial || Boolean(activePlan?.features?.jobApplicationDetails);
  const canManageReviews = demoRole === 'admin' || inFreeTrial || Boolean(activePlan?.features?.reviewManagement);
  const canDownloadBrochure = demoRole === 'admin' || inFreeTrial || Boolean(activePlan?.features?.brochureDownload);
  const canSeeAnalytics = demoRole === 'admin' || inFreeTrial || Boolean(activePlan?.features?.analyticsAccess);

  const myListing = listings.find((l) => l.vendorId === currentVendorId);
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

  const isSuspended = myVendor?.status === 'Suspended' || myListing?.status === 'rejected';
  const isVerifiedVendor =
    demoRole === 'admin' ||
    Boolean(myVendor?.isVerified || myListing?.isVerified || userProfile.vendorIsVerified);

  // Limits based on active plan (or full access during trial; free vendor has modest starter caps after trial)
  const limits = inFreeTrial
    ? { products: 500, services: 500, events: 200, jobs: 200, galleryImages: 50, inquiries: 500, jobApplications: 500, reviews: 500 }
    : activePlan?.limits || { products: 3, services: 3, events: 2, jobs: 2, galleryImages: 4, inquiries: 0, jobApplications: 0, reviews: 0 };

  const activeServicesCount = myServices.filter((s) => countsTowardQuota(s.status, s.active)).length;
  const activeProductsCount = myProducts.filter((p) => countsTowardQuota(p.status, true)).length;
  const activeJobsCount = myJobs.filter((j) => countsTowardQuota(j.status, true, j.scheduledEnd)).length;
  const activeEventsCount = myEvents.filter((e) => countsTowardQuota(e.status, true, e.scheduledEnd)).length;
  const activeOffersCount = myOffers.filter((o) => countsTowardQuota(o.status, o.active)).length;

  const usageMeters = [
    { label: 'Products', ...checkPlanLimit(activeProductsCount, limits.products) },
    { label: 'Services', ...checkPlanLimit(activeServicesCount, limits.services) },
    { label: 'Jobs', ...checkPlanLimit(activeJobsCount, limits.jobs) },
    { label: 'Events', ...checkPlanLimit(activeEventsCount, limits.events) },
  ];

  const DEFAULT_HOURS: WorkingHour[] = [
    { day: 'Monday', open: '09:00 AM', close: '09:00 PM', closed: false },
    { day: 'Tuesday', open: '09:00 AM', close: '09:00 PM', closed: false },
    { day: 'Wednesday', open: '09:00 AM', close: '09:00 PM', closed: false },
    { day: 'Thursday', open: '09:00 AM', close: '09:00 PM', closed: false },
    { day: 'Friday', open: '09:00 AM', close: '09:00 PM', closed: false },
    { day: 'Saturday', open: '10:00 AM', close: '10:00 PM', closed: false },
    { day: 'Sunday', open: '10:00 AM', close: '08:00 PM', closed: false },
  ];

  // Sub-tabs & Modals
  const [profileSubTab, setProfileSubTab] = useState('basic');
  const [profileDraft, setProfileDraft] = useState({
    name: myListing?.name || myVendor?.businessName || userProfile.firstName || 'My Business',
    tagline: myListing?.tagline || '',
    categoryId: myListing?.categoryId || categories[0]?.id || 'cat-1',
    establishedYear: myListing?.establishedYear || 2024,
    priceTier: (myListing?.priceTier || '₹₹') as '₹' | '₹₹' | '₹₹₹',
    isOpenNow: myListing?.isOpenNow ?? true,
    about: myListing?.about || '',
    logoUrl: myListing?.logoUrl || '',
    coverImage: myListing?.coverImage || '',
    videoUrl: myListing?.videoUrl || '',
    phone: myListing?.phone || myVendor?.phone || userProfile.phone || '',
    phone2: (myListing?.socials as Record<string, string> | undefined)?.phone2 || '',
    whatsapp: myListing?.whatsapp || myListing?.phone || '',
    email: myListing?.email || myVendor?.email || userProfile.email || '',
    website: myListing?.website || '',
    city: myListing?.city || userProfile.city || 'Ahmedabad',
    area: myListing?.area || '',
    landmark: (myListing?.socials as Record<string, string> | undefined)?.landmark || '',
    state: (myListing?.socials as Record<string, string> | undefined)?.state || 'Gujarat',
    country: (myListing?.socials as Record<string, string> | undefined)?.country || 'India',
    pincode: (myListing?.socials as Record<string, string> | undefined)?.pincode || '',
    address: myListing?.address || '',
    brochureTitle: myListing?.brochureTitle || '',
    socials: myListing?.socials || { instagram: '', facebook: '', linkedin: '', youtube: '' },
    workingHours: myListing?.workingHours?.length ? myListing.workingHours : DEFAULT_HOURS,
    amenities: myListing?.amenities || ['Verified Contact'],
    seoTitle: `${myListing?.name || myVendor?.businessName || 'Business'} — Best in ${myListing?.city || userProfile.city}`,
  });
  const [newAmenity, setNewAmenity] = useState('');
  const [uploadingProfileMedia, setUploadingProfileMedia] = useState<'logo' | 'banner' | 'gallery' | 'brochure' | null>(null);

  useEffect(() => {
    if (myListing) {
      setProfileDraft({
        name: myListing.name,
        tagline: myListing.tagline,
        categoryId: myListing.categoryId || categories[0]?.id || 'cat-1',
        establishedYear: myListing.establishedYear || 2024,
        priceTier: myListing.priceTier || '₹₹',
        isOpenNow: myListing.isOpenNow ?? true,
        about: myListing.about,
        logoUrl: myListing.logoUrl || '',
        coverImage: myListing.coverImage || '',
        videoUrl: myListing.videoUrl || '',
        phone: myListing.phone,
        phone2: (myListing.socials as Record<string, string> | undefined)?.phone2 || '',
        whatsapp: myListing.whatsapp || myListing.phone,
        email: myListing.email,
        website: myListing.website,
        city: myListing.city,
        area: myListing.area,
        landmark: (myListing.socials as Record<string, string> | undefined)?.landmark || '',
        state: (myListing.socials as Record<string, string> | undefined)?.state || 'Gujarat',
        country: (myListing.socials as Record<string, string> | undefined)?.country || 'India',
        pincode: (myListing.socials as Record<string, string> | undefined)?.pincode || '',
        address: myListing.address,
        brochureTitle: myListing.brochureTitle || '',
        socials: myListing.socials || { instagram: '', facebook: '', linkedin: '', youtube: '' },
        workingHours: myListing.workingHours?.length ? myListing.workingHours : DEFAULT_HOURS,
        amenities: myListing.amenities || [],
        seoTitle: `${myListing.name} — Best in ${myListing.city}`,
      });
    }
  }, [myListing?.id]);

  const [inqStatusFilter, setInqStatusFilter] = useState<'All' | 'New' | 'Contacted' | 'Closed'>('All');
  const [appStageFilter, setAppStageFilter] = useState<'All' | 'Submitted' | 'Under Review' | 'Shortlisted' | 'Interview Scheduled' | 'Hired' | 'Rejected'>('All');
  const [appJobFilter, setAppJobFilter] = useState<string>('All');
  const [resourceStatusFilter, setResourceStatusFilter] = useState<'all' | 'active' | 'draft' | 'deactive' | 'schedule' | 'deleted'>('all');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});

  // Quick Add / Edit modals for Services / Products / Jobs / Events / Offers
  const [addModal, setAddModal] = useState<'service' | 'product' | 'job' | 'event' | 'offer' | null>(null);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [newPrice, setNewPrice] = useState('1500');
  const [newOriginalPrice, setNewOriginalPrice] = useState('1800');
  const [newSalaryMax, setNewSalaryMax] = useState('35000');
  const [newExtra, setNewExtra] = useState('60 mins');
  const [newCategory, setNewCategory] = useState(categories[0]?.name || 'Restaurants');
  const [newCustomCategory, setNewCustomCategory] = useState('');
  const [newItemStatus, setNewItemStatus] = useState<'active' | 'draft' | 'deactive' | 'schedule'>('active');
  const [newScheduledStart, setNewScheduledStart] = useState('');
  const [newScheduledEnd, setNewScheduledEnd] = useState('');
  const [newJobType, setNewJobType] = useState<'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship'>('Full-time');
  const [newSkills, setNewSkills] = useState('Communication, Customer Service');
  const [newLocation, setNewLocation] = useState(myListing?.city || 'Ahmedabad');
  const [newDate, setNewDate] = useState('2026-12-31');
  const [newVenue, setNewVenue] = useState('');
  const [newPromoCode, setNewPromoCode] = useState('BIZPOT20');
  const [newSpotlightType, setNewSpotlightType] = useState<'weekend' | 'spotlight' | 'new-arrival'>('weekend');
  const [newOfferImage, setNewOfferImage] = useState('');
  const [newEventImages, setNewEventImages] = useState<string[]>([]);
  const [uploadingModalMedia, setUploadingModalMedia] = useState(false);
  const [resourceViewMode, setResourceViewMode] = useState<'card' | 'grid'>('card');
  const [exportStartDate, setExportStartDate] = useState('');
  const [exportEndDate, setExportEndDate] = useState('');

  const getItemDateKey = (item: any): string => {
    const raw = item?.createdAt || item?.postedDate || item?.date || '';
    if (!raw) return '';
    const m = String(raw).match(/^(\d{4}-\d{2}-\d{2})/);
    if (m) return m[1];
    const parsed = new Date(raw);
    return Number.isNaN(parsed.getTime()) ? '' : parsed.toISOString().slice(0, 10);
  };

  const matchesDateRange = (item: any): boolean => {
    if (!exportStartDate && !exportEndDate) return true;
    const dk = getItemDateKey(item);
    if (!dk) return false;
    if (exportStartDate && dk < exportStartDate) return false;
    if (exportEndDate && dk > exportEndDate) return false;
    return true;
  };

  const dateRangeLabel =
    exportStartDate || exportEndDate
      ? `${exportStartDate || 'Beginning'} to ${exportEndDate || 'Today'}`
      : 'All Dates';

  const renderViewToggle = () => (
    <div className="inline-flex items-center rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] p-0.5">
      <button
        type="button"
        onClick={() => setResourceViewMode('card')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
          resourceViewMode === 'card' ? 'bg-[#1E2A5E] text-white shadow-xs' : 'text-[#5B6280] hover:text-[#1E2A5E]'
        }`}
      >
        <LayoutGrid className="w-3.5 h-3.5" /> Card
      </button>
      <button
        type="button"
        onClick={() => setResourceViewMode('grid')}
        className={`inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors ${
          resourceViewMode === 'grid' ? 'bg-[#1E2A5E] text-white shadow-xs' : 'text-[#5B6280] hover:text-[#1E2A5E]'
        }`}
      >
        <Table2 className="w-3.5 h-3.5" /> Grid
      </button>
    </div>
  );

  const renderGridExportBar = (
    totalCount: number,
    summaryText: string,
    onExcel: () => void,
    onPdf: () => void
  ) => (
    <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#EBE4DA]">
      <div className="flex flex-wrap items-center gap-2 text-xs">
        <span className="font-semibold text-[#5B6280]">Date Range:</span>
        <input
          type="date"
          aria-label="Start date"
          value={exportStartDate}
          onChange={(e) => setExportStartDate(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs text-[#1E2A5E] outline-none focus:border-[#E2682B]"
        />
        <span className="text-[#8E94AC]">to</span>
        <input
          type="date"
          aria-label="End date"
          value={exportEndDate}
          onChange={(e) => setExportEndDate(e.target.value)}
          className="px-2.5 py-1.5 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs text-[#1E2A5E] outline-none focus:border-[#E2682B]"
        />
        {(exportStartDate || exportEndDate) && (
          <button
            type="button"
            onClick={() => {
              setExportStartDate('');
              setExportEndDate('');
            }}
            className="px-2 py-1 rounded-lg text-[11px] font-semibold text-[#E2682B] hover:bg-[#FFF3E6] cursor-pointer"
          >
            Clear
          </button>
        )}
        <span className="px-2.5 py-1 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA] text-[11px] font-semibold text-[#1E2A5E] tabular-nums">
          {totalCount} records · {summaryText}
        </span>
      </div>
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onExcel}
          disabled={totalCount === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] hover:bg-[#D1FAE5] disabled:opacity-50 text-xs font-bold cursor-pointer transition-colors"
        >
          <FileSpreadsheet className="w-3.5 h-3.5" /> Download Excel
        </button>
        <button
          type="button"
          onClick={onPdf}
          disabled={totalCount === 0}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#EEF0FB] border border-[#C7D2FE] text-[#1E2A5E] hover:bg-[#E0E7FF] disabled:opacity-50 text-xs font-bold cursor-pointer transition-colors"
        >
          <FileDown className="w-3.5 h-3.5" /> Download PDF
        </button>
      </div>
    </div>
  );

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
    { id: 'brochure', label: 'Brochure', icon: hasActivePlan ? BookOpen : Lock, badge: hasActivePlan ? undefined : 'Pro' },
    { id: 'offers', label: 'Offers', icon: Tag, badge: myOffers.length },
    { id: 'analytics', label: 'Analytics', icon: BarChart3 },
    { id: 'plans', label: 'My Plan & Billing', icon: Crown, badge: activePlan?.name || (inFreeTrial ? `Trial (${vendorTrial.daysRemaining}d)` : 'Free') },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openEditModal = (kind: 'service' | 'product' | 'job' | 'event' | 'offer', item: any) => {
    setEditingItemId(item.id);
    setAddModal(kind);
    setNewTitle(item.title || '');
    setNewDesc(item.description || item.subtitle || '');
    const catName = item.category || categories[0]?.name || 'Restaurants';
    const isKnownCat = categories.some((c) => c.name === catName);
    setNewCategory(isKnownCat ? catName : 'Other');
    setNewCustomCategory(isKnownCat ? '' : catName);
    const rawStatus = (item.status || (item.active === false ? 'deactive' : 'active')).toLowerCase();
    const mappedStatus: 'active' | 'draft' | 'deactive' | 'schedule' =
      rawStatus === 'draft' || rawStatus === 'deactive' || rawStatus === 'schedule'
        ? rawStatus
        : 'active';
    setNewItemStatus(mappedStatus);
    setNewScheduledStart(item.scheduledStart || '');
    setNewScheduledEnd(item.scheduledEnd || '');
    setNewLocation(item.city || item.location || myListing?.city || 'Ahmedabad');
    if (kind === 'service') {
      setNewPrice(String(item.price ?? 0));
      setNewExtra(item.duration || '60 mins');
      setNewOfferImage(item.image || '');
      setNewEventImages(Array.isArray(item.images) ? item.images : []);
    } else if (kind === 'product') {
      setNewPrice(String(item.price ?? 0));
      setNewOriginalPrice(String(item.originalPrice ?? item.price ?? 0));
      setNewOfferImage(item.images?.[0] || '');
      setNewEventImages((item.images || []).slice(1));
    } else if (kind === 'job') {
      setNewJobType(item.type || 'Full-time');
      setNewPrice(String(item.salaryMin ?? 20000));
      setNewSalaryMax(String(item.salaryMax ?? 35000));
      setNewExtra(item.experience || '1-3 yrs');
      setNewSkills(Array.isArray(item.skills) ? item.skills.join(', ') : '');
    } else if (kind === 'event') {
      setNewPrice(String(item.price ?? 0));
      setNewDate(item.date || '2026-12-24');
      setNewExtra(item.time || '07:00 PM - 10:00 PM');
      setNewVenue(item.venue || '');
      setNewOfferImage(item.image || item.images?.[0] || '');
      setNewEventImages((item.images || []).filter((u: string) => u && u !== item.image));
    } else if (kind === 'offer') {
      setNewExtra(item.badge || '20% OFF');
      setNewPromoCode(item.code || 'BIZPOT20');
      setNewDate(item.validUntil || '2026-12-31');
      setNewSpotlightType(item.spotlightType || 'weekend');
      setNewOfferImage(item.image || '');
      setNewEventImages(Array.isArray(item.images) ? item.images : []);
    }
  };

  const handleSaveNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModal || !newTitle.trim() || !myListing) return;
    if ((addModal === 'job' || addModal === 'event') && newItemStatus === 'schedule' && !newScheduledStart) {
      addToast('Active Date & Time required', 'Please select when this scheduled item becomes active.', 'warning');
      return;
    }
    const resolvedCategory =
      newCategory === 'Other' ? newCustomCategory.trim() || 'Other' : newCategory || 'General';
    const numPrice = Number(newPrice) || 0;
    const origPrice = Math.max(numPrice, Number(newOriginalPrice) || numPrice);
    const discountPct = origPrice > numPrice ? Math.round(((origPrice - numPrice) / origPrice) * 100) : 0;
    const isActiveFlag = newItemStatus === 'active' || newItemStatus === 'schedule';
    const approvalStatus = isActiveFlag
      ? (demoRole === 'admin' ? 'approved' : 'pending')
      : 'approved';

    try {
      if (addModal === 'service') {
        const mainImg = newOfferImage || newEventImages[0] || MEDIA.dining;
        const galleryImgs = Array.from(new Set([mainImg, ...newEventImages].filter(Boolean)));
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: resolvedCategory,
          description: newDesc.trim() || 'Tailored local service by our team.',
          price: numPrice,
          duration: newExtra || '60 mins',
          image: mainImg,
          images: galleryImgs,
          active: isActiveFlag,
          status: newItemStatus,
          approvalStatus,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/services/${editingItemId}/`, payload);
          setServices((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/services/', payload);
          setServices((prev) => [created, ...prev]);
        }
      } else if (addModal === 'product') {
        const mainImg = newOfferImage || newEventImages[0] || MEDIA.boutique;
        const allImgs = Array.from(new Set([mainImg, ...newEventImages].filter(Boolean)));
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: resolvedCategory,
          description: newDesc.trim() || 'Crafted locally in small batches.',
          price: numPrice,
          originalPrice: origPrice,
          discountPercent: discountPct,
          inStock: true,
          images: allImgs,
          rating: 5.0,
          city: newLocation || myListing.city,
          status: newItemStatus,
          approvalStatus,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/products/${editingItemId}/`, payload);
          setProducts((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/products/', payload);
          setProducts((prev) => [created, ...prev]);
        }
      } else if (addModal === 'job') {
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          companyName: myListing.name,
          title: newTitle.trim(),
          type: newJobType,
          location: newLocation || myListing.city,
          salaryMin: numPrice,
          salaryMax: Math.max(numPrice, Number(newSalaryMax) || Math.round(numPrice * 1.35)),
          experience: newExtra || '1-3 yrs',
          postedDate: new Date().toISOString().slice(0, 10),
          description: newDesc.trim() || 'Join our neighborhood team.',
          skills: newSkills.split(',').map((s) => s.trim()).filter(Boolean),
          status: newItemStatus,
          scheduledStart: newItemStatus === 'schedule' ? newScheduledStart : '',
          scheduledEnd: newItemStatus === 'schedule' ? newScheduledEnd : '',
          approvalStatus,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/jobs/${editingItemId}/`, payload);
          setJobs((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/jobs/', { ...payload, applicantsCount: 0 });
          setJobs((prev) => [created, ...prev]);
        }
      } else if (addModal === 'event') {
        const mainImg = newOfferImage || newEventImages[0] || MEDIA.localEvent;
        const allImgs = Array.from(new Set([mainImg, ...newEventImages].filter(Boolean)));
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          organizerName: myListing.name,
          title: newTitle.trim(),
          category: resolvedCategory,
          date: newDate || '2026-12-24',
          time: newExtra || '07:00 PM - 10:00 PM',
          venue: newVenue.trim() || `${myListing.name}, ${myListing.area || myListing.city}`,
          city: newLocation || myListing.city,
          price: numPrice,
          description: newDesc.trim() || 'Neighborhood gathering.',
          image: mainImg,
          images: allImgs,
          status: newItemStatus,
          scheduledStart: newItemStatus === 'schedule' ? newScheduledStart : '',
          scheduledEnd: newItemStatus === 'schedule' ? newScheduledEnd : '',
          approvalStatus,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/events/${editingItemId}/`, payload);
          setEvents((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/events/', { ...payload, interestedCount: 1 });
          setEvents((prev) => [created, ...prev]);
        }
      } else if (addModal === 'offer') {
        const mainImg = newOfferImage || newEventImages[0] || MEDIA.dining;
        const allImgs = Array.from(new Set([mainImg, ...newEventImages].filter(Boolean)));
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          vendorName: myListing.name,
          title: newTitle.trim(),
          subtitle: newDesc.trim() || 'Limited time neighborhood promotion.',
          badge: newExtra || '20% OFF',
          discountText: 'BizPot Exclusive',
          code: newPromoCode.trim().toUpperCase() || 'BIZPOT20',
          validUntil: newDate || '2026-12-31',
          city: newLocation || myListing.city,
          category: resolvedCategory,
          image: mainImg,
          images: allImgs,
          spotlightType: newSpotlightType,
          active: isActiveFlag,
          status: newItemStatus,
          approvalStatus,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/offers/${editingItemId}/`, payload);
          setOffers((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/offers/', payload);
          setOffers((prev) => [created, ...prev]);
        }
      }
      setNewOfferImage('');
      setNewEventImages([]);
      setNewCustomCategory('');
      setNewScheduledStart('');
      setNewScheduledEnd('');
      setEditingItemId(null);
      setAddModal(null);
      addToast(
        approvalStatus === 'pending' ? 'Submitted for Super Admin Approval' : 'Saved!',
        approvalStatus === 'pending'
          ? 'Your changes are saved and will appear on the public website once approved by Super Admin.'
          : 'Published live.',
        'success'
      );
      return;
    } catch (err: any) {
      addToast('Save failed', err?.message || 'Could not save item.', 'error');
      return;
    }
  };

  if (isBootstrapping) {
    return (
      <div className="min-h-screen bp-mesh-bg flex items-center justify-center p-6">
        <div className="bg-white/95 rounded-[28px] border border-[#EBE4DA] shadow-lg px-8 py-7 text-center space-y-3">
          <div className="w-10 h-10 mx-auto rounded-full border-4 border-[#FFF3E6] border-t-[#E2682B] animate-spin" />
          <p className="text-sm font-display font-bold text-[#1E2A5E]">Loading Vendor Workspace...</p>
        </div>
      </div>
    );
  }

  if (isSuspended || !isVerifiedVendor || !myListing) {
    const bizName = myListing?.name || myVendor?.businessName || userProfile.firstName || 'Your Business';
    const bizCity = myListing?.city || myVendor?.city || userProfile.city || 'Ahmedabad';
    const bizCategory = myVendor?.category || 'Local Business';
    return (
      <div className="min-h-screen bp-mesh-bg flex items-center justify-center p-4 sm:p-8">
        <motion.div
          initial={{ opacity: 0, y: 20, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="w-full max-w-2xl bg-white/95 backdrop-blur-xl rounded-[32px] border border-[#EBE4DA] shadow-[0_28px_70px_rgba(30,42,94,0.12)] p-7 sm:p-10 text-center space-y-6"
        >
          <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
            <motion.span
              animate={{ scale: [1, 1.2, 1], opacity: [0.4, 0.12, 0.4] }}
              transition={{ duration: 2.4, repeat: Infinity, ease: 'easeInOut' }}
              className={`absolute inset-0 rounded-full ${isSuspended ? 'bg-[#C9423B]/25' : 'bg-[#F2B33D]/30'}`}
            />
            <div
              className={`relative w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-lg ${isSuspended
                ? 'bg-gradient-to-br from-[#C9423B] to-[#9E2A24]'
                : 'bg-gradient-to-br from-[#F47721] to-[#E2682B]'
                }`}
            >
              {isSuspended ? <ShieldAlert className="w-10 h-10" /> : <Clock className="w-10 h-10" />}
            </div>
          </div>

          <div className="space-y-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border ${isSuspended
                ? 'bg-[#FDF0EF] text-[#C9423B] border-[#F2C7C4]'
                : 'bg-[#FEF6DF] text-[#9A6B0A] border-[#F6DF9D]'
                }`}
            >
              <Sparkles className="w-3.5 h-3.5" />
              {isSuspended ? 'Account Suspended by Super Admin' : 'Awaiting Super Admin Verification'}
            </span>
            <h1 className="text-2xl sm:text-3xl font-display font-extrabold text-[#1E2A5E]">
              {isSuspended
                ? `${bizName} is currently suspended`
                : `${bizName} is under verification review`}
            </h1>
            <p className="text-sm text-[#5B6280] max-w-lg mx-auto leading-relaxed">
              {isSuspended
                ? 'Your vendor dashboard and public listing have been temporarily suspended by the BizPot Super Admin. Please contact support@bizpot.in for assistance.'
                : 'Thank you for registering on BizPot! For marketplace trust and quality, every new vendor must be verified by a Super Admin before accessing the Vendor Dashboard.'}
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-left bg-[#FFFBF6] border border-[#EBE4DA] rounded-2xl p-4">
            <div className="flex items-start gap-2.5">
              <CheckCircle2 className="w-4 h-4 text-[#3E9B6B] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#1E2A5E]">1. Registered</p>
                <p className="text-[11px] text-[#5B6280]">{bizName} · {bizCity}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              {isSuspended ? (
                <ShieldAlert className="w-4 h-4 text-[#C9423B] shrink-0 mt-0.5" />
              ) : (
                <Clock className="w-4 h-4 text-[#E2682B] shrink-0 mt-0.5" />
              )}
              <div>
                <p className="text-xs font-bold text-[#1E2A5E]">2. Admin Review</p>
                <p className="text-[11px] text-[#5B6280]">{bizCategory} · {isSuspended ? 'Suspended' : 'Pending'}</p>
              </div>
            </div>
            <div className="flex items-start gap-2.5 opacity-60">
              <ShieldCheck className="w-4 h-4 text-[#1E2A5E] shrink-0 mt-0.5" />
              <div>
                <p className="text-xs font-bold text-[#1E2A5E]">3. Dashboard Live</p>
                <p className="text-[11px] text-[#5B6280]">Unlocks after verification</p>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {!isSuspended && (
              <Button
                variant="primary"
                onClick={async () => {
                  await refreshBootstrap();
                  addToast('Status refreshed', 'Checked latest Super Admin verification status.', 'info');
                }}
              >
                <RefreshCw className="w-4 h-4" /> Check Verification Status
              </Button>
            )}
            <Button variant="secondary" onClick={() => navigate('/')}>
              Explore Public Website
            </Button>
            <Button
              variant="ghost"
              onClick={async () => {
                await authLogout();
                navigate('/signin');
              }}
            >
              Sign Out
            </Button>
          </div>
        </motion.div>
      </div>
    );
  }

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
                <Button variant="secondary" size="sm" onClick={() => navigate(getCompanyPath(myListing))}>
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
                    <AreaChart data={vendorSeries}>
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
              onSubmit={async (e) => {
                e.preventDefault();
                const mergedSocials = {
                  ...profileDraft.socials,
                  phone2: profileDraft.phone2,
                  landmark: profileDraft.landmark,
                  state: profileDraft.state,
                  country: profileDraft.country,
                  pincode: profileDraft.pincode,
                };
                setListings((prev) =>
                  prev.map((l) =>
                    l.id === myListing.id
                      ? { ...l, ...profileDraft, socials: mergedSocials }
                      : l
                  )
                );
                await apiPatch(`/directory/listings/${myListing.id}/`, {
                  name: profileDraft.name,
                  tagline: profileDraft.tagline,
                  categoryId: profileDraft.categoryId,
                  establishedYear: Number(profileDraft.establishedYear) || 2024,
                  priceTier: profileDraft.priceTier,
                  isOpenNow: profileDraft.isOpenNow,
                  about: profileDraft.about,
                  logoUrl: profileDraft.logoUrl,
                  coverImage: profileDraft.coverImage,
                  videoUrl: profileDraft.videoUrl,
                  brochureTitle: profileDraft.brochureTitle,
                  phone: profileDraft.phone,
                  whatsapp: profileDraft.whatsapp,
                  email: profileDraft.email,
                  website: profileDraft.website,
                  city: profileDraft.city,
                  area: profileDraft.area,
                  address: profileDraft.address,
                  socials: mergedSocials,
                  workingHours: profileDraft.workingHours,
                  amenities: profileDraft.amenities,
                }).catch(() => { });
                addToast('Business profile saved!', 'All storefront details, logo, banner & timings updated in database.', 'success');
              }}
              className="space-y-4"
            >
              {profileSubTab === 'basic' && (
                <>
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <Input label="Business Name" value={profileDraft.name} onChange={(e) => setProfileDraft({ ...profileDraft, name: e.target.value })} required />
                    <Select
                      label="Category"
                      value={profileDraft.categoryId}
                      onChange={(e) => setProfileDraft({ ...profileDraft, categoryId: e.target.value })}
                      options={categories.map((c) => ({ label: c.name, value: c.id }))}
                    />
                  </div>
                  <Input label="Tagline" value={profileDraft.tagline} onChange={(e) => setProfileDraft({ ...profileDraft, tagline: e.target.value })} required />
                  <div className="grid grid-cols-3 gap-3">
                    <Input
                      label="Established Year"
                      type="number"
                      value={profileDraft.establishedYear}
                      onChange={(e) => setProfileDraft({ ...profileDraft, establishedYear: Number(e.target.value) })}
                    />
                    <Select
                      label="Price Tier"
                      value={profileDraft.priceTier}
                      onChange={(e) => setProfileDraft({ ...profileDraft, priceTier: e.target.value as '₹' | '₹₹' | '₹₹₹' })}
                      options={[
                        { label: '₹ (Budget)', value: '₹' },
                        { label: '₹₹ (Moderate)', value: '₹₹' },
                        { label: '₹₹₹ (Premium)', value: '₹₹₹' },
                      ]}
                    />
                    <div className="flex items-end pb-2">
                      <Toggle
                        label="Open Now"
                        checked={profileDraft.isOpenNow}
                        onChange={(v) => setProfileDraft({ ...profileDraft, isOpenNow: v })}
                      />
                    </div>
                  </div>
                  <Textarea label="About Business" value={profileDraft.about} onChange={(e) => setProfileDraft({ ...profileDraft, about: e.target.value })} />
                  <Input
                    label="Video Walkthrough URL (YouTube / MP4)"
                    value={profileDraft.videoUrl}
                    onChange={(e) => setProfileDraft({ ...profileDraft, videoUrl: e.target.value })}
                    placeholder="https://youtube.com/watch?v=..."
                  />
                  <div className="grid sm:grid-cols-2 gap-3.5">
                    <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                      <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">Company Logo</span>
                      <div className="flex items-center gap-3">
                        {profileDraft.logoUrl ? (
                          <img src={profileDraft.logoUrl} alt="Logo" className="w-12 h-12 rounded-xl object-cover border border-[#EBE4DA]" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                            <Upload className="w-5 h-5" />
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#5B6280]">
                          {uploadingProfileMedia === 'logo' ? 'Uploading...' : 'Upload / Change Logo'}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingProfileMedia('logo');
                          try {
                            const fd = new FormData();
                            fd.append('file', file);
                            fd.append('title', `${profileDraft.name} Logo`);
                            const res = await apiPost<{ url?: string }>('/media/', fd);
                            if (res?.url) setProfileDraft((d) => ({ ...d, logoUrl: res.url! }));
                          } finally {
                            setUploadingProfileMedia(null);
                          }
                        }}
                      />
                    </label>
                    <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                      <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">Company Banner / Cover</span>
                      <div className="flex items-center gap-3">
                        {profileDraft.coverImage ? (
                          <img src={profileDraft.coverImage} alt="Banner" className="w-16 h-12 rounded-xl object-cover border border-[#EBE4DA]" />
                        ) : (
                          <div className="w-12 h-12 rounded-xl bg-[#EEF0FB] text-[#1E2A5E] flex items-center justify-center">
                            <ImageIcon className="w-5 h-5" />
                          </div>
                        )}
                        <span className="text-xs font-semibold text-[#5B6280]">
                          {uploadingProfileMedia === 'banner' ? 'Uploading...' : 'Upload / Change Banner'}
                        </span>
                      </div>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={async (e) => {
                          const file = e.target.files?.[0];
                          if (!file) return;
                          setUploadingProfileMedia('banner');
                          try {
                            const fd = new FormData();
                            fd.append('file', file);
                            fd.append('title', `${profileDraft.name} Banner`);
                            const res = await apiPost<{ url?: string }>('/media/', fd);
                            if (res?.url) setProfileDraft((d) => ({ ...d, coverImage: res.url! }));
                          } finally {
                            setUploadingProfileMedia(null);
                          }
                        }}
                      />
                    </label>
                  </div>
                </>
              )}
              {profileSubTab === 'contact' && (
                <>
                  <div className="grid sm:grid-cols-3 gap-4">
                    <Input label="Phone Number 1" value={profileDraft.phone} onChange={(e) => setProfileDraft({ ...profileDraft, phone: e.target.value })} />
                    <Input label="Phone Number 2 (Optional)" value={profileDraft.phone2} onChange={(e) => setProfileDraft({ ...profileDraft, phone2: e.target.value })} placeholder="Alternate phone" />
                    <Input label="WhatsApp Number" value={profileDraft.whatsapp} onChange={(e) => setProfileDraft({ ...profileDraft, whatsapp: e.target.value })} />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="Email" value={profileDraft.email} onChange={(e) => setProfileDraft({ ...profileDraft, email: e.target.value })} />
                    <Input label="Website" value={profileDraft.website} onChange={(e) => setProfileDraft({ ...profileDraft, website: e.target.value })} placeholder="https://..." />
                  </div>
                  <div className="grid sm:grid-cols-2 gap-4">
                    <Input label="Area / Neighborhood" value={profileDraft.area} onChange={(e) => setProfileDraft({ ...profileDraft, area: e.target.value })} />
                    <Input label="Landmark" value={profileDraft.landmark} onChange={(e) => setProfileDraft({ ...profileDraft, landmark: e.target.value })} placeholder="Nearby landmark" />
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <Input label="Country" value={profileDraft.country} onChange={(e) => setProfileDraft({ ...profileDraft, country: e.target.value })} />
                    <Input label="State" value={profileDraft.state} onChange={(e) => setProfileDraft({ ...profileDraft, state: e.target.value })} />
                    <Input label="City" value={profileDraft.city} onChange={(e) => setProfileDraft({ ...profileDraft, city: e.target.value })} />
                    <Input label="Pincode" value={profileDraft.pincode} onChange={(e) => setProfileDraft({ ...profileDraft, pincode: e.target.value })} placeholder="380009" />
                  </div>
                  <Textarea label="Full Street Address" value={profileDraft.address} onChange={(e) => setProfileDraft({ ...profileDraft, address: e.target.value })} />
                  <div className="grid sm:grid-cols-2 gap-3 pt-2 border-t border-[#EBE4DA]">
                    <Input
                      label="Instagram URL"
                      value={profileDraft.socials.instagram || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, instagram: e.target.value } })}
                      placeholder="https://instagram.com/..."
                    />
                    <Input
                      label="Facebook URL"
                      value={profileDraft.socials.facebook || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, facebook: e.target.value } })}
                      placeholder="https://facebook.com/..."
                    />
                    <Input
                      label="Twitter / X URL"
                      value={(profileDraft.socials as Record<string, string>).twitter || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, twitter: e.target.value } })}
                      placeholder="https://x.com/..."
                    />
                    <Input
                      label="Telegram (Number or @username)"
                      value={(profileDraft.socials as Record<string, string>).telegram || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, telegram: e.target.value } })}
                      placeholder="+91 9876543210 or @yourchannel"
                    />
                    <Input
                      label="LinkedIn URL"
                      value={profileDraft.socials.linkedin || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, linkedin: e.target.value } })}
                      placeholder="https://linkedin.com/company/..."
                    />
                    <Input
                      label="YouTube URL"
                      value={profileDraft.socials.youtube || ''}
                      onChange={(e) => setProfileDraft({ ...profileDraft, socials: { ...profileDraft.socials, youtube: e.target.value } })}
                      placeholder="https://youtube.com/@..."
                    />
                  </div>
                </>
              )}
              {profileSubTab === 'hours' && (
                <div className="space-y-3">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="text-xs text-[#5B6280]">Configure opening and closing hours for every day of the week.</p>
                    <Button
                      type="button"
                      size="sm"
                      variant="secondary"
                      onClick={() => {
                        const mon = profileDraft.workingHours[0] || DEFAULT_HOURS[0];
                        setProfileDraft((d) => ({
                          ...d,
                          workingHours: d.workingHours.map((w, idx) =>
                            idx <= 4 ? { ...w, open: mon.open, close: mon.close, closed: mon.closed } : w
                          ),
                        }));
                        addToast('Copied Monday hours to Mon–Fri', undefined, 'info');
                      }}
                    >
                      Copy Monday to Weekdays
                    </Button>
                  </div>
                  {profileDraft.workingHours.map((wh, idx) => (
                    <div key={wh.day} className="grid grid-cols-12 items-center gap-2 p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs">
                      <span className="col-span-3 font-bold text-[#1E2A5E]">{wh.day}</span>
                      <div className="col-span-3">
                        <Toggle
                          label={wh.closed ? 'Closed' : 'Open'}
                          checked={!wh.closed}
                          onChange={(openNow) =>
                            setProfileDraft((d) => ({
                              ...d,
                              workingHours: d.workingHours.map((x, i) => (i === idx ? { ...x, closed: !openNow } : x)),
                            }))
                          }
                        />
                      </div>
                      <input
                        type="text"
                        disabled={wh.closed}
                        value={wh.open}
                        onChange={(e) =>
                          setProfileDraft((d) => ({
                            ...d,
                            workingHours: d.workingHours.map((x, i) => (i === idx ? { ...x, open: e.target.value } : x)),
                          }))
                        }
                        aria-label={`${wh.day} open time`}
                        className="col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#EBE4DA] text-xs disabled:opacity-45"
                      />
                      <input
                        type="text"
                        disabled={wh.closed}
                        value={wh.close}
                        onChange={(e) =>
                          setProfileDraft((d) => ({
                            ...d,
                            workingHours: d.workingHours.map((x, i) => (i === idx ? { ...x, close: e.target.value } : x)),
                          }))
                        }
                        aria-label={`${wh.day} close time`}
                        className="col-span-3 px-2.5 py-1.5 rounded-lg bg-white border border-[#EBE4DA] text-xs disabled:opacity-45"
                      />
                    </div>
                  ))}
                </div>
              )}
              {profileSubTab === 'seo' && (
                <div className="space-y-4">
                  <Input label="SEO Meta Title" value={profileDraft.seoTitle} onChange={(e) => setProfileDraft({ ...profileDraft, seoTitle: e.target.value })} />
                  <div className="space-y-2">
                    <p className="text-xs font-bold text-[#1E2A5E]">Amenities &amp; Highlights</p>
                    <div className="flex gap-2">
                      <input
                        value={newAmenity}
                        onChange={(e) => setNewAmenity(e.target.value)}
                        placeholder="Add amenity (e.g. Free Wi-Fi, Parking, UPI)"
                        className="flex-1 px-3.5 py-2 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs outline-none focus:border-[#E2682B]"
                      />
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        onClick={() => {
                          const val = newAmenity.trim();
                          if (!val || profileDraft.amenities.includes(val)) return;
                          setProfileDraft((d) => ({ ...d, amenities: [...d.amenities, val] }));
                          setNewAmenity('');
                        }}
                      >
                        Add
                      </Button>
                    </div>
                    <div className="flex flex-wrap gap-1.5 pt-1">
                      {['Free Wi-Fi', 'Parking', 'UPI Accepted', 'AC Seating', 'Home Delivery'].map((preset) => (
                        !profileDraft.amenities.includes(preset) && (
                          <button
                            key={preset}
                            type="button"
                            onClick={() => setProfileDraft((d) => ({ ...d, amenities: [...d.amenities, preset] }))}
                            className="px-2.5 py-1 rounded-lg bg-white border border-dashed border-[#D8CBB8] text-[11px] text-[#5B6280] hover:border-[#E2682B] cursor-pointer"
                          >
                            + {preset}
                          </button>
                        )
                      ))}
                    </div>
                    <div className="flex flex-wrap gap-2 pt-1">
                      {profileDraft.amenities.map((a) => (
                        <span key={a} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FFF3E6] text-[#E2682B] text-xs font-semibold">
                          {a}
                          <button
                            type="button"
                            onClick={() => setProfileDraft((d) => ({ ...d, amenities: d.amenities.filter((x) => x !== a) }))}
                            className="hover:text-[#C9423B] cursor-pointer"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                  <div className="pt-3 border-t border-[#EBE4DA] space-y-2.5">
                    <Input
                      label="Brochure Title / File URL"
                      value={profileDraft.brochureTitle}
                      onChange={(e) => setProfileDraft({ ...profileDraft, brochureTitle: e.target.value })}
                      placeholder="Business Brochure PDF or /media/..."
                    />
                  </div>
                </div>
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
            <Link to={getCompanyPath(myListing)} className="inline-block text-xs font-semibold text-[#E2682B] hover:underline">
              Open public page &rarr;
            </Link>
            <div className="pt-3 border-t border-[#EBE4DA]">
              <p className="text-[11px] font-semibold text-[#5B6280] mb-2">Share Public Storefront</p>
              <SocialShareBar
                listing={{
                  ...myListing,
                  whatsapp: profileDraft.whatsapp,
                  socials: {
                    ...myListing.socials,
                    ...profileDraft.socials,
                  },
                }}
                shareUrl={typeof window !== 'undefined' ? `${window.location.origin}${getCompanyPath(myListing)}` : getCompanyPath(myListing)}
                shareTitle={`${profileDraft.name} on BizPot`}
              />
            </div>
          </div>
        </div>
      )}

      {/* ================= SERVICES / PRODUCTS / JOBS / EVENTS / OFFERS CRUD ================= */}
      {(activeTab === 'services' || activeTab === 'products' || activeTab === 'jobs' || activeTab === 'events' || activeTab === 'offers') && (
        <div className="space-y-5">
          {(() => {
            const cfg = {
              services: { label: 'Services', count: activeServicesCount, limit: limits.services, kind: 'service' as const },
              products: { label: 'Store Products', count: activeProductsCount, limit: limits.products, kind: 'product' as const },
              jobs: { label: 'Job Posts', count: activeJobsCount, limit: limits.jobs, kind: 'job' as const },
              events: { label: 'Local Events', count: activeEventsCount, limit: limits.events, kind: 'event' as const },
              offers: { label: 'Promotional Offers', count: activeOffersCount, limit: 10, kind: 'offer' as const },
            }[activeTab];
            const check = checkPlanLimit(cfg.count, cfg.limit);

            const normalizeStatus = (raw?: string, activeFlag = true) => {
              const s = (raw || '').toLowerCase();
              if (s === 'draft' || s === 'deactive' || s === 'schedule' || s === 'deleted') return s;
              if (s === 'paused' || s === 'closed' || s === 'past') return 'deactive';
              if (!s && activeFlag === false) return 'deactive';
              return 'active';
            };
            const matchesFilter = (raw?: string, activeFlag = true) => {
              const st = normalizeStatus(raw, activeFlag);
              if (resourceStatusFilter === 'all') return st !== 'deleted';
              return st === resourceStatusFilter;
            };
            const rawItemsForTab: { status?: string; active?: boolean }[] =
              activeTab === 'services'
                ? myServices
                : activeTab === 'products'
                ? myProducts.map((p) => ({ status: p.status, active: true }))
                : activeTab === 'jobs'
                ? myJobs.map((j) => ({ status: j.status, active: true }))
                : activeTab === 'events'
                ? myEvents.map((ev) => ({ status: ev.status, active: true }))
                : myOffers;

            const statusCount = (tabId: string) => {
              if (tabId === 'all') {
                return rawItemsForTab.filter((x) => normalizeStatus(x.status, x.active ?? true) !== 'deleted').length;
              }
              return rawItemsForTab.filter((x) => normalizeStatus(x.status, x.active ?? true) === tabId).length;
            };

            const statusTabs = [
              { id: 'all', label: 'All' },
              { id: 'active', label: 'Active' },
              { id: 'draft', label: 'Draft' },
              { id: 'deactive', label: 'Deactive' },
              ...(activeTab === 'jobs' || activeTab === 'events' ? [{ id: 'schedule', label: 'Scheduled' }] : []),
              { id: 'deleted', label: 'Deleted' },
            ] as const;

            const renderBadges = (rawStatus?: string, activeFlag = true, approval?: string) => {
              const st = normalizeStatus(rawStatus, activeFlag);
              return (
                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge variant={st === 'active' ? 'success' : st === 'schedule' ? 'navy' : st === 'deleted' ? 'danger' : 'neutral'}>
                    {st === 'schedule' ? 'Scheduled' : st.charAt(0).toUpperCase() + st.slice(1)}
                  </Badge>
                  {approval === 'pending' && <Badge variant="gold">Pending Approval</Badge>}
                  {approval === 'rejected' && <Badge variant="danger">Rejected</Badge>}
                </div>
              );
            };

            const reactivateOrDelete = async (
              kind: 'service' | 'product' | 'job' | 'event' | 'offer',
              endpoint: string,
              item: any,
              setter: React.Dispatch<React.SetStateAction<any[]>>,
              action: 'reactivate' | 'delete'
            ) => {
              if (action === 'reactivate') {
                if (check.isReached) {
                  addToast('Plan quota reached', 'Upgrade your plan or deactivate an active item before reactivating.', 'warning');
                  return;
                }
                const approvalStatus = demoRole === 'admin' ? 'approved' : 'pending';
                const patchBody = { status: 'active', active: true, approvalStatus };
                setter((prev) => prev.map((x) => (x.id === item.id ? { ...x, ...patchBody } : x)));
                await apiPatch(`${endpoint}/${item.id}/`, patchBody).catch(() => { });
                addToast(
                  approvalStatus === 'pending' ? `${kind} submitted for Super Admin approval` : `${kind} reactivated!`,
                  approvalStatus === 'pending'
                    ? 'Status changed to Active. It will appear live once approved by Super Admin.'
                    : undefined,
                  'success'
                );
              } else {
                const patchBody = { status: 'deleted', active: false };
                setter((prev) => prev.map((x) => (x.id === item.id ? { ...x, ...patchBody } : x)));
                await apiPatch(`${endpoint}/${item.id}/`, patchBody).catch(() => { });
                addToast(`${kind} moved to Deleted`, 'You can reactivate it anytime from the Deleted tab.', 'info');
              }
            };

            const renderCardActions = (
              onEdit: () => void,
              onReactivate: () => void,
              onDelete: () => void,
              status: 'active' | 'draft' | 'deactive' | 'schedule' | 'deleted'
            ) => {
              const canReactivate = status === 'deleted' || status === 'draft' || status === 'deactive';
              const isDel = status === 'deleted';
              return (
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onEdit}
                    title="Edit"
                    aria-label="Edit"
                    className="w-8 h-8 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-[#1E2A5E] hover:bg-[#EEF0FB] hover:border-[#1E2A5E]/30 flex items-center justify-center cursor-pointer transition-colors"
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                  </button>
                  {canReactivate && (
                    <button
                      type="button"
                      onClick={onReactivate}
                      title="Reactivate"
                      aria-label="Reactivate"
                      className="w-8 h-8 rounded-xl bg-[#ECFDF5] border border-[#A7F3D0] text-[#15803D] hover:bg-[#D1FAE5] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  {!isDel && (
                    <button
                      type="button"
                      onClick={onDelete}
                      title="Delete"
                      aria-label="Delete"
                      className="w-8 h-8 rounded-xl bg-[#FEF2F2] border border-[#FECACA] text-[#C9423B] hover:bg-[#FEE2E2] flex items-center justify-center cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              );
            };

            const filteredServices = myServices.filter((s) => matchesFilter(s.status, s.active) && (resourceViewMode === 'card' || matchesDateRange(s)));
            const filteredProducts = myProducts.filter((p) => matchesFilter(p.status, true) && (resourceViewMode === 'card' || matchesDateRange(p)));
            const filteredJobs = myJobs.filter((j) => matchesFilter(j.status, true) && (resourceViewMode === 'card' || matchesDateRange(j)));
            const filteredEvents = myEvents.filter((ev) => matchesFilter(ev.status, true) && (resourceViewMode === 'card' || matchesDateRange(ev)));
            const filteredOffers = myOffers.filter((o) => matchesFilter(o.status, o.active) && (resourceViewMode === 'card' || matchesDateRange(o)));

            const getLiveApplicantsCount = (job: any) =>
              Math.max(job.applicantsCount || 0, myApps.filter((a) => a.jobId === job.id).length);

            const exportCurrentGrid = (format: 'excel' | 'pdf') => {
              const titleMap: Record<string, string> = {
                services: `${myListing?.name || 'Vendor'} — Services Report`,
                products: `${myListing?.name || 'Vendor'} — Products Report`,
                jobs: `${myListing?.name || 'Vendor'} — Jobs Report`,
                events: `${myListing?.name || 'Vendor'} — Events Report`,
                offers: `${myListing?.name || 'Vendor'} — Offers Report`,
              };
              let columns: ExportColumn<any>[] = [];
              let rows: any[] = [];
              if (activeTab === 'services') {
                rows = filteredServices;
                columns = [
                  { header: 'Title', key: 'title' },
                  { header: 'Category', key: 'category' },
                  { header: 'Duration', key: 'duration' },
                  { header: 'Price (INR)', key: 'price', align: 'right', format: (r) => r.price ?? 0 },
                  { header: 'Clicks', key: 'clicksCount', align: 'right', format: (r) => r.clicksCount ?? 0 },
                  { header: 'Inquiries', key: 'inquiries', align: 'right', format: () => myInquiries.length },
                  { header: 'Status', key: 'status', format: (r) => normalizeStatus(r.status, r.active) },
                  { header: 'Approval', key: 'approvalStatus', format: (r) => r.approvalStatus || 'approved' },
                  { header: 'Date', key: 'createdAt', format: (r) => getItemDateKey(r) || '—' },
                ];
              } else if (activeTab === 'products') {
                rows = filteredProducts;
                columns = [
                  { header: 'Product', key: 'title' },
                  { header: 'Category', key: 'category' },
                  { header: 'Price (INR)', key: 'price', align: 'right', format: (r) => r.price ?? 0 },
                  { header: 'MRP (INR)', key: 'originalPrice', align: 'right', format: (r) => r.originalPrice ?? 0 },
                  { header: 'Stock', key: 'inStock', format: (r) => (r.inStock ? 'In Stock' : 'Out of Stock') },
                  { header: 'City', key: 'city' },
                  { header: 'Clicks', key: 'clicksCount', align: 'right', format: (r) => r.clicksCount ?? 0 },
                  { header: 'Rating', key: 'rating', align: 'right', format: (r) => r.rating ?? 0 },
                  { header: 'Status', key: 'status', format: (r) => normalizeStatus(r.status, true) },
                  { header: 'Approval', key: 'approvalStatus', format: (r) => r.approvalStatus || 'approved' },
                  { header: 'Date', key: 'createdAt', format: (r) => getItemDateKey(r) || '—' },
                ];
              } else if (activeTab === 'jobs') {
                rows = filteredJobs;
                columns = [
                  { header: 'Job Title', key: 'title' },
                  { header: 'Type', key: 'type' },
                  { header: 'Location', key: 'location' },
                  { header: 'Salary Min', key: 'salaryMin', align: 'right', format: (r) => r.salaryMin ?? 0 },
                  { header: 'Salary Max', key: 'salaryMax', align: 'right', format: (r) => r.salaryMax ?? 0 },
                  { header: 'Clicks', key: 'clicksCount', align: 'right', format: (r) => r.clicksCount ?? 0 },
                  { header: 'Applied', key: 'applicantsCount', align: 'right', format: (r) => getLiveApplicantsCount(r) },
                  { header: 'Posted Date', key: 'postedDate', format: (r) => getItemDateKey(r) || r.postedDate || '—' },
                  { header: 'Status', key: 'status', format: (r) => normalizeStatus(r.status, true) },
                  { header: 'Approval', key: 'approvalStatus', format: (r) => r.approvalStatus || 'approved' },
                ];
              } else if (activeTab === 'events') {
                rows = filteredEvents;
                columns = [
                  { header: 'Event Title', key: 'title' },
                  { header: 'Category', key: 'category' },
                  { header: 'Event Date', key: 'date' },
                  { header: 'Time', key: 'time' },
                  { header: 'Venue', key: 'venue' },
                  { header: 'City', key: 'city' },
                  { header: 'Price (INR)', key: 'price', align: 'right', format: (r) => r.price ?? 0 },
                  { header: 'Clicks', key: 'clicksCount', align: 'right', format: (r) => r.clicksCount ?? 0 },
                  { header: 'Registered', key: 'interestedCount', align: 'right', format: (r) => r.interestedCount ?? 0 },
                  { header: 'Status', key: 'status', format: (r) => normalizeStatus(r.status, true) },
                  { header: 'Approval', key: 'approvalStatus', format: (r) => r.approvalStatus || 'approved' },
                ];
              } else if (activeTab === 'offers') {
                rows = filteredOffers;
                columns = [
                  { header: 'Offer Title', key: 'title' },
                  { header: 'Badge', key: 'badge' },
                  { header: 'Promo Code', key: 'code' },
                  { header: 'Spotlight', key: 'spotlightType' },
                  { header: 'Valid Until', key: 'validUntil' },
                  { header: 'City', key: 'city' },
                  { header: 'Clicks', key: 'clicksCount', align: 'right', format: (r) => r.clicksCount ?? 0 },
                  { header: 'Status', key: 'status', format: (r) => normalizeStatus(r.status, r.active) },
                  { header: 'Approval', key: 'approvalStatus', format: (r) => r.approvalStatus || 'approved' },
                  { header: 'Date', key: 'createdAt', format: (r) => getItemDateKey(r) || '—' },
                ];
              }

              if (format === 'excel') {
                exportToExcel({
                  filename: `bizpot-${activeTab}-${new Date().toISOString().slice(0, 10)}.xls`,
                  title: titleMap[activeTab] || cfg.label,
                  dateRangeLabel,
                  columns,
                  rows,
                });
              } else {
                exportToPdf({
                  title: titleMap[activeTab] || cfg.label,
                  subtitle: `${cfg.label} Analytics & Performance Summary`,
                  dateRangeLabel,
                  columns,
                  rows,
                });
              }
            };

            const activeRowsForTab =
              activeTab === 'services'
                ? filteredServices
                : activeTab === 'products'
                ? filteredProducts
                : activeTab === 'jobs'
                ? filteredJobs
                : activeTab === 'events'
                ? filteredEvents
                : filteredOffers;
            const totalClicksForTab = activeRowsForTab.reduce((acc, r: any) => acc + (r.clicksCount || 0), 0);
            const summaryTextForTab =
              activeTab === 'jobs'
                ? `Clicks: ${totalClicksForTab} · Applied: ${filteredJobs.reduce((a, j) => a + getLiveApplicantsCount(j), 0)}`
                : activeTab === 'events'
                ? `Clicks: ${totalClicksForTab} · Registered: ${filteredEvents.reduce((a, ev) => a + (ev.interestedCount || 0), 0)}`
                : activeTab === 'services'
                ? `Clicks: ${totalClicksForTab} · Business Inquiries: ${myInquiries.length}`
                : `Total Clicks: ${totalClicksForTab}`;

            return (
              <>
                <div className="bp-card rounded-[22px] p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4">
                    <div>
                      <h2 className="text-lg font-display font-bold text-[#1E2A5E]">{cfg.label}</h2>
                      <p className="text-xs text-[#5B6280] mt-0.5 tabular-nums">
                        Plan quota: <strong>{check.used} / {check.limit}</strong> used (only Active &amp; Scheduled count)
                        {check.isReached && ' — Upgrade plan to publish more.'}
                      </p>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {renderViewToggle()}
                      {check.isReached && (
                        <Button variant="secondary" size="sm" onClick={() => setTab('plans')}>
                          Upgrade Limit
                        </Button>
                      )}
                      {!check.isReached && (
                        <Button
                          variant="primary"
                          size="sm"
                          onClick={() => {
                            setEditingItemId(null);
                            setNewTitle('');
                            setNewDesc('');
                            setNewItemStatus('active');
                            setNewScheduledStart('');
                            setNewScheduledEnd('');
                            setNewOfferImage('');
                            setNewEventImages([]);
                            setAddModal(cfg.kind);
                          }}
                        >
                          <Plus className="w-4 h-4" /> Add {cfg.kind}
                        </Button>
                      )}
                    </div>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#F0EAE1] overflow-hidden">
                    <div
                      className={`h-full rounded-full transition-all ${check.isReached ? 'bg-[#C9423B]' : 'bg-[#E2682B]'}`}
                      style={{ width: `${Math.min(100, check.percent)}%` }}
                    />
                  </div>
                  <div className="flex flex-wrap items-center gap-1.5 pt-1">
                    {statusTabs.map((t) => {
                      const cnt = statusCount(t.id);
                      const isSel = resourceStatusFilter === t.id;
                      return (
                        <button
                          key={t.id}
                          type="button"
                          onClick={() => setResourceStatusFilter(t.id as typeof resourceStatusFilter)}
                          className={`px-3 py-1 rounded-full text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${isSel
                            ? 'bg-[#1E2A5E] text-white'
                            : 'bg-[#FFFBF6] border border-[#EBE4DA] text-[#5B6280] hover:text-[#1E2A5E]'
                            }`}
                        >
                          <span>{t.label}</span>
                          <span
                            className={`text-[10px] px-1.5 py-0.5 rounded-full tabular-nums ${
                              isSel ? 'bg-white/20 text-white' : 'bg-white text-[#8E94AC] border border-[#EBE4DA]/60'
                            }`}
                          >
                            {cnt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                  {resourceViewMode === 'grid' &&
                    renderGridExportBar(
                      activeRowsForTab.length,
                      summaryTextForTab,
                      () => exportCurrentGrid('excel'),
                      () => exportCurrentGrid('pdf')
                    )}
                </div>

                {resourceViewMode === 'grid' ? (
                  <div className="bp-card rounded-[22px] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#FFFBF6] border-b border-[#EBE4DA] text-[11px] font-bold uppercase tracking-wider text-[#5B6280]">
                            {activeTab === 'services' && (
                              <>
                                <th className="px-3 py-2.5">Service</th>
                                <th className="px-3 py-2.5">Duration</th>
                                <th className="px-3 py-2.5 text-right">Price</th>
                                <th className="px-3 py-2.5 text-right">Clicks</th>
                                <th className="px-3 py-2.5 text-right">Inquiries</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5">Date</th>
                                <th className="px-3 py-2.5 text-right">Actions</th>
                              </>
                            )}
                            {activeTab === 'products' && (
                              <>
                                <th className="px-3 py-2.5">Product</th>
                                <th className="px-3 py-2.5 text-right">Price / MRP</th>
                                <th className="px-3 py-2.5">Stock</th>
                                <th className="px-3 py-2.5">City</th>
                                <th className="px-3 py-2.5 text-right">Clicks</th>
                                <th className="px-3 py-2.5 text-right">Rating</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5">Date</th>
                                <th className="px-3 py-2.5 text-right">Actions</th>
                              </>
                            )}
                            {activeTab === 'jobs' && (
                              <>
                                <th className="px-3 py-2.5">Job Title</th>
                                <th className="px-3 py-2.5">Type</th>
                                <th className="px-3 py-2.5">Location</th>
                                <th className="px-3 py-2.5 text-right">Salary</th>
                                <th className="px-3 py-2.5 text-right">Clicks</th>
                                <th className="px-3 py-2.5 text-right">Applied</th>
                                <th className="px-3 py-2.5">Posted</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5 text-right">Actions</th>
                              </>
                            )}
                            {activeTab === 'events' && (
                              <>
                                <th className="px-3 py-2.5">Event</th>
                                <th className="px-3 py-2.5">Date &amp; Time</th>
                                <th className="px-3 py-2.5">Venue / City</th>
                                <th className="px-3 py-2.5 text-right">Price</th>
                                <th className="px-3 py-2.5 text-right">Clicks</th>
                                <th className="px-3 py-2.5 text-right">Registered</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5 text-right">Actions</th>
                              </>
                            )}
                            {activeTab === 'offers' && (
                              <>
                                <th className="px-3 py-2.5">Offer</th>
                                <th className="px-3 py-2.5">Badge</th>
                                <th className="px-3 py-2.5">Code</th>
                                <th className="px-3 py-2.5">Valid Until</th>
                                <th className="px-3 py-2.5">City</th>
                                <th className="px-3 py-2.5 text-right">Clicks</th>
                                <th className="px-3 py-2.5">Status</th>
                                <th className="px-3 py-2.5">Date</th>
                                <th className="px-3 py-2.5 text-right">Actions</th>
                              </>
                            )}
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBE4DA] text-xs">
                          {activeRowsForTab.length === 0 ? (
                            <tr>
                              <td colSpan={10} className="px-4 py-8 text-center text-[#5B6280]">
                                No {cfg.label.toLowerCase()} match the selected filters or date range.
                              </td>
                            </tr>
                          ) : (
                            <>
                              {activeTab === 'services' &&
                                filteredServices.map((s) => {
                                  const st = normalizeStatus(s.status, s.active);
                                  return (
                                    <tr key={s.id} className="hover:bg-[#FFFBF6]/80">
                                      <td className="px-3 py-2.5 max-w-[220px]">
                                        <p className="font-bold text-[#1E2A5E] truncate" title={s.title}>{s.title}</p>
                                        <p className="text-[11px] text-[#5B6280] truncate">{s.category}</p>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280]">{s.duration}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#1E2A5E] whitespace-nowrap">{formatINR(s.price)}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#E2682B]">{s.clicksCount ?? 0}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#1E2A5E]">{myInquiries.length}</td>
                                      <td className="px-3 py-2.5">{renderBadges(s.status, s.active, s.approvalStatus)}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280] font-mono-num">{getItemDateKey(s) || '—'}</td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                          {renderCardActions(
                                            () => openEditModal('service', s),
                                            () => reactivateOrDelete('service', '/directory/services', s, setServices, 'reactivate'),
                                            () => reactivateOrDelete('service', '/directory/services', s, setServices, 'delete'),
                                            st
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              {activeTab === 'products' &&
                                filteredProducts.map((p) => {
                                  const st = normalizeStatus(p.status, true);
                                  return (
                                    <tr key={p.id} className="hover:bg-[#FFFBF6]/80">
                                      <td className="px-3 py-2.5 max-w-[220px]">
                                        <p className="font-bold text-[#1E2A5E] truncate" title={p.title}>{p.title}</p>
                                        <p className="text-[11px] text-[#5B6280] truncate">{p.category}</p>
                                      </td>
                                      <td className="px-3 py-2.5 text-right font-mono-num whitespace-nowrap">
                                        <span className="font-bold text-[#E2682B]">{formatINR(p.price)}</span>
                                        <span className="block text-[10px] text-[#8E94AC] line-through">{formatINR(p.originalPrice)}</span>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap">
                                        <Badge variant={p.inStock ? 'success' : 'danger'}>{p.inStock ? 'In Stock' : 'Out'}</Badge>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280]">{p.city}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#E2682B]">{p.clicksCount ?? 0}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num text-[#1E2A5E]">{p.rating?.toFixed(1) ?? '5.0'}</td>
                                      <td className="px-3 py-2.5">{renderBadges(p.status, true, p.approvalStatus)}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280] font-mono-num">{getItemDateKey(p) || '—'}</td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                          {renderCardActions(
                                            () => openEditModal('product', p),
                                            () => reactivateOrDelete('product', '/directory/products', p, setProducts, 'reactivate'),
                                            () => reactivateOrDelete('product', '/directory/products', p, setProducts, 'delete'),
                                            st
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              {activeTab === 'jobs' &&
                                filteredJobs.map((j) => {
                                  const st = normalizeStatus(j.status, true);
                                  return (
                                    <tr key={j.id} className="hover:bg-[#FFFBF6]/80">
                                      <td className="px-3 py-2.5 max-w-[200px]">
                                        <p className="font-bold text-[#1E2A5E] truncate" title={j.title}>{j.title}</p>
                                        <p className="text-[11px] text-[#5B6280] truncate">{j.experience}</p>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap"><Badge variant="navy">{j.type}</Badge></td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280]">{j.location}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#3E9B6B] whitespace-nowrap">
                                        {formatINR(j.salaryMin)}–{formatINR(j.salaryMax)}
                                      </td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#E2682B]">{j.clicksCount ?? 0}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#1E2A5E]">{getLiveApplicantsCount(j)}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280] font-mono-num">{formatDateDDMMYYYY(j.postedDate)}</td>
                                      <td className="px-3 py-2.5">{renderBadges(j.status, true, j.approvalStatus)}</td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                          {renderCardActions(
                                            () => openEditModal('job', j),
                                            () => reactivateOrDelete('job', '/directory/jobs', j, setJobs, 'reactivate'),
                                            () => reactivateOrDelete('job', '/directory/jobs', j, setJobs, 'delete'),
                                            st
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              {activeTab === 'events' &&
                                filteredEvents.map((ev) => {
                                  const st = normalizeStatus(ev.status, true);
                                  return (
                                    <tr key={ev.id} className="hover:bg-[#FFFBF6]/80">
                                      <td className="px-3 py-2.5 max-w-[200px]">
                                        <p className="font-bold text-[#1E2A5E] truncate" title={ev.title}>{ev.title}</p>
                                        <p className="text-[11px] text-[#5B6280] truncate">{ev.category}</p>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280] font-mono-num">
                                        {formatDateDDMMYYYY(ev.date)}
                                        <span className="block text-[10px]">{ev.time}</span>
                                      </td>
                                      <td className="px-3 py-2.5 max-w-[160px] truncate text-[#5B6280]" title={`${ev.venue}, ${ev.city}`}>
                                        {ev.venue}, {ev.city}
                                      </td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#1E2A5E] whitespace-nowrap">
                                        {ev.price === 0 ? 'Free' : formatINR(ev.price)}
                                      </td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#E2682B]">{ev.clicksCount ?? 0}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-bold text-[#1E2A5E]">{ev.interestedCount ?? 0}</td>
                                      <td className="px-3 py-2.5">{renderBadges(ev.status, true, ev.approvalStatus)}</td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                          {renderCardActions(
                                            () => openEditModal('event', ev),
                                            () => reactivateOrDelete('event', '/directory/events', ev, setEvents, 'reactivate'),
                                            () => reactivateOrDelete('event', '/directory/events', ev, setEvents, 'delete'),
                                            st
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                              {activeTab === 'offers' &&
                                filteredOffers.map((o) => {
                                  const st = normalizeStatus(o.status, o.active);
                                  return (
                                    <tr key={o.id} className="hover:bg-[#FFFBF6]/80">
                                      <td className="px-3 py-2.5 max-w-[200px]">
                                        <p className="font-bold text-[#1E2A5E] truncate" title={o.title}>{o.title}</p>
                                        <p className="text-[11px] text-[#5B6280] truncate">{o.subtitle}</p>
                                      </td>
                                      <td className="px-3 py-2.5 whitespace-nowrap"><Badge variant="orange">{o.badge}</Badge></td>
                                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-num font-bold text-[#1E2A5E]">{o.code}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap font-mono-num text-[#5B6280]">{o.validUntil}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280]">{o.city}</td>
                                      <td className="px-3 py-2.5 text-right font-mono-num font-semibold text-[#E2682B]">{o.clicksCount ?? 0}</td>
                                      <td className="px-3 py-2.5">{renderBadges(o.status, o.active, o.approvalStatus)}</td>
                                      <td className="px-3 py-2.5 whitespace-nowrap text-[#5B6280] font-mono-num">{getItemDateKey(o) || '—'}</td>
                                      <td className="px-3 py-2.5">
                                        <div className="flex justify-end">
                                          {renderCardActions(
                                            () => openEditModal('offer', o),
                                            () => reactivateOrDelete('offer', '/directory/offers', o, setOffers, 'reactivate'),
                                            () => reactivateOrDelete('offer', '/directory/offers', o, setOffers, 'delete'),
                                            st
                                          )}
                                        </div>
                                      </td>
                                    </tr>
                                  );
                                })}
                            </>
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
                  {activeTab === 'services' &&
                    filteredServices.map((s) => {
                      const itemStatus = normalizeStatus(s.status, s.active);
                      return (
                        <div key={s.id} className="bp-card rounded-[22px] p-5 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex justify-between items-start gap-2">
                              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{s.title}</h3>
                              {renderBadges(s.status, s.active, s.approvalStatus)}
                            </div>
                            <p className="text-xs text-[#5B6280] mt-1">{s.duration} · {formatINR(s.price)}</p>
                            <p className="text-xs text-[#5B6280] mt-2 line-clamp-2">{s.description}</p>
                            <div className="flex flex-wrap items-center gap-2 mt-2.5 text-[11px] font-semibold text-[#5B6280] tabular-nums">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                <MousePointerClick className="w-3 h-3 text-[#E2682B]" /> {s.clicksCount ?? 0} clicks
                              </span>
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                <MessageSquare className="w-3 h-3 text-[#1E2A5E]" /> {myInquiries.length} inquiries
                              </span>
                            </div>
                          </div>
                          <div className="pt-3 border-t border-[#EBE4DA] flex justify-end">
                            {renderCardActions(
                              () => openEditModal('service', s),
                              () => reactivateOrDelete('service', '/directory/services', s, setServices, 'reactivate'),
                              () => reactivateOrDelete('service', '/directory/services', s, setServices, 'delete'),
                              itemStatus
                            )}
                          </div>
                        </div>
                      );
                    })}

                  {activeTab === 'products' &&
                    filteredProducts.map((p) => {
                      const itemStatus = normalizeStatus(p.status, true);
                      return (
                        <div key={p.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                          <div>
                            <SafeImage src={p.images[0]} alt={p.title} className="w-full h-36 object-cover" />
                            <div className="p-4 space-y-1.5">
                              <div className="flex items-start justify-between gap-2">
                                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{p.title}</h3>
                              </div>
                              {renderBadges(p.status, true, p.approvalStatus)}
                              <p className="text-sm font-mono-num font-bold text-[#E2682B] mt-1">{formatINR(p.price)}</p>
                              <div className="flex items-center gap-2 pt-1 text-[11px] font-semibold text-[#5B6280] tabular-nums">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                  <MousePointerClick className="w-3 h-3 text-[#E2682B]" /> {p.clicksCount ?? 0} clicks
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                  <Star className="w-3 h-3 text-[#F2B33D]" /> {p.rating?.toFixed(1) ?? '5.0'}
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="px-4 pb-4 flex justify-between items-center text-xs">
                            <Badge variant={p.inStock ? 'success' : 'danger'}>{p.inStock ? 'In Stock' : 'Out of Stock'}</Badge>
                            {renderCardActions(
                              () => openEditModal('product', p),
                              () => reactivateOrDelete('product', '/directory/products', p, setProducts, 'reactivate'),
                              () => reactivateOrDelete('product', '/directory/products', p, setProducts, 'delete'),
                              itemStatus
                            )}
                          </div>
                        </div>
                      );
                    })}

                  {activeTab === 'jobs' &&
                    filteredJobs.map((j) => {
                      const itemStatus = normalizeStatus(j.status, true);
                      const liveApplicants = getLiveApplicantsCount(j);
                      return (
                        <div key={j.id} className="bp-card rounded-[22px] p-5 flex flex-col justify-between gap-3">
                          <div>
                            <div className="flex flex-wrap items-center justify-between gap-1.5">
                              <Badge variant="navy">{j.type}</Badge>
                              {renderBadges(j.status, true, j.approvalStatus)}
                            </div>
                            <h3 className="mt-2 text-sm font-display font-bold text-[#1E2A5E]">{j.title}</h3>
                            <p className="text-xs text-[#3E9B6B] font-mono-num font-bold mt-1">
                              {formatINR(j.salaryMin)} – {formatINR(j.salaryMax)}/mo
                            </p>
                            <p className="text-xs text-[#5B6280] mt-1">{liveApplicants} applicants · {j.clicksCount ?? 0} clicks · Posted {formatDateDDMMYYYY(j.postedDate)}</p>
                            {(j.status === 'schedule' || j.scheduledStart || j.scheduledEnd) && (
                              <div className="mt-2">
                                <ScheduleCountdownBadge scheduledStart={j.scheduledStart} scheduledEnd={j.scheduledEnd} />
                              </div>
                            )}
                          </div>
                          <div className="flex justify-between items-center pt-3 border-t border-[#EBE4DA] text-xs">
                            <button type="button" onClick={() => setTab('applications')} className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer">
                              View applicants &rarr;
                            </button>
                            {renderCardActions(
                              () => openEditModal('job', j),
                              () => reactivateOrDelete('job', '/directory/jobs', j, setJobs, 'reactivate'),
                              () => reactivateOrDelete('job', '/directory/jobs', j, setJobs, 'delete'),
                              itemStatus
                            )}
                          </div>
                        </div>
                      );
                    })}

                  {activeTab === 'events' &&
                    filteredEvents.map((ev) => {
                      const itemStatus = normalizeStatus(ev.status, true);
                      return (
                        <div key={ev.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                          <div>
                            <SafeImage src={ev.image} alt={ev.title} className="w-full h-36 object-cover" />
                            <div className="p-4 space-y-2">
                              {renderBadges(ev.status, true, ev.approvalStatus)}
                              <p className="text-xs font-semibold text-[#E2682B] font-mono-num">{formatDateDDMMYYYY(ev.date)}</p>
                              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{ev.title}</h3>
                              <div className="flex flex-wrap items-center gap-2 text-[11px] font-semibold text-[#5B6280] tabular-nums">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                  <MousePointerClick className="w-3 h-3 text-[#E2682B]" /> {ev.clicksCount ?? 0} clicks
                                </span>
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                  <Users className="w-3 h-3 text-[#1E2A5E]" /> {ev.interestedCount ?? 0} registered
                                </span>
                              </div>
                              {(ev.status === 'schedule' || ev.scheduledStart || ev.scheduledEnd) && (
                                <ScheduleCountdownBadge scheduledStart={ev.scheduledStart} scheduledEnd={ev.scheduledEnd} />
                              )}
                            </div>
                          </div>
                          <div className="px-4 pb-4 flex justify-end">
                            {renderCardActions(
                              () => openEditModal('event', ev),
                              () => reactivateOrDelete('event', '/directory/events', ev, setEvents, 'reactivate'),
                              () => reactivateOrDelete('event', '/directory/events', ev, setEvents, 'delete'),
                              itemStatus
                            )}
                          </div>
                        </div>
                      );
                    })}

                  {activeTab === 'offers' &&
                    filteredOffers.map((o) => {
                      const itemStatus = normalizeStatus(o.status, o.active);
                      return (
                        <div key={o.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                          <div>
                            {o.image && <SafeImage src={o.image} alt={o.title} className="w-full h-32 object-cover" />}
                            <div className="p-5 space-y-2">
                              <div className="flex flex-wrap items-center justify-between gap-1.5">
                                <Badge variant="orange">{o.badge}</Badge>
                                {renderBadges(o.status, o.active, o.approvalStatus)}
                              </div>
                              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{o.title}</h3>
                              <p className="text-xs text-[#5B6280]">{o.subtitle}</p>
                              <p className="text-xs font-mono-num font-bold text-[#1E2A5E]">Code: {o.code} · Till {o.validUntil}</p>
                              <div className="flex items-center gap-2 text-[11px] font-semibold text-[#5B6280] tabular-nums">
                                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA]">
                                  <MousePointerClick className="w-3 h-3 text-[#E2682B]" /> {o.clicksCount ?? 0} clicks
                                </span>
                              </div>
                            </div>
                          </div>
                          <div className="px-5 pb-4 pt-3 border-t border-[#EBE4DA] flex justify-end">
                            {renderCardActions(
                              () => openEditModal('offer', o),
                              () => reactivateOrDelete('offer', '/directory/offers', o, setOffers, 'reactivate'),
                              () => reactivateOrDelete('offer', '/directory/offers', o, setOffers, 'delete'),
                              itemStatus
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
                )}
              </>
            );
          })()}
        </div>
      )}

      {/* ================= INQUIRIES (RULE 6 & 7: QUOTA + STATUS FILTER + NUMERIC LIMIT BLUR) ================= */}
      {activeTab === 'inquiries' && (() => {
        const inqLimit = limits.inquiries && limits.inquiries > 0 ? limits.inquiries : 9999;
        const filteredInq = (
          inqStatusFilter === 'All' ? myInquiries : myInquiries.filter((i) => i.status === inqStatusFilter)
        ).filter((i) => resourceViewMode === 'card' || matchesDateRange(i));
        const visibleInq = filteredInq.slice(0, inqLimit);
        const lockedInq = filteredInq.slice(inqLimit);

        const exportInquiries = (format: 'excel' | 'pdf') => {
          const columns: ExportColumn<any>[] = [
            { header: 'Customer', key: 'customerName' },
            { header: 'Phone', key: 'customerPhone' },
            { header: 'Email', key: 'customerEmail' },
            { header: 'Subject', key: 'subject' },
            { header: 'Type', key: 'type' },
            { header: 'Date', key: 'date', format: (r) => getItemDateKey(r) || r.date || '—' },
            { header: 'Status', key: 'status' },
            { header: 'Message', key: 'message' },
          ];
          if (format === 'excel') {
            exportToExcel({
              filename: `bizpot-inquiries-${new Date().toISOString().slice(0, 10)}.xls`,
              title: `${myListing?.name || 'Vendor'} — Inquiries Report`,
              dateRangeLabel,
              columns,
              rows: visibleInq,
            });
          } else {
            exportToPdf({
              title: `${myListing?.name || 'Vendor'} — Inquiries Report`,
              subtitle: `Customer Inquiries (${inqStatusFilter})`,
              dateRangeLabel,
              columns,
              rows: visibleInq,
            });
          }
        };

        return (
          <div className="space-y-5">
            <div className="bp-card rounded-[22px] p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                    Customer Inquiries ({myInquiries.length})
                  </h2>
                  <p className="text-xs text-[#5B6280] mt-0.5">
                    {canSeeInquiries
                      ? limits.inquiries && limits.inquiries > 0
                        ? `Plan visibility quota: showing up to ${limits.inquiries} inquiries (${Math.min(myInquiries.length, limits.inquiries)} / ${limits.inquiries} unlocked).`
                        : 'Full lead contact details unlocked on your active plan.'
                      : `You have received ${myInquiries.length} inquiries. Upgrade to a plan with Inquiry Details to view customer names, phone numbers, and messages.`}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  {renderViewToggle()}
                  <div className="flex flex-wrap items-center gap-1.5 bg-[#FFFBF6] p-1 rounded-xl border border-[#EBE4DA]">
                    {(['All', 'New', 'Contacted', 'Closed'] as const).map((st) => {
                      const cnt = st === 'All' ? myInquiries.length : myInquiries.filter((x) => x.status === st).length;
                      return (
                        <button
                          key={st}
                          type="button"
                          onClick={() => setInqStatusFilter(st)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${inqStatusFilter === st
                            ? 'bg-[#1E2A5E] text-white'
                            : 'text-[#5B6280] hover:text-[#1E2A5E]'
                            }`}
                        >
                          <span>{st}</span>
                          <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${inqStatusFilter === st ? 'bg-white/20 text-white' : 'bg-white text-[#8E94AC]'}`}>
                            {cnt}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>
              </div>
              {resourceViewMode === 'grid' && canSeeInquiries &&
                renderGridExportBar(
                  visibleInq.length,
                  `New: ${visibleInq.filter((x) => x.status === 'New').length} · Contacted: ${visibleInq.filter((x) => x.status === 'Contacted').length} · Closed: ${visibleInq.filter((x) => x.status === 'Closed').length}`,
                  () => exportInquiries('excel'),
                  () => exportInquiries('pdf')
                )}
            </div>

            <LockBlurOverlay
              locked={!canSeeInquiries}
              title={`You have ${myInquiries.length} customer ${myInquiries.length === 1 ? 'inquiry' : 'inquiries'} waiting!`}
              description="Purchase a plan to view full customer contact details, phone numbers, emails, and reply directly."
              ctaLabel="Purchase Plan to View Inquiries"
              onCta={() => setTab('plans')}
            >
              {resourceViewMode === 'grid' ? (
                <div className="space-y-4">
                  <div className="bp-card rounded-[22px] overflow-hidden">
                    <div className="overflow-x-auto">
                      <table className="w-full text-left border-collapse">
                        <thead>
                          <tr className="bg-[#FFFBF6] border-b border-[#EBE4DA] text-[11px] font-bold uppercase tracking-wider text-[#5B6280]">
                            <th className="px-3 py-2.5">Customer</th>
                            <th className="px-3 py-2.5">Contact</th>
                            <th className="px-3 py-2.5">Subject &amp; Message</th>
                            <th className="px-3 py-2.5">Type</th>
                            <th className="px-3 py-2.5">Date</th>
                            <th className="px-3 py-2.5">Status</th>
                            <th className="px-3 py-2.5 text-right">Action</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-[#EBE4DA] text-xs">
                          {visibleInq.length === 0 ? (
                            <tr>
                              <td colSpan={7} className="px-4 py-8 text-center text-[#5B6280]">
                                No inquiries match the selected filters or date range.
                              </td>
                            </tr>
                          ) : (
                            visibleInq.map((inq) => (
                              <tr key={inq.id} className="hover:bg-[#FFFBF6]/80">
                                <td className="px-3 py-2.5 font-bold text-[#1E2A5E] whitespace-nowrap">{inq.customerName}</td>
                                <td className="px-3 py-2.5 font-mono-num text-[#5B6280] whitespace-nowrap">
                                  <span>{inq.customerPhone}</span>
                                  {inq.customerEmail && <span className="block text-[10px]">{inq.customerEmail}</span>}
                                </td>
                                <td className="px-3 py-2.5 max-w-[260px]">
                                  <p className="font-semibold text-[#E2682B] truncate" title={inq.subject}>{inq.subject}</p>
                                  <p className="text-[11px] text-[#5B6280] truncate" title={inq.message}>{inq.message}</p>
                                </td>
                                <td className="px-3 py-2.5 whitespace-nowrap capitalize text-[#5B6280]">{inq.type}</td>
                                <td className="px-3 py-2.5 whitespace-nowrap font-mono-num text-[#5B6280]">{getItemDateKey(inq) || inq.date}</td>
                                <td className="px-3 py-2.5">
                                  <select
                                    aria-label={`Status for ${inq.customerName}`}
                                    value={inq.status}
                                    onChange={(e) => {
                                      const status = e.target.value as typeof inq.status;
                                      setInquiries((prev) => prev.map((x) => (x.id === inq.id ? { ...x, status } : x)));
                                      apiPatch(`/directory/inquiries/${inq.id}/`, { status }).catch(() => { });
                                      addToast(`Marked inquiry as ${status}`, undefined, 'info');
                                    }}
                                    className="px-2 py-1 rounded-lg bg-[#FFFBF6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E]"
                                  >
                                    <option value="New">New</option>
                                    <option value="Contacted">Contacted</option>
                                    <option value="Closed">Closed</option>
                                  </select>
                                </td>
                                <td className="px-3 py-2.5 text-right">
                                  <Button
                                    size="sm"
                                    variant="primary"
                                    onClick={() => addToast(`Contacting ${inq.customerName}`, `Phone: ${inq.customerPhone}`, 'success')}
                                  >
                                    <Phone className="w-3 h-3" /> Contact
                                  </Button>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>
              ) : (
              <div className="space-y-3.5">
                {visibleInq.map((inq) => (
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
                            apiPatch(`/directory/inquiries/${inq.id}/`, { status }).catch(() => { });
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

                {lockedInq.length > 0 && (
                  <LockBlurOverlay
                    locked
                    title={`+${lockedInq.length} more ${lockedInq.length === 1 ? 'inquiry' : 'inquiries'} beyond your plan quota (${inqLimit})`}
                    description="Purchase a higher plan to unlock all remaining customer inquiries and contact details."
                    ctaLabel="Upgrade Plan to Unlock More"
                    onCta={() => setTab('plans')}
                  >
                    <div className="space-y-3">
                      {lockedInq.slice(0, 2).map((inq) => (
                        <div key={inq.id} className="bp-card rounded-[22px] p-5">
                          <h3 className="text-base font-display font-bold text-[#1E2A5E]">{inq.customerName}</h3>
                          <p className="text-xs text-[#5B6280] mt-1">{inq.subject} · {inq.customerPhone}</p>
                        </div>
                      ))}
                    </div>
                  </LockBlurOverlay>
                )}
              </div>
              )}
            </LockBlurOverlay>
          </div>
        );
      })()}

      {/* ================= JOB APPLICATIONS (RULE 6 & 7) ================= */}
      {activeTab === 'applications' && (() => {
        const appLimit = limits.jobApplications && limits.jobApplications > 0 ? limits.jobApplications : 9999;
        const jobRoleOptions = Array.from(new Set(myApps.map((a) => a.jobTitle).filter(Boolean)));
        const filteredApps = myApps.filter((a) => {
          if (appStageFilter !== 'All' && a.status !== appStageFilter) return false;
          if (appJobFilter !== 'All' && a.jobTitle !== appJobFilter) return false;
          return true;
        });
        const visibleApps = filteredApps.slice(0, appLimit);
        const lockedApps = filteredApps.slice(appLimit);
        return (
          <div className="space-y-5">
            <div className="bp-card rounded-[22px] p-5 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                    Job Applications ({myApps.length})
                  </h2>
                  <p className="text-xs text-[#5B6280] mt-0.5">
                    {canSeeJobApps
                      ? limits.jobApplications && limits.jobApplications > 0
                        ? `Plan visibility quota: showing up to ${limits.jobApplications} applications (${Math.min(myApps.length, limits.jobApplications)} / ${limits.jobApplications} unlocked).`
                        : 'Review resumes and update hiring stages for your open roles.'
                      : `You have ${myApps.length} job applications waiting. Upgrade to a plan with Job Application Details to download resumes.`}
                  </p>
                </div>
                {jobRoleOptions.length > 0 && (
                  <select
                    aria-label="Filter by job role"
                    value={appJobFilter}
                    onChange={(e) => setAppJobFilter(e.target.value)}
                    className="h-9 px-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA] text-xs font-semibold text-[#1E2A5E] focus:outline-none focus:border-[#E2682B]"
                  >
                    <option value="All">All Job Roles ({myApps.length})</option>
                    {jobRoleOptions.map((role) => (
                      <option key={role} value={role}>
                        {role} ({myApps.filter((a) => a.jobTitle === role).length})
                      </option>
                    ))}
                  </select>
                )}
              </div>
              <div className="flex flex-wrap items-center gap-1.5 bg-[#FFFBF6] p-1 rounded-xl border border-[#EBE4DA]">
                {(['All', 'Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Hired', 'Rejected'] as const).map((st) => {
                  const cnt = st === 'All' ? myApps.length : myApps.filter((a) => a.status === st).length;
                  return (
                    <button
                      key={st}
                      type="button"
                      onClick={() => setAppStageFilter(st)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition-colors inline-flex items-center gap-1.5 ${appStageFilter === st
                        ? 'bg-[#1E2A5E] text-white'
                        : 'text-[#5B6280] hover:text-[#1E2A5E]'
                        }`}
                    >
                      <span>{st}</span>
                      <span className={`text-[10px] px-1.5 py-0.5 rounded-full ${appStageFilter === st ? 'bg-white/20 text-white' : 'bg-white text-[#8E94AC]'}`}>
                        {cnt}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <LockBlurOverlay
              locked={!canSeeJobApps}
              title={`You have ${myApps.length} job ${myApps.length === 1 ? 'application' : 'applications'} waiting!`}
              description="Purchase a plan to view candidate details, download resumes, and update hiring stages."
              ctaLabel="Purchase Plan to View Applications"
              onCta={() => setTab('plans')}
            >
              <div className="space-y-3.5">
                {visibleApps.map((app) => {
                  const stages = ['Submitted', 'Under Review', 'Shortlisted', 'Interview Scheduled', 'Hired'];
                  const currentIdx = stages.indexOf(app.status);
                  return (
                    <div key={app.id} className="bp-card rounded-[22px] p-5 space-y-3.5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <h3 className="text-base font-display font-bold text-[#1E2A5E]">{app.applicantName}</h3>
                            <Badge variant={app.status === 'Hired' ? 'success' : app.status === 'Rejected' ? 'danger' : 'orange'}>
                              {app.status}
                            </Badge>
                          </div>
                          <p className="text-xs font-semibold text-[#E2682B]">Applied for: {app.jobTitle}</p>
                          <p className="text-xs text-[#5B6280] mt-1 font-mono-num">
                            {app.applicantPhone} · {app.applicantEmail} · {app.appliedDate}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            aria-label={`Stage for ${app.applicantName}`}
                            value={app.status}
                            onChange={async (e) => {
                              const status = e.target.value as typeof app.status;
                              setJobApplications((prev) => prev.map((x) => (x.id === app.id ? { ...x, status } : x)));
                              await apiPatch(`/directory/job-applications/${app.id}/`, { status }).catch(() => { });
                              addToast(`Candidate moved to ${status}`, `${app.applicantName} has been notified.`, 'success');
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

                      {/* Visual Hiring Pipeline Stepper */}
                      {app.status !== 'Rejected' && (
                        <div className="grid grid-cols-5 gap-1.5 pt-1">
                          {stages.map((st, idx) => {
                            const done = currentIdx >= idx;
                            return (
                              <div key={st} className="space-y-1">
                                <div className={`h-1.5 rounded-full transition-colors ${done ? 'bg-[#3E9B6B]' : 'bg-[#EBE4DA]'}`} />
                                <p className={`text-[10px] font-semibold truncate ${done ? 'text-[#1E2A5E]' : 'text-[#8E94AC]'}`}>
                                  {st}
                                </p>
                              </div>
                            );
                          })}
                        </div>
                      )}

                      <p className="text-xs text-[#5B6280] bg-[#FFFBF6] p-3.5 rounded-xl border border-[#EBE4DA]">
                        {app.coverNote || 'No cover note provided.'}
                      </p>
                    </div>
                  );
                })}
                {lockedApps.length > 0 && (
                  <LockBlurOverlay
                    locked
                    title={`+${lockedApps.length} more ${lockedApps.length === 1 ? 'application' : 'applications'} beyond your plan quota (${appLimit})`}
                    description="Upgrade your plan to unlock all remaining candidate resumes and hiring controls."
                    ctaLabel="Upgrade Plan to Unlock More"
                    onCta={() => setTab('plans')}
                  >
                    <div className="space-y-3">
                      {lockedApps.slice(0, 2).map((app) => (
                        <div key={app.id} className="bp-card rounded-[22px] p-5">
                          <h3 className="text-base font-display font-bold text-[#1E2A5E]">{app.applicantName}</h3>
                          <p className="text-xs text-[#5B6280] mt-1">{app.jobTitle} · {app.appliedDate}</p>
                        </div>
                      ))}
                    </div>
                  </LockBlurOverlay>
                )}
              </div>
            </LockBlurOverlay>
          </div>
        );
      })()}

      {/* ================= REVIEWS ================= */}
      {activeTab === 'reviews' && (() => {
        const revLimit = limits.reviews && limits.reviews > 0 ? limits.reviews : 9999;
        const visibleReviews = myReviews.slice(0, revLimit);
        const lockedReviews = myReviews.slice(revLimit);
        return (
          <div className="space-y-4">
            <div className="bp-card rounded-[22px] p-5 flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-lg font-display font-bold text-[#1E2A5E]">
                  Customer Reviews ({myReviews.length})
                </h2>
                <p className="text-xs text-[#5B6280] mt-0.5">
                  {canManageReviews
                    ? limits.reviews && limits.reviews > 0
                      ? `Plan visibility quota: showing up to ${limits.reviews} reviews (${Math.min(myReviews.length, limits.reviews)} / ${limits.reviews} unlocked).`
                      : 'Reply to customer feedback and build trust.'
                    : `You have ${myReviews.length} customer reviews. Purchase a plan to reply and manage reviews.`}
                </p>
              </div>
            </div>
            <LockBlurOverlay
              locked={!canManageReviews}
              title={`You have ${myReviews.length} customer ${myReviews.length === 1 ? 'review' : 'reviews'}!`}
              description="Purchase a plan to manage customer reviews and post verified owner replies."
              ctaLabel="Purchase Plan to Manage Reviews"
              onCta={() => setTab('plans')}
            >
              <div className="space-y-4">
                {visibleReviews.map((rev) => (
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
                {lockedReviews.length > 0 && (
                  <LockBlurOverlay
                    locked
                    title={`+${lockedReviews.length} more ${lockedReviews.length === 1 ? 'review' : 'reviews'} beyond your plan quota (${revLimit})`}
                    description="Upgrade your plan to view and reply to all customer reviews."
                    ctaLabel="Upgrade Plan to Unlock More"
                    onCta={() => setTab('plans')}
                  >
                    <div className="space-y-3">
                      {lockedReviews.slice(0, 2).map((rev) => (
                        <div key={rev.id} className="bp-card rounded-[22px] p-5">
                          <p className="text-sm font-bold text-[#1E2A5E]">{rev.userName}</p>
                          <p className="text-xs text-[#5B6280] mt-1">{rev.title}</p>
                        </div>
                      ))}
                    </div>
                  </LockBlurOverlay>
                )}
              </div>
            </LockBlurOverlay>
          </div>
        );
      })()}

      {/* ================= GALLERY & BROCHURE (100% DYNAMIC) ================= */}
      {activeTab === 'gallery' && (
        <div className="space-y-6">
          <div className="bp-card rounded-[24px] p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-base font-display font-bold text-[#1E2A5E]">Photo Gallery</h2>
                <p className="text-xs text-[#5B6280]">
                  {myListing.gallery.length} / {limits.galleryImages} gallery slots used on your current plan
                </p>
              </div>
              <label
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-colors ${myListing.gallery.length >= limits.galleryImages
                  ? 'bg-[#F5F5F5] text-[#8E94AC] border-[#EBE4DA] cursor-not-allowed'
                  : 'bg-white border-[#EBE4DA] hover:border-[#E2682B] text-[#1E2A5E] cursor-pointer'
                  }`}
              >
                <Upload className="w-4 h-4 text-[#E2682B]" />
                <span>{uploadingProfileMedia === 'gallery' ? 'Uploading...' : 'Upload Photos'}</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={myListing.gallery.length >= limits.galleryImages || uploadingProfileMedia === 'gallery'}
                  className="hidden"
                  onChange={async (e) => {
                    const files = Array.from(e.target.files || []);
                    if (!files.length) return;
                    const remaining = Math.max(0, limits.galleryImages - myListing.gallery.length);
                    const batch = files.slice(0, remaining);
                    setUploadingProfileMedia('gallery');
                    try {
                      const uploaded: string[] = [];
                      for (const f of batch) {
                        const fd = new FormData();
                        fd.append('file', f);
                        fd.append('title', `${myListing.name} Gallery`);
                        const res = await apiPost<{ url?: string }>('/media/', fd);
                        if (res?.url) uploaded.push(res.url);
                      }
                      const nextGallery = [...myListing.gallery, ...uploaded];
                      setListings((prev) =>
                        prev.map((l) => (l.id === myListing.id ? { ...l, gallery: nextGallery } : l))
                      );
                      await apiPatch(`/directory/listings/${myListing.id}/`, { gallery: nextGallery });
                      addToast(`Added ${uploaded.length} gallery photo(s)`, 'Saved to database.', 'success');
                    } catch (err: any) {
                      addToast('Upload failed', err?.message || 'Error', 'error');
                    } finally {
                      setUploadingProfileMedia(null);
                    }
                  }}
                />
              </label>
            </div>
            {myListing.gallery.length === 0 ? (
              <div className="py-10 text-center text-xs text-[#5B6280] bg-[#FFFBF6] rounded-2xl border border-dashed border-[#EBE4DA]">
                No gallery photos yet. Upload photos to showcase your business on the public website.
              </div>
            ) : (
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {myListing.gallery.map((img, i) => (
                  <div key={i} className="relative group rounded-2xl overflow-hidden border border-[#EBE4DA]">
                    <SafeImage src={img} alt={`Gallery ${i + 1}`} className="w-full h-32 object-cover" />
                    <button
                      type="button"
                      aria-label="Remove photo"
                      onClick={async () => {
                        const nextGallery = myListing.gallery.filter((_, idx) => idx !== i);
                        setListings((prev) =>
                          prev.map((l) => (l.id === myListing.id ? { ...l, gallery: nextGallery } : l))
                        );
                        await apiPatch(`/directory/listings/${myListing.id}/`, { gallery: nextGallery }).catch(() => { });
                        addToast('Photo removed from gallery', undefined, 'info');
                      }}
                      className="absolute top-2 right-2 w-7 h-7 rounded-full bg-black/70 text-white flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="bp-card rounded-[24px] p-6 flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3.5">
              <span className="w-12 h-12 rounded-2xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                <FileText className="w-6 h-6" />
              </span>
              <div>
                <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Business Brochure PDF</h3>
                <p className="text-xs text-[#5B6280]">{myListing.brochureTitle || 'No brochure uploaded yet'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <label className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-[#EBE4DA] hover:border-[#E2682B] text-xs font-bold text-[#1E2A5E] cursor-pointer">
                <Upload className="w-3.5 h-3.5 text-[#E2682B]" />
                <span>{uploadingProfileMedia === 'brochure' ? 'Uploading...' : 'Upload / Replace PDF'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx,application/pdf"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingProfileMedia('brochure');
                    try {
                      const fd = new FormData();
                      fd.append('file', file);
                      fd.append('title', file.name);
                      await apiPost('/media/', fd);
                      setListings((prev) =>
                        prev.map((l) => (l.id === myListing.id ? { ...l, brochureTitle: file.name } : l))
                      );
                      await apiPatch(`/directory/listings/${myListing.id}/`, { brochureTitle: file.name });
                      addToast('Brochure PDF updated!', file.name, 'success');
                    } catch (err: any) {
                      addToast('Upload failed', err?.message || 'Error', 'error');
                    } finally {
                      setUploadingProfileMedia(null);
                    }
                  }}
                />
              </label>
              <Button
                variant="primary"
                size="sm"
                disabled={!canDownloadBrochure}
                onClick={() => {
                  const blob = new Blob(
                    [`${myListing.name}\n${myListing.tagline}\n${myListing.address}\nPhone: ${myListing.phone}\nEmail: ${myListing.email}`],
                    { type: 'text/plain;charset=utf-8' }
                  );
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement('a');
                  a.href = url;
                  a.download = myListing.brochureTitle || `${myListing.slug}-brochure.txt`;
                  a.click();
                  URL.revokeObjectURL(url);
                  addToast('Brochure downloaded', myListing.brochureTitle || myListing.name, 'success');
                }}
              >
                {canDownloadBrochure ? <Download className="w-4 h-4" /> : <Lock className="w-4 h-4" />}
                {canDownloadBrochure ? 'Download Brochure' : 'Locked on Current Plan'}
              </Button>
              <Button variant="secondary" size="sm" onClick={() => setTab('brochure')}>
                <BookOpen className="w-4 h-4 text-[#E2682B]" />
                <span>Open Brochure Studio</span>
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* ================= BROCHURE STUDIO (PAID PLANS) ================= */}
      {activeTab === 'brochure' && (
        <BrochureStudio
          vendorId={currentVendorId}
          listing={myListing}
          category={categories.find((c) => c.id === myListing?.categoryId)}
          services={myServices}
          products={myProducts}
          offers={myOffers}
          reviews={myReviews}
          events={myEvents}
          planTier={inFreeTrial ? 'platinum' : resolvePlanTier(activePlan?.slug || activePlan?.name, demoRole, hasActivePlan)}
          allowedTemplatesFromPlan={demoRole === 'admin' || inFreeTrial ? undefined : activePlan?.features?.brochureTemplates}
          brochureDownloadEnabled={demoRole === 'admin' || inFreeTrial || !activePlan || activePlan.features?.brochureDownload !== false}
          onUpgrade={() => setTab('plans')}
          onToast={(title, description, variant) => addToast(title, description, variant)}
        />
      )}

      {/* ================= ANALYTICS ================= */}
      {activeTab === 'analytics' && (
        <LockBlurOverlay
          locked={!canSeeAnalytics}
          title="Analytics Locked on Current Plan"
          description="Upgrade to a plan with Analytics Access to track storefront clicks, views, and lead conversions."
          ctaLabel="View Plans"
          onCta={() => setTab('plans')}
        >
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <ChartCard title="Daily Storefront Clicks" subtitle="WhatsApp, phone, and website clicks">
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={vendorSeries}>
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
                  <AreaChart data={vendorSeries}>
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
        </LockBlurOverlay>
      )}

      {/* ================= MY PLAN & BILLING ================= */}
      {(activeTab === 'plans' || activeTab === 'subscription') && (
        <div className="space-y-7">
          <div className="bp-card rounded-[24px] p-6 space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold text-[#E2682B]">Current Subscription &amp; Plan Quotas</p>
                <h2 className="text-xl font-display font-extrabold text-[#1E2A5E] mt-0.5">
                  {activePlan
                    ? `${activePlan.name} Plan Active`
                    : inFreeTrial
                      ? `Free Trial Active (${vendorTrial.daysRemaining} days left)`
                      : 'Free Starter Tier (No Active Plan)'}
                </h2>
                <p className="text-xs text-[#5B6280] mt-1">
                  {activePlan
                    ? `${myVendor?.planValidUntil ? `Valid till ${myVendor.planValidUntil} (${myVendor.daysLeft} days left)` : 'Active subscription'} · All quotas & features below are enforced live.`
                    : inFreeTrial
                      ? 'All Pro features, Brochure Studio templates, and leads are unlocked during your trial. Choose a plan below before your trial ends.'
                      : 'Your free trial has ended. Choose a plan below to expand your posting limits and unlock customer leads, resumes, and analytics.'}
                </p>
              </div>
              <Badge variant={activePlan ? 'success' : inFreeTrial ? 'gold' : 'warning'}>
                {activePlan ? 'Active Plan' : inFreeTrial ? 'Free Trial' : 'Free Tier'}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-[#EBE4DA]">
              {usageMeters.map((m) => (
                <div key={m.label} className="p-3 rounded-xl bg-[#FFFBF6] border border-[#EBE4DA]">
                  <div className="flex justify-between text-xs font-bold text-[#1E2A5E] tabular-nums">
                    <span>{m.label}</span>
                    <span>{m.used} / {m.limit}</span>
                  </div>
                  <div className="mt-2 h-1.5 rounded-full bg-[#EBE4DA] overflow-hidden">
                    <div
                      style={{ width: `${m.percent}%` }}
                      className={`h-full rounded-full ${m.isReached ? 'bg-[#C9423B]' : 'bg-[#E2682B]'}`}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap gap-2">
              <Badge variant={canSeeInquiries ? 'success' : 'neutral'}>Inquiry Details: {canSeeInquiries ? 'Unlocked' : 'Locked'}</Badge>
              <Badge variant={canSeeJobApps ? 'success' : 'neutral'}>Job Resumes: {canSeeJobApps ? 'Unlocked' : 'Locked'}</Badge>
              <Badge variant={canManageReviews ? 'success' : 'neutral'}>Review Replies: {canManageReviews ? 'Unlocked' : 'Locked'}</Badge>
              <Badge variant={canDownloadBrochure ? 'success' : 'neutral'}>Brochure: {canDownloadBrochure ? 'Unlocked' : 'Locked'}</Badge>
              <Badge variant={canSeeAnalytics ? 'success' : 'neutral'}>Analytics: {canSeeAnalytics ? 'Unlocked' : 'Locked'}</Badge>
            </div>
          </div>

          {/* Billing Cycle Selector */}
          <div className="flex flex-wrap items-center justify-between gap-3 bg-white rounded-2xl border border-[#EBE4DA] px-5 py-3.5">
            <div>
              <h3 className="text-sm font-display font-bold text-[#1E2A5E]">Choose Your Vendor Plan</h3>
              <p className="text-xs text-[#5B6280]">Select a billing cycle to compare prices dynamically</p>
            </div>
            <div className="flex items-center gap-1.5 flex-wrap bg-[#FFFBF6] p-1 rounded-xl border border-[#EBE4DA]">
              {(['Monthly', 'Quarterly', 'Half-Yearly', 'Yearly'] as const).map((cycle) => (
                <button
                  key={cycle}
                  type="button"
                  onClick={() => setCheckoutCycle(cycle)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${checkoutCycle === cycle
                    ? 'bg-[#E2682B] text-white shadow-xs'
                    : 'text-[#5B6280] hover:text-[#1E2A5E]'
                    }`}
                >
                  {cycle}
                </button>
              ))}
            </div>
          </div>

          {/* Plan Selection Cards (Vendor plans only) */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {plans.filter((p) => p.status === 'active' && p.targetAudience === 'Vendor user').map((plan) => {
              const isCurrent = activePlan?.id === plan.id;
              const selectedPrice = getCyclePrice(plan, checkoutCycle);
              const cycleSuffix =
                checkoutCycle === 'Monthly'
                  ? '/ month'
                  : checkoutCycle === 'Quarterly'
                    ? '/ quarter'
                    : checkoutCycle === 'Half-Yearly'
                      ? '/ 6 months'
                      : '/ year';
              return (
                <div
                  key={plan.id}
                  className={`rounded-[24px] p-6 bg-white flex flex-col justify-between ${plan.isPopular ? 'bp-gradient-border shadow-lg' : 'border border-[#EBE4DA]'
                    }`}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h3 className="text-lg font-display font-bold text-[#1E2A5E]">{plan.name}</h3>
                      {isCurrent ? <Badge variant="success">Current</Badge> : plan.isPopular ? <Badge variant="orange">Popular</Badge> : null}
                    </div>
                    <p className="text-xs text-[#5B6280] mt-1">{plan.description}</p>
                    <p className="mt-4 text-3xl font-display font-extrabold text-[#1E2A5E] tabular-nums">
                      {formatINR(selectedPrice)}
                      <span className="text-xs font-normal text-[#5B6280]"> {cycleSuffix}</span>
                    </p>
                    <p className="text-[11px] text-[#3E9B6B] font-semibold mt-1 tabular-nums">
                      Monthly {formatINR(plan.pricing.monthly)} · Yearly {formatINR(plan.pricing.yearly)}
                    </p>
                    <ul className="mt-4 space-y-1.5 text-xs text-[#1B2140]">
                      <li>• {plan.limits.products} products &amp; {plan.limits.services} services</li>
                      <li>• {plan.limits.jobs} jobs &amp; {plan.limits.events} events</li>
                      <li>• Inquiry details: <strong>{plan.features.inquiryDetails ? 'Unlocked' : 'Locked'}</strong></li>
                      <li>• Job resumes: <strong>{plan.features.jobApplicationDetails ? 'Unlocked' : 'Locked'}</strong></li>
                      <li>• Brochure Studio: <strong>{plan.features.brochureDownload ? `${plan.features.brochureTemplates?.length || 3} templates` : 'Locked'}</strong></li>
                      <li>• Analytics &amp; Reviews: <strong>{plan.features.analyticsAccess ? 'Yes' : 'No'}</strong></li>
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

      {/* ================= SETTINGS ================= */}
      {activeTab === 'settings' && (
        <div className="max-w-2xl bp-card rounded-[24px] p-6 space-y-4">
          <h2 className="text-base font-display font-bold text-[#1E2A5E]">Vendor Preferences</h2>
          <Toggle checked={true} onChange={() => addToast('Preference updated', undefined, 'info')} label="Instant WhatsApp lead alerts" description="Receive immediate WhatsApp alerts on new customer inquiries." />
          <Toggle checked={true} onChange={() => addToast('Preference updated', undefined, 'info')} label="Auto-reply greeting" description="Send an automatic thank-you note when customers submit inquiries." />
        </div>
      )}

      {/* QUICK ADD MODAL (ALL PUBLIC WEBSITE FIELDS + PHOTO UPLOADERS) */}
      <Modal
        open={Boolean(addModal)}
        onClose={() => {
          setAddModal(null);
          setEditingItemId(null);
        }}
        title={`${editingItemId ? 'Edit' : 'Add new'} ${addModal || ''}`}
        subtitle="Complete the details below. New or edited items are reviewed by Super Admin before going live."
        maxWidth="max-w-3xl"
      >
        <form onSubmit={handleSaveNewItem} className="space-y-4">
          <Input label="Title" required value={newTitle} onChange={(e) => setNewTitle(e.target.value)} placeholder={`Enter ${addModal} title`} />

          <div className="grid grid-cols-2 gap-3">
            {addModal === 'job' ? (
              <Select
                label="Job Type"
                value={newJobType}
                onChange={(e) => setNewJobType(e.target.value as typeof newJobType)}
                options={[
                  { label: 'Full-time', value: 'Full-time' },
                  { label: 'Part-time', value: 'Part-time' },
                  { label: 'Remote', value: 'Remote' },
                  { label: 'Contract', value: 'Contract' },
                  { label: 'Internship', value: 'Internship' },
                ]}
              />
            ) : (
              <Select
                label="Category"
                value={newCategory}
                onChange={(e) => setNewCategory(e.target.value)}
                options={[
                  ...categories.map((c) => ({ label: c.name, value: c.name })),
                  { label: 'Other', value: 'Other' },
                ]}
              />
            )}
            <Input
              label="City / Location"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="e.g. Ahmedabad"
            />
          </div>

          {addModal !== 'job' && newCategory === 'Other' && (
            <Input
              label="Custom Category"
              required
              value={newCustomCategory}
              onChange={(e) => setNewCustomCategory(e.target.value)}
              placeholder="Enter custom category name"
            />
          )}

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <Select
              label="Status"
              value={newItemStatus}
              onChange={(e) => setNewItemStatus(e.target.value as typeof newItemStatus)}
              options={[
                { label: 'Active (Counts in Quota)', value: 'active' },
                { label: 'Draft (No Quota)', value: 'draft' },
                { label: 'Deactive (No Quota)', value: 'deactive' },
                ...(addModal === 'job' || addModal === 'event'
                  ? [{ label: 'Schedule (Counts in Quota)', value: 'schedule' }]
                  : []),
              ]}
            />
            {(addModal === 'job' || addModal === 'event') && newItemStatus === 'schedule' && (
              <>
                <Input
                  label="Active Date & Time *"
                  type="datetime-local"
                  required
                  value={newScheduledStart}
                  onChange={(e) => setNewScheduledStart(e.target.value)}
                />
                <Input
                  label="Close Date & Time (Optional)"
                  type="datetime-local"
                  value={newScheduledEnd}
                  onChange={(e) => setNewScheduledEnd(e.target.value)}
                />
              </>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <Input
              label={addModal === 'job' ? 'Min Monthly Salary (₹)' : addModal === 'event' ? 'Ticket Price (₹, 0 = Free)' : 'Price (₹)'}
              type="number"
              value={newPrice}
              onChange={(e) => setNewPrice(e.target.value)}
            />
            {addModal === 'product' ? (
              <Input label="Original MRP (₹)" type="number" value={newOriginalPrice} onChange={(e) => setNewOriginalPrice(e.target.value)} />
            ) : addModal === 'job' ? (
              <Input label="Max Monthly Salary (₹)" type="number" value={newSalaryMax} onChange={(e) => setNewSalaryMax(e.target.value)} />
            ) : (
              <Input
                label={addModal === 'offer' ? 'Badge (e.g. 25% OFF)' : 'Duration / Time'}
                value={newExtra}
                onChange={(e) => setNewExtra(e.target.value)}
              />
            )}
          </div>

          {addModal === 'job' && (
            <div className="grid grid-cols-2 gap-3">
              <Input label="Experience Required" value={newExtra} onChange={(e) => setNewExtra(e.target.value)} placeholder="e.g. 1-3 yrs" />
              <Input label="Skills (comma-separated)" value={newSkills} onChange={(e) => setNewSkills(e.target.value)} placeholder="React, TypeScript" />
            </div>
          )}

          {addModal === 'event' && (
            <div className="grid grid-cols-2 gap-3">
              <Input label="Event Date" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              <Input label="Venue" value={newVenue} onChange={(e) => setNewVenue(e.target.value)} placeholder="Auditorium / Courtyard" />
            </div>
          )}

          {addModal === 'offer' && (
            <div className="grid grid-cols-3 gap-3">
              <Input label="Promo Code" value={newPromoCode} onChange={(e) => setNewPromoCode(e.target.value)} />
              <Input label="Valid Until" type="date" value={newDate} onChange={(e) => setNewDate(e.target.value)} />
              <Select
                label="Spotlight"
                value={newSpotlightType}
                onChange={(e) => setNewSpotlightType(e.target.value as typeof newSpotlightType)}
                options={[
                  { label: 'Weekend', value: 'weekend' },
                  { label: 'Spotlight', value: 'spotlight' },
                  { label: 'New Arrival', value: 'new-arrival' },
                ]}
              />
            </div>
          )}

          <Textarea label="Description" value={newDesc} onChange={(e) => setNewDesc(e.target.value)} placeholder="Short clear description..." />

          {(addModal === 'offer' || addModal === 'service' || addModal === 'event' || addModal === 'product') && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">
                  Main Cover Image
                </span>
                <div className="flex items-center gap-3">
                  {newOfferImage ? (
                    <img src={newOfferImage} alt="Main Preview" className="w-16 h-12 rounded-xl object-cover border" />
                  ) : (
                    <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                      <Upload className="w-5 h-5" />
                    </div>
                  )}
                  <span className="text-xs font-semibold text-[#5B6280]">
                    {uploadingModalMedia ? 'Uploading...' : newOfferImage ? 'Main image uploaded (click to replace)' : 'Click to upload main image'}
                  </span>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    setUploadingModalMedia(true);
                    try {
                      const fd = new FormData();
                      fd.append('file', file);
                      fd.append('title', newTitle || 'Main Image');
                      const res = await apiPost<{ url?: string }>('/media/', fd);
                      if (res?.url) setNewOfferImage(res.url);
                    } finally {
                      setUploadingModalMedia(false);
                    }
                  }}
                />
              </label>

              <div className="space-y-2">
                <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                  <span className="block text-xs font-semibold text-[#1E2A5E] mb-1">
                    Gallery Images (Select multiple)
                  </span>
                  <span className="text-xs text-[#5B6280]">
                    {uploadingModalMedia ? 'Uploading gallery...' : `Click to add one or more gallery photos (${newEventImages.length} added)`}
                  </span>
                  <input
                    type="file"
                    accept="image/*"
                    multiple
                    className="hidden"
                    onChange={async (e) => {
                      const files = Array.from(e.target.files || []);
                      if (!files.length) return;
                      setUploadingModalMedia(true);
                      try {
                        const uploaded: string[] = [];
                        for (const f of files) {
                          const fd = new FormData();
                          fd.append('file', f);
                          fd.append('title', newTitle || 'Gallery Photo');
                          const res = await apiPost<{ url?: string }>('/media/', fd);
                          if (res?.url) uploaded.push(res.url);
                        }
                        setNewEventImages((prev) => [...prev, ...uploaded]);
                      } finally {
                        setUploadingModalMedia(false);
                      }
                    }}
                  />
                </label>
                {newEventImages.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {newEventImages.map((img, i) => (
                      <div key={i} className="relative w-16 h-12 rounded-xl overflow-hidden border border-[#EBE4DA]">
                        <img src={img} alt={`Preview ${i + 1}`} className="w-full h-full object-cover" />
                        <button
                          type="button"
                          onClick={() => setNewEventImages((prev) => prev.filter((_, idx) => idx !== i))}
                          className="absolute top-0.5 right-0.5 w-4 h-4 rounded-full bg-black/70 text-white text-[10px] flex items-center justify-center cursor-pointer"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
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
