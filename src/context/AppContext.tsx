import React, { createContext, useContext, useMemo, useState, useCallback, useEffect, useRef } from 'react';
import { apiDelete, apiGet, apiPatch, apiPost, getAccessToken, setTokens } from '../api/client';
import type {
  AnalyticsSeriesPoint,
  AppUser,
  AuditLogEntry,
  Category,
  CityInfo,
  CmsPageContent,
  ContactSubmissionItem,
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
  SiteSettings,
  SubscriptionPlan,
  TestimonialItem,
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
  avatarUrl?: string;
  vendorId?: string;
  vendorIsVerified?: boolean;
  vendorStatus?: string;
}

const DEFAULT_SITE_SETTINGS: SiteSettings = {
  site_name: 'BizPot',
  tagline: 'One Platform, Endless Possibilities',
  logo_url: '',
  favicon_url: '',
  support_email: 'support@bizpot.in',
  support_phone: '+91 79 4000 8800',
  office_address: 'Navrangpura, Ahmedabad, Gujarat 380009',
  footer_description: '',
  copyright_text: '© 2026 BizPot Technologies. Made with care in India.',
  seo_title: 'BizPot — One Platform, Endless Possibilities',
  seo_description: '',
  seo_keywords: '',
  theme_primary_color: '#E2682B',
  theme_secondary_color: '#1E2A5E',
  theme_accent_color: '#F2B33D',
  navbar_items: [],
  footer_links: {},
  social_links: {},
  maintenance_mode: false,
  allow_registration: true,
  auto_approve_listings: false,
  extra_config: {},
};

const EMPTY_CMS_PAGES: Record<CmsPageContent['slug'], CmsPageContent> = {
  about: { slug: 'about', title: 'About BizPot', subtitle: '', updatedAt: '', sections: [] },
  terms: { slug: 'terms', title: 'Terms & Conditions', subtitle: '', updatedAt: '', sections: [] },
  privacy: { slug: 'privacy', title: 'Privacy Policy', subtitle: '', updatedAt: '', sections: [] },
  'cookie-policy': { slug: 'cookie-policy', title: 'Cookie Policy', subtitle: '', updatedAt: '', sections: [] },
};

interface AppContextValue {
  isBootstrapping: boolean;
  refreshBootstrap: () => Promise<void>;

  demoRole: DemoRole;
  setDemoRole: (role: DemoRole) => void;
  authLogin: (identifier: string, password: string, rememberMe?: boolean) => Promise<{ ok: boolean; role?: DemoRole; message?: string }>;
  authRegister: (payload: any) => Promise<{ ok: boolean; role?: DemoRole; message?: string; devOtp?: string }>;
  authLogout: () => Promise<void>;
  capabilities: RoleCapabilities;
  currentVendorId: string;
  currentUserId: string;
  userProfile: UserProfileState;
  updateUserProfile: (patch: Partial<UserProfileState>) => void;

  selectedCity: string;
  setSelectedCity: (city: string) => void;
  locationSelected: boolean;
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

  toasts: ToastMessage[];
  addToast: (title: string, description?: string, variant?: ToastMessage['variant']) => void;
  dismissToast: (id: string) => void;
  showConfetti: boolean;
  triggerConfetti: () => void;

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
  setNotifications: React.Dispatch<React.SetStateAction<NotificationItem[]>>;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  cmsPages: Record<CmsPageContent['slug'], CmsPageContent>;
  updateCmsPage: (slug: CmsPageContent['slug'], content: CmsPageContent) => void;
  faqs: FaqItem[];
  setFaqs: React.Dispatch<React.SetStateAction<FaqItem[]>>;
  testimonials: TestimonialItem[];
  setTestimonials: React.Dispatch<React.SetStateAction<TestimonialItem[]>>;
  siteSettings: SiteSettings;
  updateSiteSettings: (patch: Partial<SiteSettings>) => Promise<void>;
  contactSubmissions: ContactSubmissionItem[];
  setContactSubmissions: React.Dispatch<React.SetStateAction<ContactSubmissionItem[]>>;
  toggleListingVerify: (listingId: string) => Promise<void>;
  toggleListingSuspend: (listingId: string) => Promise<void>;
  toggleUserStatus: (userId: string) => Promise<void>;
  adminAnalytics: AnalyticsSeriesPoint[];
  vendorAnalytics: AnalyticsSeriesPoint[];
  trackItemClick: (kind: 'services' | 'products' | 'jobs' | 'events' | 'offers', id?: string) => void;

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
  purchaseUserPlan: (plan: SubscriptionPlan, cycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly', amount: number, method?: string) => Promise<void>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [demoRole, setDemoRoleState] = useState<DemoRole>(() => {
    try {
      return (localStorage.getItem('bizpot_demo_role') as DemoRole) || 'guest';
    } catch {
      return 'guest';
    }
  });
  const [selectedCity, setSelectedCityState] = useState<string>(() => {
    try {
      return localStorage.getItem('bizpot_selected_city') || 'All Cities';
    } catch {
      return 'All Cities';
    }
  });

  const [locationSelected, setLocationSelected] = useState<boolean>(() => {
    try {
      return sessionStorage.getItem('bizpot_location_confirmed') === '1';
    } catch {
      return false;
    }
  });

  const setSelectedCity = useCallback((city: string) => {
    const clean = city?.trim() || 'All Cities';
    setSelectedCityState(clean);
    setLocationSelected(true);
    try {
      localStorage.setItem('bizpot_selected_city', clean);
      sessionStorage.setItem('bizpot_location_confirmed', '1');
    } catch {}
  }, []);
  const [searchOpen, setSearchOpen] = useState(false);
  const [cityModalOpen, setCityModalOpen] = useState(false);
  const [recentlyViewedOpen, setRecentlyViewedOpen] = useState(false);
  const [compareDrawerOpen, setCompareDrawerOpen] = useState(false);
  const [recentSearches, setRecentSearches] = useState<string[]>([]);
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
    bio: '',
    emailAlerts: true,
    whatsappAlerts: true,
    weeklyDigest: false,
  });

  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [recentlyViewed, setRecentlyViewed] = useState<string[]>([]);
  const [compareIds, setCompareIds] = useState<string[]>([]);
  const [interestedEventIds, setInterestedEventIds] = useState<string[]>([]);
  const [helpfulReviewIds, setHelpfulReviewIds] = useState<string[]>([]);
  const [savedAlerts, setSavedAlerts] = useState<SavedSearchAlert[]>([]);

  const [categories, setCategories] = useState<Category[]>([]);
  const [cities, setCities] = useState<CityInfo[]>([]);
  const [listings, setListings] = useState<Listing[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [products, setProducts] = useState<ProductItem[]>([]);
  const [jobs, setJobs] = useState<JobItem[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [offers, setOffers] = useState<OfferItem[]>([]);
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [inquiries, setInquiries] = useState<InquiryItem[]>([]);
  const [jobApplications, setJobApplications] = useState<JobApplicationItem[]>([]);
  const [plans, setPlans] = useState<SubscriptionPlan[]>([]);
  const [users, setUsers] = useState<AppUser[]>([]);
  const [vendors, setVendors] = useState<VendorAccount[]>([]);
  const [payments, setPayments] = useState<PaymentRecord[]>([]);
  const [auditLogs, setAuditLogs] = useState<AuditLogEntry[]>([]);
  const [marqueeItems, setMarqueeItems] = useState<MarqueeEntry[]>([]);
  const [heroSlides, setHeroSlides] = useState<HeroSlide[]>([]);
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [cmsPages, setCmsPages] = useState<Record<CmsPageContent['slug'], CmsPageContent>>(EMPTY_CMS_PAGES);
  const [faqs, setFaqs] = useState<FaqItem[]>([]);
  const [testimonials, setTestimonials] = useState<TestimonialItem[]>([]);
  const [siteSettings, setSiteSettings] = useState<SiteSettings>(DEFAULT_SITE_SETTINGS);
  const [contactSubmissions, setContactSubmissions] = useState<ContactSubmissionItem[]>([]);
  const [adminAnalytics, setAdminAnalytics] = useState<AnalyticsSeriesPoint[]>([]);
  const [vendorAnalytics, setVendorAnalytics] = useState<AnalyticsSeriesPoint[]>([]);

  const currentVendorId = userProfile.vendorId || (demoRole.startsWith('vendor') ? 'vendor-1' : '');
  const currentUserId = userProfile.id || 'usr-1';
  const capabilities = useMemo(() => getRoleCapabilities(demoRole), [demoRole]);

  const addToast = useCallback(
    (title: string, description?: string, variant: ToastMessage['variant'] = 'success') => {
      const id = `toast-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
      setToasts((prev) => [...prev.slice(-3), { id, title, description, variant }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, variant === 'success' ? 8000 : 4500);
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

  const applyBootstrapData = useCallback((d: any) => {
    if (!d || typeof d !== 'object') return;
    if (d.categories) setCategories(d.categories);
    if (d.cities) setCities(d.cities);
    if (d.listings) setListings(d.listings);
    if (d.services) setServices(d.services);
    if (d.products) setProducts(d.products);
    if (d.jobs) setJobs(d.jobs);
    if (d.events) setEvents(d.events);
    if (d.offers) setOffers(d.offers);
    if (d.reviews) setReviews(d.reviews);
    if (d.inquiries) setInquiries(d.inquiries);
    if (d.jobApplications) setJobApplications(d.jobApplications);
    if (d.plans) setPlans(d.plans);
    if (d.users) {
      setUsers(
        d.users.map((u: any) => ({
          ...u,
          role: u.ui_role === 'Vendor' || String(u.role || '').startsWith('vendor') ? 'Vendor' : 'User',
          avatarInitials: u.avatarInitials || u.avatar_initials || (u.name || 'BP').slice(0, 2).toUpperCase(),
          planName: u.planName || u.plan_name || '',
          joinedDate: u.joinedDate || u.joined_date || '',
        }))
      );
    }
    if (d.vendors) setVendors(d.vendors);
    if (d.payments) setPayments(d.payments);
    if (d.auditLogs) setAuditLogs(d.auditLogs);
    if (d.marqueeItems) setMarqueeItems(d.marqueeItems);
    if (d.heroSlides) setHeroSlides(d.heroSlides);
    if (d.notifications) setNotifications(d.notifications);
    if (d.cmsPages) setCmsPages((prev) => ({ ...prev, ...d.cmsPages }));
    if (d.faqs) setFaqs(d.faqs);
    if (d.testimonials) setTestimonials(d.testimonials);
    if (d.savedAlerts) setSavedAlerts(d.savedAlerts);
    if (d.bookmarks) setBookmarks(d.bookmarks);
    if (d.recentlyViewed) setRecentlyViewed(d.recentlyViewed);
    if (d.siteSettings) setSiteSettings(d.siteSettings);
    if (d.contactSubmissions) setContactSubmissions(d.contactSubmissions);
    if (d.adminAnalytics) setAdminAnalytics(d.adminAnalytics);
    if (d.vendorAnalytics) setVendorAnalytics(d.vendorAnalytics);
  }, []);

  const refreshBootstrap = useCallback(async () => {
    try {
      const res = await apiGet<{ success: boolean; data: any }>(`/directory/bootstrap/?userId=${encodeURIComponent(currentUserId)}`);
      const d = res?.data || {};
      applyBootstrapData(d);
      try {
        sessionStorage.setItem('bizpot_bootstrap_v1', JSON.stringify(d));
      } catch {
        // ignore storage quota errors
      }
    } catch (err) {
      console.error('Bootstrap failed:', err);
    } finally {
      setIsBootstrapping(false);
    }
  }, [applyBootstrapData, currentUserId]);

  const authCheckedRef = useRef(false);

  useEffect(() => {
    try {
      const cached = sessionStorage.getItem('bizpot_bootstrap_v1');
      if (cached) {
        applyBootstrapData(JSON.parse(cached));
        setIsBootstrapping(false);
      }
    } catch {
      // ignore corrupted cache
    }
    refreshBootstrap();
    if (!authCheckedRef.current) {
      authCheckedRef.current = true;
      if (getAccessToken()) {
        apiGet<{ success: boolean; user: any }>('/accounts/auth/me/')
          .then((res) => {
            if (res?.user) applyUserSession(res.user, null);
          })
          .catch(() => {});
      }
    }
  }, [applyBootstrapData, refreshBootstrap]);

  const applyUserSession = useCallback((user: any, tokens: any, roleFallback?: DemoRole) => {
    if (tokens?.access) {
      setTokens(tokens.access, tokens.refresh || null);
    }
    if (user) {
      const r = (user.role || roleFallback || 'user') as DemoRole;
      setDemoRoleState(r);
      try {
        localStorage.setItem('bizpot_demo_role', r);
      } catch {}
      setUserProfile({
        id: user.external_id || user.id || 'usr-1',
        firstName: user.first_name || (user.name || '').split(' ')[0] || 'User',
        lastName: user.last_name || (user.name || '').split(' ').slice(1).join(' ') || '',
        email: user.email || '',
        phone: user.phone || '',
        city: user.city || 'Ahmedabad',
        bio: user.bio || '',
        emailAlerts: user.email_alerts ?? true,
        whatsappAlerts: user.whatsapp_alerts ?? true,
        weeklyDigest: user.weekly_digest ?? false,
        avatarUrl: user.avatar_url || '',
        vendorId: user.vendorId || '',
        vendorIsVerified: user.vendorIsVerified,
        vendorStatus: user.vendorStatus || user.status,
      });
    }
  }, []);

  const setDemoRole = useCallback(
    (role: DemoRole) => {
      setDemoRoleState(role);
      try {
        localStorage.setItem('bizpot_demo_role', role);
        sessionStorage.removeItem('bizpot_bootstrap_v1');
      } catch {}
      const labelMap: Record<DemoRole, string> = {
        guest: 'Guest (Logged out)',
        user: 'User (Aarav Kulkarni)',
        vendor_free: 'Vendor — No Active Plan',
        vendor_gold: 'Vendor — Gold Plan',
        vendor_platinum: 'Vendor — Platinum Plan',
        admin: 'Super Admin',
      };
      if (role === 'guest') {
        setTokens(null, null);
        setUserProfile({
          id: 'usr-1',
          firstName: 'Guest',
          lastName: 'User',
          email: '',
          phone: '',
          city: 'Ahmedabad',
          bio: '',
          emailAlerts: false,
          whatsappAlerts: false,
          weeklyDigest: false,
        });
        addToast(`Switched view to ${labelMap[role]}`, 'All gated permissions and UI states updated live.', 'info');
      } else {
        apiPost('/accounts/auth/demo-switch/', { role })
          .then((res) => {
            if (res?.tokens) applyUserSession(res.user, res.tokens, role);
            addToast(`Switched view to ${labelMap[role]}`, 'All gated permissions and UI states updated live.', 'info');
          })
          .catch((err: any) => {
            addToast('Could not switch demo account', err?.message || 'Ensure backend server is running on port 8000.', 'warning');
          });
      }
    },
    [addToast, applyUserSession]
  );

  const authLogin = useCallback(
    async (identifier: string, password: string, rememberMe = true) => {
      try {
        const res = await apiPost('/accounts/auth/login/', {
          identifier,
          password,
          remember_me: rememberMe,
          device_name: navigator.userAgent.slice(0, 80),
        });
        applyUserSession(res.user, res.tokens);
        addToast('Welcome back!', `Signed in as ${res.user?.name || identifier}`, 'success');
        return { ok: true, role: res.user?.role as DemoRole };
      } catch (err: any) {
        return { ok: false, message: err?.message || 'Sign in failed' };
      }
    },
    [addToast, applyUserSession]
  );

  const authRegister = useCallback(
    async (payload: any) => {
      try {
        const res = await apiPost('/accounts/auth/register/', payload);
        applyUserSession(res.user, res.tokens);
        addToast('Account created!', 'Welcome to BizPot.', 'success');
        refreshBootstrap();
        return { ok: true, role: res.user?.role as DemoRole, devOtp: res.dev_otp };
      } catch (err: any) {
        return { ok: false, message: err?.message || 'Registration failed' };
      }
    },
    [addToast, applyUserSession, refreshBootstrap]
  );

  const authLogout = useCallback(async () => {
    try {
      await apiPost('/accounts/auth/logout/', {});
    } catch {}
    setTokens(null, null);
    setDemoRoleState('guest');
    try {
      localStorage.setItem('bizpot_demo_role', 'guest');
    } catch {}
    addToast('Signed out', undefined, 'info');
  }, [addToast]);

  const updateUserProfile = useCallback((patch: Partial<UserProfileState>) => {
    setUserProfile((prev) => ({ ...prev, ...patch }));
    apiPatch('/accounts/auth/me/', {
      first_name: patch.firstName,
      last_name: patch.lastName,
      phone: patch.phone,
      city: patch.city,
      bio: patch.bio,
      email_alerts: patch.emailAlerts,
      whatsapp_alerts: patch.whatsappAlerts,
      weekly_digest: patch.weeklyDigest,
    }).catch(() => {});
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
            ? 'Synced to your BizPot database account.'
            : 'Saved — sign in to sync across devices.',
          exists ? 'info' : 'success'
        );
        return next;
      });
      apiPost('/directory/bookmarks/toggle/', { userId: currentUserId, listingId }).catch(() => {});
    },
    [addToast, capabilities.canSyncBookmarks, currentUserId]
  );

  const recordListingView = useCallback(
    (listingId: string) => {
      setRecentlyViewed((prev) => [listingId, ...prev.filter((id) => id !== listingId)].slice(0, 12));
      apiPost('/directory/recently-viewed/record/', { userId: currentUserId, listingId }).catch(() => {});
    },
    [currentUserId]
  );

  const toggleCompare = useCallback(
    (listingId: string) => {
      setCompareIds((prev) => {
        if (prev.includes(listingId)) return prev.filter((id) => id !== listingId);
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
        apiPost(`/directory/events/${eventId}/toggle_interested/`, { interested: !exists }).catch(() => {});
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
      apiPost(`/directory/reviews/${reviewId}/helpful/`, { helpful: !exists }).catch(() => {});
      return exists ? prev.filter((id) => id !== reviewId) : [...prev, reviewId];
    });
  }, []);

  const addSavedAlert = useCallback(
    (alert: Omit<SavedSearchAlert, 'id' | 'createdDate'>) => {
      const createdDate = new Date().toISOString().slice(0, 10);
      apiPost('/directory/saved-alerts/', { ...alert, createdDate })
        .then((res) => {
          const item = res?.id ? res : { ...alert, id: `al-${Date.now()}`, createdDate };
          setSavedAlerts((prev) => [item, ...prev]);
        })
        .catch(() => {
          setSavedAlerts((prev) => [{ ...alert, id: `al-${Date.now()}`, createdDate }, ...prev]);
        });
      addToast('Search alert saved', `We'll notify you (${alert.frequency}) for "${alert.name}".`, 'success');
    },
    [addToast]
  );

  const toggleSavedAlert = useCallback((id: string) => {
    setSavedAlerts((prev) =>
      prev.map((a) => {
        if (a.id !== id) return a;
        const nextActive = !a.active;
        apiPatch(`/directory/saved-alerts/${id}/`, { active: nextActive }).catch(() => {});
        return { ...a, active: nextActive };
      })
    );
  }, []);

  const deleteSavedAlert = useCallback(
    (id: string) => {
      setSavedAlerts((prev) => prev.filter((a) => a.id !== id));
      apiDelete(`/directory/saved-alerts/${id}/`).catch(() => {});
      addToast('Search alert removed', undefined, 'info');
    },
    [addToast]
  );

  const addAuditLog = useCallback(
    (action: string, entity: string, severity: AuditLogEntry['severity'] = 'info') => {
      const actor = demoRole === 'admin' ? 'Super Admin' : userProfile.firstName;
      const actorRole = demoRole === 'admin' ? 'Super Admin' : 'User';
      apiPost('/audit-logs/', { actor, actor_role: actorRole, action, entity, severity })
        .then((res) => {
          if (res?.id) setAuditLogs((prev) => [res, ...prev]);
        })
        .catch(() => {});
    },
    [demoRole, userProfile.firstName]
  );

  const markNotificationRead = useCallback((id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    apiPatch(`/directory/notifications/${id}/`, { read: true }).catch(() => {});
  }, []);

  const markAllNotificationsRead = useCallback(() => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    apiPost('/directory/notifications/mark_all_read/', {}).catch(() => {});
  }, []);

  const updateCmsPage = useCallback(
    (slug: CmsPageContent['slug'], content: CmsPageContent) => {
      setCmsPages((prev) => ({ ...prev, [slug]: content }));
      apiPatch(`/cms/pages/${slug}/`, content).catch(() => {});
      addAuditLog(`Updated CMS page ${content.title}`, `CMS: ${slug}`);
      addToast('CMS page published', `${content.title} is now live on the website.`, 'success');
    },
    [addAuditLog, addToast]
  );

  const updateSiteSettings = useCallback(
    async (patch: Partial<SiteSettings>) => {
      const res = await apiPatch<{ success: boolean; data: SiteSettings }>('/cms/settings/', patch);
      if (res?.data) setSiteSettings(res.data);
      addToast('Settings saved', 'Platform configuration updated in database.', 'success');
    },
    [addToast]
  );

  const toggleListingVerify = useCallback(
    async (listingId: string) => {
      try {
        const res = await apiPost<{ success: boolean; data: Listing; vendorIsVerified?: boolean }>(`/directory/listings/${listingId}/toggle_verify/`, {});
        if (res?.data) {
          setListings((prev) => prev.map((l) => (l.id === listingId ? res.data : l)));
          await refreshBootstrap();
          addToast(
            res.data.isVerified ? 'Listing Verified!' : 'Verification Paused',
            res.data.isVerified
              ? `${res.data.name} is now verified and their Vendor Dashboard is unlocked.`
              : `${res.data.name} verification has been paused.`,
            res.data.isVerified ? 'success' : 'warning'
          );
        }
      } catch (err: any) {
        addToast('Verification failed', err?.message || 'Could not update listing.', 'error');
      }
    },
    [addToast, refreshBootstrap]
  );

  const toggleListingSuspend = useCallback(
    async (listingId: string) => {
      try {
        const res = await apiPost<{ success: boolean; data: Listing }>(`/directory/listings/${listingId}/toggle_suspend/`, {});
        if (res?.data) {
          setListings((prev) => prev.map((l) => (l.id === listingId ? res.data : l)));
          await refreshBootstrap();
          const suspended = res.data.status === 'rejected';
          addToast(
            suspended ? 'Listing Suspended' : 'Listing Reactivated',
            `${res.data.name} is now ${suspended ? 'suspended' : res.data.status}.`,
            suspended ? 'warning' : 'success'
          );
        }
      } catch (err: any) {
        addToast('Action failed', err?.message || 'Could not suspend listing.', 'error');
      }
    },
    [addToast, refreshBootstrap]
  );

  const toggleUserStatus = useCallback(
    async (userId: string) => {
      try {
        const res = await apiPost<{ success: boolean; data: any }>(`/accounts/users/${userId}/toggle_status/`, {});
        if (res?.data) {
          setUsers((prev) =>
            prev.map((u) => (u.id === userId ? { ...u, status: res.data.status } : u))
          );
          addToast(`Account ${res.data.status}`, `${res.data.name || res.data.email} is now ${res.data.status}.`, 'info');
        }
      } catch (err: any) {
        addToast('Status update failed', err?.message || 'Could not update user status.', 'error');
      }
    },
    [addToast]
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
      apiPost('/directory/inquiries/submit/', {
        ...payload,
        userId: currentUserId,
        customerEmail: payload.customerEmail || userProfile.email,
      })
        .then((res) => {
          if (res?.data) setInquiries((prev) => [res.data, ...prev]);
          refreshBootstrap();
        })
        .catch(() => {});
      addToast('Inquiry sent successfully!', 'Saved to database & delivered to the business.', 'success');
    },
    [addToast, currentUserId, refreshBootstrap, userProfile.email]
  );

  const submitReview = useCallback(
    (payload: { listingId: string; rating: number; title: string; text: string; photos?: string[] }) => {
      const fullName = `${userProfile.firstName} ${userProfile.lastName}`.trim();
      const initials = `${userProfile.firstName[0] || 'A'}${userProfile.lastName[0] || 'K'}`.toUpperCase();
      apiPost('/directory/reviews/submit/', {
        ...payload,
        userId: currentUserId,
        userName: fullName,
        userAvatar: initials,
      })
        .then((res) => {
          if (res?.data) {
            setReviews((prev) => [res.data, ...prev]);
            setListings((prev) =>
              prev.map((l) =>
                l.id === payload.listingId
                  ? { ...l, rating: res.listingRating ?? l.rating, reviewCount: res.listingReviewCount ?? l.reviewCount + 1 }
                  : l
              )
            );
          }
        })
        .catch(() => {});
      addToast('Review published!', 'Thank you for helping your neighborhood.', 'success');
    },
    [addToast, currentUserId, userProfile.firstName, userProfile.lastName]
  );

  const updateReview = useCallback(
    (reviewId: string, patch: Partial<Pick<ReviewItem, 'rating' | 'title' | 'text'>>) => {
      setReviews((prev) => prev.map((r) => (r.id === reviewId ? { ...r, ...patch } : r)));
      apiPatch(`/directory/reviews/${reviewId}/`, patch).catch(() => {});
      addToast('Review updated', undefined, 'success');
    },
    [addToast]
  );

  const deleteReview = useCallback(
    (reviewId: string) => {
      setReviews((prev) => prev.filter((r) => r.id !== reviewId));
      apiDelete(`/directory/reviews/${reviewId}/`).catch(() => {});
      addToast('Review deleted', undefined, 'info');
    },
    [addToast]
  );

  const replyToReview = useCallback(
    (reviewId: string, replyText: string) => {
      const today = new Date().toISOString().slice(0, 10);
      setReviews((prev) =>
        prev.map((r) =>
          r.id === reviewId ? { ...r, vendorReply: { text: replyText, date: today } } : r
        )
      );
      apiPost(`/directory/reviews/${reviewId}/reply/`, { text: replyText }).catch(() => {});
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
      apiPost('/directory/job-applications/submit/', { ...payload, userId: currentUserId })
        .then((res) => {
          if (res?.data) setJobApplications((prev) => [res.data, ...prev]);
          setJobs((prev) =>
            prev.map((j) => (j.id === payload.jobId ? { ...j, applicantsCount: j.applicantsCount + 1 } : j))
          );
        })
        .catch(() => {});
      addToast('Application submitted!', 'Your application has been saved.', 'success');
    },
    [addToast, currentUserId]
  );

  const purchaseVendorPlan = useCallback(
    (plan: SubscriptionPlan, cycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly', amount: number) => {
      const newRole: DemoRole = plan.slug === 'platinum' ? 'vendor_platinum' : 'vendor_gold';
      setDemoRoleState(newRole);
      apiPost('/directory/payments/purchase_plan/', {
        vendorId: currentVendorId,
        planId: plan.id,
        billingCycle: cycle,
        amount,
        method: 'UPI',
      })
        .then(() => refreshBootstrap())
        .catch(() => {});
      triggerConfetti();
      addToast(`${plan.name} plan activated!`, 'All customer leads, resumes, and brochure downloads are now unlocked.', 'success');
    },
    [addToast, refreshBootstrap, triggerConfetti]
  );

  const purchaseUserPlan = useCallback(
    async (
      plan: SubscriptionPlan,
      cycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly',
      amount: number,
      method = 'UPI'
    ) => {
      await apiPost('/directory/payments/purchase_user_plan/', {
        userId: currentUserId,
        userName: `${userProfile.firstName} ${userProfile.lastName}`.trim() || 'BizPot Member',
        planId: plan.id,
        billingCycle: cycle,
        amount,
        method,
      });
      await refreshBootstrap();
      triggerConfetti();
      addToast(`${plan.name} activated!`, `Your ${cycle} membership is now active.`, 'success');
    },
    [addToast, currentUserId, refreshBootstrap, triggerConfetti, userProfile.firstName, userProfile.lastName]
  );

  const trackItemClick = useCallback(
    (kind: 'services' | 'products' | 'jobs' | 'events' | 'offers', id?: string) => {
      if (!id) return;
      const patchSetter = (
        setter: React.Dispatch<React.SetStateAction<any[]>>,
        nextClicks?: number,
        nextViews?: number
      ) => {
        setter((prev) =>
          prev.map((item) =>
            item.id === id
              ? {
                  ...item,
                  clicksCount: nextClicks !== undefined ? nextClicks : (item.clicksCount || 0) + 1,
                  viewsCount: nextViews !== undefined ? nextViews : (item.viewsCount || 0) + 1,
                }
              : item
          )
        );
      };
      const setterMap: Record<typeof kind, React.Dispatch<React.SetStateAction<any[]>>> = {
        services: setServices,
        products: setProducts,
        jobs: setJobs,
        events: setEvents,
        offers: setOffers,
      };
      const targetSetter = setterMap[kind];
      patchSetter(targetSetter);
      void apiPost<{ clicksCount?: number; viewsCount?: number }>(`/directory/${kind}/${id}/track_click/`, {})
        .then((res) => {
          if (res && typeof res.clicksCount === 'number') {
            patchSetter(targetSetter, res.clicksCount, res.viewsCount);
          }
        })
        .catch(() => { });
    },
    []
  );

  const value: AppContextValue = {
    isBootstrapping,
    refreshBootstrap,
    demoRole,
    setDemoRole,
    authLogin,
    authRegister,
    authLogout,
    capabilities,
    currentVendorId,
    currentUserId,
    userProfile,
    updateUserProfile,
    selectedCity,
    setSelectedCity,
    locationSelected,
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
    setNotifications,
    markNotificationRead,
    markAllNotificationsRead,
    cmsPages,
    updateCmsPage,
    faqs,
    setFaqs,
    testimonials,
    setTestimonials,
    siteSettings,
    updateSiteSettings,
    contactSubmissions,
    setContactSubmissions,
    toggleListingVerify,
    toggleListingSuspend,
    toggleUserStatus,
    adminAnalytics,
    vendorAnalytics,
    trackItemClick,
    submitInquiry,
    submitReview,
    updateReview,
    deleteReview,
    replyToReview,
    submitJobApplication,
    purchaseVendorPlan,
    purchaseUserPlan,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
