import React, { createContext, useContext, useMemo, useState, useCallback } from 'react';
import {
  INITIAL_AUDIT_LOGS,
  INITIAL_CATEGORIES,
  INITIAL_CITIES,
  INITIAL_CMS_PAGES,
  INITIAL_EVENTS,
  INITIAL_FAQS,
  INITIAL_HERO_SLIDES,
  INITIAL_INQUIRIES,
  INITIAL_JOB_APPLICATIONS,
  INITIAL_JOBS,
  INITIAL_LISTINGS,
  INITIAL_MARQUEE,
  INITIAL_NOTIFICATIONS,
  INITIAL_OFFERS,
  INITIAL_PAYMENTS,
  INITIAL_PLANS,
  INITIAL_PRODUCTS,
  INITIAL_REVIEWS,
  INITIAL_SAVED_ALERTS,
  INITIAL_SERVICES,
  INITIAL_USERS,
  INITIAL_VENDORS,
} from '../data/mockData';
import type {
  AppUser,
  AuditLogEntry,
  Category,
  CityInfo,
  CmsPageContent,
  DemoRole,
  EventItem,
  FaqItem,
  HeroSlide,
  InquiryItem,
  JobApplicationItem,
  JobItem,
  Listing,
  MarqueeEntry,
  NotificationItem,
  OfferItem,
  PaymentRecord,
  ProductItem,
  ReviewItem,
  SavedSearchAlert,
  ServiceItem,
  SubscriptionPlan,
  VendorAccount,
} from '../data/types';
import { getRoleCapabilities, type RoleCapabilities } from '../utils/bizpotRules';

export interface ToastMessage {
  id: string;
  title: string;
  description?: string;
  variant: 'success' | 'info' | 'warning' | 'error';
}

export interface UserProfileState {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  bio: string;
  emailAlerts: boolean;
  whatsappAlerts: boolean;
  weeklyDigest: boolean;
}

interface AppContextValue {
  // Demo Role & Capabilities
  demoRole: DemoRole;
  setDemoRole: (role: DemoRole) => void;
  capabilities: RoleCapabilities;
  currentVendorId: string;
  currentUserId: string;
  userProfile: UserProfileState;
  updateUserProfile: (patch: Partial<UserProfileState>) => void;

  // Location & Global Overlays
  selectedCity: string;
  setSelectedCity: (city: string) => void;
  searchOpen: boolean;
  setSearchOpen: (v: boolean) => void;
  cityModalOpen: boolean;
  setCityModalOpen: (v: boolean) => void;
  recentlyViewedOpen: boolean;
  setRecentlyViewedOpen: (v: boolean) => void;
  compareDrawerOpen: boolean;
  setCompareDrawerOpen: (v: boolean) => void;
  recentSearches: string[];
  addRecentSearch: (q: string) => void;
  cookieConsent: 'pending' | 'accepted' | 'essential';
  setCookieConsent: (v: 'accepted' | 'essential') => void;

  // Toasts & Confetti
  toasts: ToastMessage[];
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  showConfetti: boolean;
  triggerConfetti: () => void;

  // User Discovery State
  bookmarks: string[];
  toggleBookmark: (listingId: string) => void;
  recentlyViewed: string[];
  recordListingView: (listingId: string) => void;
  compareIds: string[];
  toggleCompare: (listingId: string) => void;
  clearCompare: () => void;
  interestedEventIds: string[];
  toggleInterestedEvent: (eventId: string) => void;
  helpfulReviewIds: string[];
  toggleHelpfulReview: (reviewId: string) => void;
  savedAlerts: SavedSearchAlert[];
  addSavedAlert: (alert: Omit<SavedSearchAlert, 'id' | 'createdDate'>) => void;
  toggleSavedAlert: (id: string) => void;
  deleteSavedAlert: (id: string) => void;

  // Collections
  categories: Category[];
  setCategories: React.Dispatch<React.SetStateAction<Category[]>>;
  cities: CityInfo[];
  setCities: React.Dispatch<React.SetStateAction<CityInfo[]>>;
  listings: Listing[];
  setListings: React.Dispatch<React.SetStateAction<Listing[]>>;
  services: ServiceItem[];
  setServices: React.Dispatch<React.SetStateAction<ServiceItem[]>>;
  products: ProductItem[];
  setProducts: React.Dispatch<React.SetStateAction<ProductItem[]>>;
  jobs: JobItem[];
  setJobs: React.Dispatch<React.SetStateAction<JobItem[]>>;
  events: EventItem[];
  setEvents: React.Dispatch<React.SetStateAction<EventItem[]>>;
  offers: OfferItem[];
  setOffers: React.Dispatch<React.SetStateAction<OfferItem[]>>;
  reviews: ReviewItem[];
  setReviews: React.Dispatch<React.SetStateAction<ReviewItem[]>>;
  inquiries: InquiryItem[];
  setInquiries: React.Dispatch<React.SetStateAction<InquiryItem[]>>;
  jobApplications: JobApplicationItem[];
  setJobApplications: React.Dispatch<React.SetStateAction<JobApplicationItem[]>>;
  plans: SubscriptionPlan[];
  setPlans: React.Dispatch<React.SetStateAction<SubscriptionPlan[]>>;
  users: AppUser[];
  setUsers: React.Dispatch<React.SetStateAction<AppUser[]>>;
  vendors: VendorAccount[];
  setVendors: React.Dispatch<React.SetStateAction<VendorAccount[]>>;
  payments: PaymentRecord[];
  setPayments: React.Dispatch<React.SetStateAction<PaymentRecord[]>>;
  auditLogs: AuditLogEntry[];
  addAuditLog: (action: string, entity: string, severity?: AuditLogEntry['severity']) => void;
  marqueeItems: MarqueeEntry[];
  setMarqueeItems: React.Dispatch<React.SetStateAction<MarqueeEntry[]>>;
  heroSlides: HeroSlide[];
  setHeroSlides: React.Dispatch<React.SetStateAction<HeroSlide[]>>;
  notifications: NotificationItem[];
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  cmsPages: Record<CmsPageContent['slug'], CmsPageContent>;
  updateCmsPage: (slug: CmsPageContent['slug'], content: CmsPageContent) => void;
  faqs: FaqItem[];
  setFaqs: React.Dispatch<React.SetStateAction<FaqItem[]>>;

  // End-to-End Business Actions
  submitInquiry: (payload: {
    listingId: string;
    subject: string;
    type: 'business' | 'service' | 'product';
    customerName: string;
    customerPhone: string;
    customerEmail?: string;
    message: string;
  }) => void;
  submitReview: (payload: {
    listingId: string;
    rating: number;
    title: string;
    text: string;
    photos?: string[];
  }) => void;
  updateReview: (reviewId: string, patch: Partial<Pick<ReviewItem, 'rating' | 'title' | 'text'>>) => void;
  deleteReview: (reviewId: string) => void;
  replyToReview: (reviewId: string, replyText: string) => void;
  submitJobApplication: (payload: {
    jobId: string;
    applicantName: string;
    applicantEmail: string;
    applicantPhone: string;
    resumeName: string;
    coverNote: string;
  }) => void;
  purchaseVendorPlan: (plan: SubscriptionPlan, cycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly', amount: number) => void;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [demoRole, setDemoRoleState] = useState<DemoRole>('guest');
  const [selectedCity, setSelectedCity] = useState<string>('Ahmedabad');
  const [searchOpen, setSearchOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [recentlyViewedOpen, setRecentlyViewedOpen] = useState(false);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([
    'Courtyard Dining',
    'Ayurvedic Spa',
    'React Jobs',
    'Handloom Stoles',
  ]);
  const [cookieConsent, setCookieConsent] = useState<'pending' | 'accepted' | 'essential'>('pending');

  const [toasts, setToasts] = useState<ToastMessage[]>([]);
  const [showConfetti, setShowConfetti] = useState(false);

  const [userProfile, setUserProfile] = useState<UserProfileState>({
    id: 'usr-1',
    firstName: 'Aarav',
    lastName: 'Kulkarni',
    email: 'aarav.k@gmail.com',
    phone: '+91 98254 31029',
    city: 'Ahmedabad',
    bio: 'Neighborhood explorer, specialty coffee fan, and product designer based in Ahmedabad.',
    emailAlerts: true,
    whatsappAlerts: true,
    weeklyDigest: false,
  });

  const [bookmarks, setBookmarks] = useState<string[]>(['lst-1', 'lst-2', 'lst-4']);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>(['lst-1', 'lst-2', 'lst-3', 'lst-6']);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [interestedEventIds, setInterestedEventIds] = useState<string[]>(['evt-1', 'evt-4']);
  const [helpfulReviewIds, setHelpfulReviewIds] = useState<string[]>([]);
  const [savedAlerts, setSavedAlerts] = useState<SavedSearchAlert[]>(INITIAL_SAVED_ALERTS);

  const [categories, setCategories] = useState<Category[]>(INITIAL_CATEGORIES);
  const [cities, setCities] = useState<CityInfo[]>(INITIAL_CITIES);
  const [listings, setListings] = useState<Listing[]>(INITIAL_LISTINGS);
  const [services, setServices] = useState<ServiceItem[]>(INITIAL_SERVICES);
  const [products, setProducts] = useState<ProductItem[]>(INITIAL_PRODUCTS);
  const [jobs, setJobs] = useState<JobItem[]>(INITIAL_JOBS);
  const [events, setEvents] = useState<EventItem[]>(INITIAL_EVENTS);
  const [offers, setOffers] = useState<OfferItem[]>(INITIAL_OFFERS);
  const [reviews, setReviews] = useState<ReviewItem[]>(INITIAL_REVIEWS);
  const [inquiries, setInquiries] = useState<InquiryItem[]>(INITIAL_INQUIRIES);
  const [jobApplications, setJobApplications] = useState<JobApplicationItem[]>(INITIAL_JOB_APPLICATIONS);
  const [plans, setPlans] = useState<SubscriptionPlan[]>(INITIAL_PLANS);
  const [users, setUsers] = useState<AppUser[]>(INITIAL_USERS);
  const [vendors, setVendors] = useState<VendorAccount[]>(INITIAL_VENDORS);
  const [payments, setPayments] = useState<PaymentRecord[]>(INITIAL_PAYMENTS);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>(INITIAL_AUDIT_LOGS);
  const [marqueeItems, setMarqueeItems] = useState<MarqueeEntry[]>(INITIAL_MARQUEE);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>(INITIAL_HERO_SLIDES);
  const [notifications, setNotifications] = useState<NotificationItem[]>(INITIAL_NOTIFICATIONS);
  const [cmsPages, setCmsPages] = useState<Record<CmsPageContent['slug'], CmsPageContent>>(INITIAL_CMS_PAGES);
  const [faqs, setFaqs] = useState<FaqItem[]>(INITIAL_FAQS);

  const currentVendorId = 'vendor-1';
  const currentUserId = 'usr-1';

  const capabilities = useMemo(() => getRoleCapabilities(demoRole), [demoRole]);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3800);
    },
    []
  );

  const dismissToast = useCallback((id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const triggerConfetti = useCallback(() => {
    setShowConfetti(true);
    setTimeout(() => setShowConfetti(false), 2600);
  }, []);

  const setDemoRole = useCallback(
    (role: DemoRole) => {
      setDemoRoleState(role);
      const labelMap: Record<DemoRole, string> = {
        guest: 'Guest (Logged out)',
        user: 'User (Aarav Kulkarni)',
        vendor_free: 'Vendor — No Active Plan',
        vendor_gold: 'Vendor — Gold Plan',
        vendor_platinum: 'Vendor — Platinum Plan',
        admin: 'Super Admin',
      };
      addToast(`Switched view to ${labelMap[role]}`, 'All gated permissions and UI states updated live.', 'info');
    },
    [addToast]
  );

  const updateUserProfile = useCallback((patch: Partial<UserProfileState>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
  }, []);

  const addRecentSearch = useCallback((q: string) => {
    const clean = q.trim();
    if (!clean) return;
    setRecentSearches((prev) => [clean, ...prev.filter((s) => s.toLowerCase() !== clean.toLowerCase())].slice(0, 6));
  }, []);

  const toggleBookmark = useCallback(
    (listingId: string) => {
      setBookmarks((prev) => {
        const exists = prev.includes(listingId);
        const next = exists ? prev.filter((id) => id !== listingId) : [listingId, ...prev];
        addToast(
          exists ? 'Removed from bookmarks' : 'Saved to bookmarks',
          capabilities.canSyncBookmarks
            ? 'Synced to your BizPot account.'
            : 'Saved locally — sign in to sync across devices.',
          exists ? 'info' : 'success'
        );
        return next;
      });
    },
    [addToast, capabilities.canSyncBookmarks]
  );

  const recordListingView = useCallback((listingId: string) => {
    setRecentlyViewed((prev) => [listingId, ...prev.filter((id) => id !== listingId)].slice(0, 12));
  }, []);

  const toggleCompare = useCallback(
    (listingId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(listingId)) {
          return prev.filter((id) => id !== listingId);
        }
        if (prev.length >= 3) {
          addToast('Compare limit reached', 'You can compare up to 3 listings side by side.', 'warning');
          return prev;
        }
        addToast('Added to compare', 'Open the Compare drawer to view side-by-side.', 'info');
        return [...prev, listingId];
      });
    },
    [addToast]
  );

  const clearCompare = useCallback(() => setCompareIds([]), []);

  const toggleInterestedEvent = useCallback(
    (eventId: string) => {
      setInterestedEventIds((prev) => {
        const exists = prev.includes(eventId);
        setEvents((evList) =>
          evList.map((e) =>
            e.id === eventId
              ? { ...e, interestedCount: Math.max(0, e.interestedCount + (exists ? -1 : 1)) }
              : e
          )
        );
        addToast(exists ? 'Removed interest' : 'Marked as Interested!', undefined, exists ? 'info' : 'success');
        return exists ? prev.filter((id) => id !== eventId) : [...prev, eventId];
      });
    },
    [addToast]
  );

  const toggleHelpfulReview = useCallback((reviewId: string) => {
    setHelpfulReviewIds((prev) => {
      const exists = prev.includes(reviewId);
      setReviews((rList) =>
        rList.map((r) =>
          r.id === reviewId ? { ...r, helpfulCount: Math.max(0, r.helpfulCount + (exists ? -1 : 1)) } : r
        )
      );
      return exists ? prev.filter((id) => id !== reviewId) : [...prev, reviewId];
    });
  }, []);

  const addSavedAlert = useCallback(
    (alert: Omit<SavedSearchAlert, 'id' | 'createdDate'>) => {
      const entry: SavedSearchAlert = {
        ...alert,
        id: `al-${Date.now()}`,
        createdDate: '2026-12-02',
      };
      setSavedAlerts((prev) => [entry, ...prev]);
      addToast('Search alert saved', `We'll notify you (${alert.frequency}) for "${alert.name}".`, 'success');
    },
    [addToast]
  );

  const toggleSavedAlert = useCallback((id: string) => {
    setSavedAlerts((prev) => prev.map((a) => (a.id === id ? { ...a, active: !a.active } : a)));
  }, []);

  const deleteSavedAlert = useCallback(
    (id: string) => {
      setSavedAlerts((prev) => prev.filter((a) => a.id !== id));
      addToast('Search alert removed', undefined, 'info');
    },
    [addToast]
  );

  const addAuditLog = useCallback(
    (action: string, entity: string, severity: AuditLogEntry['severity'] = 'info') => {
      const entry: AuditLogEntry = {
        id: `aud-${Date.now()}`,
        actor: demoRole === 'admin' ? 'Super Admin' : userProfile.firstName,
        actorRole: demoRole === 'admin' ? 'Super Admin' : 'User',
        action,
        entity,
        ip: '103.241.18.42',
        time: 'Just now',
        severity,
      };
      setAuditLogs((prev) => [entry, ...prev]);
    },
    [demoRole, userProfile.firstName]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  }, []);

  const updateCmsPage = useCallback(
    (slug: CmsPageContent['slug'], content: CmsPageContent) => {
      setCmsPages((prev) => ({ ...prev, [slug]: content }));
      addAuditLog(`Updated CMS page ${content.title}`, `CMS: ${slug}`);
      addToast('CMS page published', `${content.title} is now live on the website.`, 'success');
    },
    [addAuditLog, addToast]
  );

  const submitInquiry = useCallback(
    (payload: {
      listingId: string;
      subject: string;
      type: 'business' | 'service' | 'product';
      customerName: string;
      customerPhone: string;
      customerEmail?: string;
      message: string;
    }) => {
      const listing = listings.find((l) => l.id === payload.listingId);
      if (!listing) return;
      const vendor = vendors.find((v) => v.id === listing.vendorId);
      const newInq: InquiryItem = {
        id: `inq-${Date.now()}`,
        listingId: listing.id,
        listingName: listing.name,
        vendorId: listing.vendorId,
        vendorName: listing.name,
        vendorHasPlan: Boolean(vendor?.planId),
        userId: currentUserId,
        customerName: payload.customerName,
        customerPhone: payload.customerPhone,
        customerEmail: payload.customerEmail || userProfile.email,
        subject: payload.subject,
        type: payload.type,
        message: payload.message,
        date: '2026-12-02',
        bucket: 'upcoming',
        status: 'New',
      };
      setInquiries((prev) => [newInq, ...prev]);
      setNotifications((prev) => [
        {
          id: `nt-${Date.now()}`,
          title: 'New inquiry sent',
          message: `Your inquiry to ${listing.name} was delivered.`,
          time: 'Just now',
          read: false,
          type: 'inquiry',
          audience: 'all',
        },
        ...prev,
      ]);
      addToast('Inquiry sent successfully!', `${listing.name} will respond shortly.`, 'success');
    },
    [addToast, listings, userProfile.email, vendors]
  );

  const submitReview = useCallback(
    (payload: { listingId: string; rating: number; title: string; text: string; photos?: string[] }) => {
      const listing = listings.find((l) => l.id === payload.listingId);
      if (!listing) return;
      const fullName = `${userProfile.firstName} ${userProfile.lastName}`.trim();
      const initials = `${userProfile.firstName[0] || 'A'}${userProfile.lastName[0] || 'K'}`.toUpperCase();
      const newRev: ReviewItem = {
        id: `rev-${Date.now()}`,
        listingId: listing.id,
        vendorId: listing.vendorId,
        userId: currentUserId,
        userName: fullName,
        userAvatar: initials,
        rating: payload.rating,
        title: payload.title,
        text: payload.text,
        date: '2026-12-02',
        helpfulCount: 0,
        photos: payload.photos,
        status: 'approved',
      };
      setReviews((prev) => [newRev, ...prev]);
      setListings((prev) =>
        prev.map((l) =>
          l.id === listing.id
            ? {
                ...l,
                reviewCount: l.reviewCount + 1,
                rating: Number((((l.rating * l.reviewCount) + payload.rating) / (l.reviewCount + 1)).toFixed(1)),
              }
            : l
        )
      );
      addToast('Review published!', 'Thank you for helping your neighborhood.', 'success');
    },
    [addToast, listings, userProfile.firstName, userProfile.lastName]
  );

  const updateReview = useCallback(
    (reviewId: string, patch: Partial<Pick<ReviewItem, 'rating' | 'title' | 'text'>>) => {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, ...patch } : r)));
      addToast('Review updated', undefined, 'success');
    },
    [addToast]
  );

  const deleteReview = useCallback(
    (reviewId: string) => {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      addToast('Review deleted', undefined, 'info');
    },
    [addToast]
  );

  const replyToReview = useCallback(
    (reviewId: string, replyText: string) => {
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId
            ? { ...r, vendorReply: { text: replyText, date: '2026-12-02' } }
            : r
        )
      );
      addToast('Reply posted', 'Your response is now visible publicly.', 'success');
    },
    [addToast]
  );

  const submitJobApplication = useCallback(
    (payload: {
      jobId: string;
      applicantName: string;
      applicantEmail: string;
      applicantPhone: string;
      resumeName: string;
      coverNote: string;
    }) => {
      const job = jobs.find((j) => j.id === payload.jobId);
      if (!job) return;
      const vendor = vendors.find((v) => v.id === job.vendorId);
      const app: JobApplicationItem = {
        id: `app-${Date.now()}`,
        jobId: job.id,
        jobTitle: job.title,
        listingId: job.listingId,
        vendorId: job.vendorId,
        vendorName: job.companyName,
        vendorHasPlan: Boolean(vendor?.planId),
        userId: currentUserId,
        applicantName: payload.applicantName,
        applicantEmail: payload.applicantEmail,
        applicantPhone: payload.applicantPhone,
        resumeName: payload.resumeName,
        coverNote: payload.coverNote,
        appliedDate: '2026-12-02',
        bucket: 'upcoming',
        status: 'Submitted',
      };
      setJobApplications((prev) => [app, ...prev]);
      setJobs((prev) =>
        prev.map((j) => (j.id === job.id ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
      );
      addToast('Application submitted!', `Good luck with ${job.companyName}.`, 'success');
    },
    [addToast, jobs, vendors]
  );

  const purchaseVendorPlan = useCallback(
    (plan: SubscriptionPlan, cycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly', amount: number) => {
      const daysMap = { Monthly: 30, Quarterly: 90, 'Half-Yearly': 180, Yearly: 365 };
      const newRole: DemoRole = plan.slug === 'platinum' ? 'vendor_platinum' : 'vendor_gold';
      setDemoRoleState(newRole);
      setVendors((prev) =>
        prev.map((v) =>
          v.id === currentVendorId
            ? {
                ...v,
                planId: plan.id,
                planName: plan.name,
                planValidUntil: '2027-12-02',
                daysLeft: daysMap[cycle],
              }
            : v
        )
      );
      setPayments((prev) => [
        {
          id: `pay-${Date.now()}`,
          invoiceNo: `BP-2026-${1043 + prev.length}`,
          vendorId: currentVendorId,
          vendorName: 'Kesar Courtyard Kitchen',
          planName: plan.name,
          billingCycle: cycle,
          amount,
          date: '2026-12-02',
          method: 'UPI',
          status: 'Paid',
        },
        ...prev,
      ]);
      triggerConfetti();
      addToast(`${plan.name} plan activated!`, 'All customer leads, resumes, and brochure downloads are now unlocked.', 'success');
    },
    [addToast, triggerConfetti]
  );

  const value: AppContextValue = {
    demoRole,
    setDemoRole,
    capabilities,
    currentVendorId,
    currentUserId,
    userProfile,
    updateUserProfile,
    selectedCity,
    setSelectedCity,
    searchOpen,
    setSearchOpen,
    cityModalOpen,
    setCityModalOpen,
    recentlyViewedOpen,
    setRecentlyViewedOpen,
    compareDrawerOpen,
    setCompareDrawerOpen,
    recentSearches,
    addRecentSearch,
    cookieConsent,
    setCookieConsent,
    toasts,
    addToast,
    dismissToast,
    showConfetti,
    triggerConfetti,
    bookmarks,
    toggleBookmark,
    recentlyViewed,
    recordListingView,
    compareIds,
    toggleCompare,
    clearCompare,
    interestedEventIds,
    toggleInterestedEvent,
    helpfulReviewIds,
    toggleHelpfulReview,
    savedAlerts,
    addSavedAlert,
    toggleSavedAlert,
    deleteSavedAlert,
    categories,
    setCategories,
    cities,
    setCities,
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
    reviews,
    setReviews,
    inquiries,
    setInquiries,
    jobApplications,
    setJobApplications,
    plans,
    setPlans,
    users,
    setUsers,
    vendors,
    setVendors,
    payments,
    setPayments,
    auditLogs,
    addAuditLog,
    marqueeItems,
    setMarqueeItems,
    heroSlides,
    setHeroSlides,
    notifications,
    markNotificationRead,
    markAllNotificationsRead,
    cmsPages,
    updateCmsPage,
    faqs,
    setFaqs,
    submitInquiry,
    submitReview,
    updateReview,
    deleteReview,
    replyToReview,
    submitJobApplication,
    purchaseVendorPlan,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
