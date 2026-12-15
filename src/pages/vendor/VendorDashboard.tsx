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
  Bell,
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
  FileText,
  Image as ImageIcon,
  LayoutDashboard,
  Lock,
  MessageSquare,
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
import { checkPlanLimit, formatINR, formatVendorNotification } from '../../utils/bizpotRules';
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
    notifications,
    markNotificationRead,
    vendorAnalytics,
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

  const hasActivePlan =
    demoRole === 'admin' ||
    Boolean(activePlan) ||
    capabilities.vendorCanSeeLeadDetails;

  const canSeeInquiries = demoRole === 'admin' || Boolean(activePlan?.features?.inquiryDetails);
  const canSeeJobApps = demoRole === 'admin' || Boolean(activePlan?.features?.jobApplicationDetails);
  const canManageReviews = demoRole === 'admin' || Boolean(activePlan?.features?.reviewManagement);
  const canDownloadBrochure = demoRole === 'admin' || Boolean(activePlan?.features?.brochureDownload);
  const canSeeAnalytics = demoRole === 'admin' || Boolean(activePlan?.features?.analyticsAccess);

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
  const vendorNotifs = notifications.filter(
    (n) => n.audience === 'vendor' && (n.userId ? n.userId === currentVendorId : currentVendorId === 'vendor-1')
  );

  const isSuspended = myVendor?.status === 'Suspended' || myListing?.status === 'rejected';
  const isVerifiedVendor =
    demoRole === 'admin' ||
    Boolean(myVendor?.isVerified || myListing?.isVerified || userProfile.vendorIsVerified);

  // Limits based on active plan (free vendor has modest starter caps)
  const limits = activePlan?.limits || { products: 3, services: 3, events: 2, jobs: 2, galleryImages: 4 };
  const usageMeters = [
    { label: 'Products', ...checkPlanLimit(myProducts.length, limits.products) },
    { label: 'Services', ...checkPlanLimit(myServices.length, limits.services) },
    { label: 'Jobs', ...checkPlanLimit(myJobs.length, limits.jobs) },
    { label: 'Events', ...checkPlanLimit(myEvents.length, limits.events) },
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

  const [inqBucket, setInqBucket] = useState<'upcoming' | 'previous'>('upcoming');
  const [appBucket, setAppBucket] = useState<'upcoming' | 'previous'>('upcoming');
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
    { id: 'plans', label: 'My Plan & Billing', icon: Crown, badge: activePlan?.name || 'Free' },
    { id: 'notifications', label: 'Notifications', icon: Bell, badge: vendorNotifs.filter((n) => !n.read).length },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  const openEditModal = (kind: 'service' | 'product' | 'job' | 'event' | 'offer', item: any) => {
    setEditingItemId(item.id);
    setAddModal(kind);
    setNewTitle(item.title || '');
    setNewDesc(item.description || item.subtitle || '');
    setNewCategory(item.category || categories[0]?.name || 'Restaurants');
    setNewLocation(item.city || item.location || myListing?.city || 'Ahmedabad');
    if (kind === 'service') {
      setNewPrice(String(item.price ?? 0));
      setNewExtra(item.duration || '60 mins');
      setNewOfferImage(item.image || '');
    } else if (kind === 'product') {
      setNewPrice(String(item.price ?? 0));
      setNewOriginalPrice(String(item.originalPrice ?? item.price ?? 0));
      setNewEventImages(item.images || []);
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
      setNewEventImages(item.images?.length ? item.images : item.image ? [item.image] : []);
    } else if (kind === 'offer') {
      setNewExtra(item.badge || '20% OFF');
      setNewPromoCode(item.code || 'BIZPOT20');
      setNewDate(item.validUntil || '2026-12-31');
      setNewSpotlightType(item.spotlightType || 'weekend');
      setNewOfferImage(item.image || '');
    }
  };

  const handleSaveNewItem = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!addModal || !newTitle.trim() || !myListing) return;
    const numPrice = Number(newPrice) || 0;
    const origPrice = Math.max(numPrice, Number(newOriginalPrice) || numPrice);
    const discountPct = origPrice > numPrice ? Math.round(((origPrice - numPrice) / origPrice) * 100) : 0;

    try {
      if (addModal === 'service') {
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: newCategory || 'Services',
          description: newDesc.trim() || 'Tailored local service by our team.',
          price: numPrice,
          duration: newExtra || '60 mins',
          image: newOfferImage || MEDIA.dining,
          active: true,
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/services/${editingItemId}/`, payload);
          setServices((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/services/', payload);
          setServices((prev) => [created, ...prev]);
        }
      } else if (addModal === 'product') {
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          title: newTitle.trim(),
          category: newCategory || 'Store',
          description: newDesc.trim() || 'Crafted locally in small batches.',
          price: numPrice,
          originalPrice: origPrice,
          discountPercent: discountPct,
          inStock: true,
          images: newEventImages.length > 0 ? newEventImages : [MEDIA.boutique],
          rating: 5.0,
          city: newLocation || myListing.city,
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
          status: 'active',
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/jobs/${editingItemId}/`, payload);
          setJobs((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/jobs/', { ...payload, applicantsCount: 0 });
          setJobs((prev) => [created, ...prev]);
        }
      } else if (addModal === 'event') {
        const payload = {
          listingId: myListing.id,
          vendorId: currentVendorId,
          organizerName: myListing.name,
          title: newTitle.trim(),
          category: newCategory || 'Community',
          date: newDate || '2026-12-24',
          time: newExtra || '07:00 PM - 10:00 PM',
          venue: newVenue.trim() || `${myListing.name}, ${myListing.area || myListing.city}`,
          city: newLocation || myListing.city,
          price: numPrice,
          description: newDesc.trim() || 'Neighborhood gathering.',
          image: newEventImages[0] || MEDIA.localEvent,
          images: newEventImages.length > 0 ? newEventImages : [MEDIA.localEvent],
          status: 'upcoming',
        };
        if (editingItemId) {
          const updated = await apiPatch(`/directory/events/${editingItemId}/`, payload);
          setEvents((prev) => prev.map((x) => (x.id === editingItemId ? updated : x)));
        } else {
          const created = await apiPost('/directory/events/', { ...payload, interestedCount: 1 });
          setEvents((prev) => [created, ...prev]);
        }
      } else if (addModal === 'offer') {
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
          category: newCategory || 'Restaurants',
          image: newOfferImage || MEDIA.dining,
          spotlightType: newSpotlightType,
          active: true,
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
      addToast(
        editingItemId ? `Updated ${addModal}` : `Added new ${addModal}`,
        `${newTitle.trim()} saved to database.`,
        'success'
      );
    } catch (err: any) {
      addToast('Save failed', err?.message || 'Could not save item.', 'error');
    }
    setEditingItemId(null);
    setNewTitle('');
    setNewDesc('');
    setAddModal(null);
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
              className={`relative w-20 h-20 rounded-3xl flex items-center justify-center text-white shadow-lg ${
                isSuspended
                  ? 'bg-gradient-to-br from-[#C9423B] to-[#9E2A24]'
                  : 'bg-gradient-to-br from-[#F47721] to-[#E2682B]'
              }`}
            >
              {isSuspended ? <ShieldAlert className="w-10 h-10" /> : <Clock className="w-10 h-10" />}
            </div>
          </div>

          <div className="space-y-2">
            <span
              className={`inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full text-xs font-bold border ${
                isSuspended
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
                }).catch(() => {});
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
                      onClick={() => {
                        setEditingItemId(null);
                        setAddModal(cfg.kind);
                      }}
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
                        <div className="pt-3 border-t border-[#EBE4DA] flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => openEditModal('service', s)}
                            className="text-xs font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setServices((prev) => prev.filter((x) => x.id !== s.id));
                              apiDelete(`/directory/services/${s.id}/`).catch(() => {});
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
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal('product', p)}
                              className="text-[#1E2A5E] hover:text-[#E2682B] font-semibold cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setProducts((prev) => prev.filter((x) => x.id !== p.id));
                                apiDelete(`/directory/products/${p.id}/`).catch(() => {});
                                addToast('Product removed', undefined, 'info');
                              }}
                              className="text-[#C9423B] font-semibold cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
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
                          <div className="flex items-center gap-3">
                            <button
                              type="button"
                              onClick={() => openEditModal('job', j)}
                              className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setJobs((prev) => prev.filter((x) => x.id !== j.id));
                                apiDelete(`/directory/jobs/${j.id}/`).catch(() => {});
                                addToast('Job removed', undefined, 'info');
                              }}
                              className="font-semibold text-[#C9423B] cursor-pointer"
                            >
                              Delete
                            </button>
                          </div>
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
                        <div className="px-4 pb-4 flex justify-end gap-3">
                          <button
                            type="button"
                            onClick={() => openEditModal('event', ev)}
                            className="text-xs text-[#1E2A5E] hover:text-[#E2682B] font-semibold cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setEvents((prev) => prev.filter((x) => x.id !== ev.id));
                              apiDelete(`/directory/events/${ev.id}/`).catch(() => {});
                              addToast('Event removed', undefined, 'info');
                            }}
                            className="text-xs text-[#C9423B] font-semibold cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
                      </div>
                    ))}

                  {activeTab === 'offers' &&
                    myOffers.map((o) => (
                      <div key={o.id} className="bp-card rounded-[22px] overflow-hidden flex flex-col justify-between">
                        <div>
                          {o.image && <SafeImage src={o.image} alt={o.title} className="w-full h-32 object-cover" />}
                          <div className="p-5 space-y-2">
                            <Badge variant="orange">{o.badge}</Badge>
                            <h3 className="text-sm font-display font-bold text-[#1E2A5E]">{o.title}</h3>
                            <p className="text-xs text-[#5B6280]">{o.subtitle}</p>
                            <p className="text-xs font-mono-num font-bold text-[#1E2A5E]">Code: {o.code} · Till {o.validUntil}</p>
                          </div>
                        </div>
                        <div className="px-5 pb-4 pt-3 border-t border-[#EBE4DA] flex justify-end gap-3 text-xs">
                          <button
                            type="button"
                            onClick={() => openEditModal('offer', o)}
                            className="font-semibold text-[#1E2A5E] hover:text-[#E2682B] cursor-pointer"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setOffers((prev) => prev.filter((x) => x.id !== o.id));
                              apiDelete(`/directory/offers/${o.id}/`).catch(() => {});
                              addToast('Offer removed', undefined, 'info');
                            }}
                            className="font-semibold text-[#C9423B] cursor-pointer"
                          >
                            Delete
                          </button>
                        </div>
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
                {canSeeInquiries
                  ? 'Full lead contact details unlocked on your active plan.'
                  : `You have received ${myInquiries.length} inquiries. Upgrade to a plan with Inquiry Details to view customer names, phone numbers, and messages.`}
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
            locked={!canSeeInquiries}
            title={`You have ${myInquiries.length} customer ${myInquiries.length === 1 ? 'inquiry' : 'inquiries'} waiting!`}
            description="Purchase a plan to view full customer contact details, phone numbers, emails, and reply directly."
            ctaLabel="Purchase Plan to View Inquiries"
            onCta={() => setTab('plans')}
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
                {canSeeJobApps
                  ? 'Review resumes and update hiring stages for your open roles.'
                  : `You have ${myApps.length} job applications waiting. Upgrade to a plan with Job Application Details to download resumes.`}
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
            locked={!canSeeJobApps}
            title={`You have ${myApps.length} job ${myApps.length === 1 ? 'application' : 'applications'} waiting!`}
            description="Purchase a plan to view candidate details, download resumes, and update hiring stages."
            ctaLabel="Purchase Plan to View Applications"
            onCta={() => setTab('plans')}
          >
            <div className="space-y-3.5">
              {myApps
                .filter((a) => a.bucket === appBucket)
                .map((app) => {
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
                            await apiPatch(`/directory/job-applications/${app.id}/`, { status }).catch(() => {});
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
            locked={!canManageReviews}
            title={`You have ${myReviews.length} customer ${myReviews.length === 1 ? 'review' : 'reviews'}!`}
            description="Purchase a plan to manage customer reviews and post verified owner replies."
            ctaLabel="Purchase Plan to Manage Reviews"
            onCta={() => setTab('plans')}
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
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-xl border text-xs font-bold transition-colors ${
                  myListing.gallery.length >= limits.galleryImages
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
                        await apiPatch(`/directory/listings/${myListing.id}/`, { gallery: nextGallery }).catch(() => {});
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
          planTier={resolvePlanTier(activePlan?.slug || activePlan?.name, demoRole, hasActivePlan)}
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
                  {activePlan ? `${activePlan.name} Plan Active` : 'Free Starter Tier (No Active Plan)'}
                </h2>
                <p className="text-xs text-[#5B6280] mt-1">
                  {activePlan
                    ? `${myVendor?.planValidUntil ? `Valid till ${myVendor.planValidUntil} (${myVendor.daysLeft} days left)` : 'Active subscription'} · All quotas & features below are enforced live.`
                    : 'Choose a plan below to expand your posting limits and unlock customer leads, resumes, and analytics.'}
                </p>
              </div>
              <Badge variant={activePlan ? 'success' : 'warning'}>
                {activePlan ? 'Active Plan' : 'Free Tier'}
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
                      <li>• Inquiry details: <strong>{plan.features.inquiryDetails ? 'Unlocked' : 'Locked'}</strong></li>
                      <li>• Job resumes: <strong>{plan.features.jobApplicationDetails ? 'Unlocked' : 'Locked'}</strong></li>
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

      {/* ================= NOTIFICATIONS & SETTINGS ================= */}
      {activeTab === 'notifications' && (
        <div className="space-y-3 max-w-3xl">
          {vendorNotifs.length === 0 ? (
            <EmptyState title="No notifications yet" description="Company alerts, reviews, and plan updates will appear here." />
          ) : (
            vendorNotifs.map((n) => {
              const display = formatVendorNotification(n, hasActivePlan);
              return (
                <div key={n.id} onClick={() => markNotificationRead(n.id)} className="bp-card rounded-2xl p-4 cursor-pointer">
                  <div className="flex justify-between items-center gap-2">
                    <p className="text-sm font-display font-bold text-[#1E2A5E] inline-flex items-center gap-2">
                      {display.locked && <Lock className="w-4 h-4 text-[#E2682B]" />}
                      {display.title}
                    </p>
                    <span className="text-xs text-[#5B6280]">{n.time}</span>
                  </div>
                  <p className="text-xs text-[#5B6280] mt-1">{display.message}</p>
                  {display.locked && (
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setTab('subscription');
                      }}
                      className="mt-2 text-xs font-semibold text-[#E2682B] hover:underline cursor-pointer"
                    >
                      Upgrade Plan to Unlock →
                    </button>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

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
                options={categories.map((c) => ({ label: c.name, value: c.name }))}
              />
            )}
            <Input
              label="City / Location"
              value={newLocation}
              onChange={(e) => setNewLocation(e.target.value)}
              placeholder="e.g. Ahmedabad"
            />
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

          {(addModal === 'offer' || addModal === 'service') && (
            <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
              <span className="block text-xs font-semibold text-[#1E2A5E] mb-1.5">
                {addModal === 'offer' ? 'Offer Photo' : 'Service Photo'}
              </span>
              <div className="flex items-center gap-3">
                {newOfferImage ? (
                  <img src={newOfferImage} alt="Preview" className="w-16 h-12 rounded-xl object-cover" />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#FFF3E6] text-[#E2682B] flex items-center justify-center">
                    <Upload className="w-5 h-5" />
                  </div>
                )}
                <span className="text-xs font-semibold text-[#5B6280]">
                  {uploadingModalMedia ? 'Uploading...' : newOfferImage ? 'Photo uploaded' : 'Click to upload photo'}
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
                    fd.append('title', newTitle || 'Photo');
                    const res = await apiPost<{ url?: string }>('/media/', fd);
                    if (res?.url) setNewOfferImage(res.url);
                  } finally {
                    setUploadingModalMedia(false);
                  }
                }}
              />
            </label>
          )}
          {(addModal === 'event' || addModal === 'product') && (
            <div className="space-y-2">
              <label className="block rounded-2xl border border-dashed border-[#D8CBB8] hover:border-[#E2682B] p-3.5 cursor-pointer bg-[#FFFBF6]">
                <span className="block text-xs font-semibold text-[#1E2A5E] mb-1">
                  {addModal === 'event' ? 'Event Photos (Select multiple)' : 'Product Photos (Select multiple)'}
                </span>
                <span className="text-xs text-[#5B6280]">
                  {uploadingModalMedia ? 'Uploading photos...' : `Click to add one or more photos (${newEventImages.length} added)`}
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
                        fd.append('title', newTitle || 'Photo');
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
