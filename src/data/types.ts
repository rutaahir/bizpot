import type { DemoRole } from '../utils/bizpotRules';

export type { DemoRole };

export interface Category {
  id: string;
  slug: string;
  name: string;
  iconName: string;
  color: string;
  bgTint: string;
  description: string;
  listingCount: number;
  active: boolean;
  order: number;
  image: string;
}

export interface CityInfo {
  id: string;
  slug: string;
  name: string;
  state: string;
  popular: boolean;
  tagline: string;
  listingCount: number;
  image: string;
}

export interface WorkingHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface Listing {
  id: string;
  slug: string;
  vendorId: string;
  name: string;
  tagline: string;
  categoryId: string;
  city: string;
  area: string;
  address: string;
  phone: string;
  whatsapp: string;
  email: string;
  website: string;
  about: string;
  logoText: string;
  logoColor: string;
  logoUrl?: string;
  coverImage: string;
  gallery: string[];
  videoUrl?: string;
  brochureTitle?: string;
  rating: number;
  reviewCount: number;
  isOpenNow: boolean;
  isVerified: boolean;
  isPremium: boolean;
  isFeatured: boolean;
  status: 'approved' | 'pending' | 'rejected';
  distanceKm: number;
  amenities: string[];
  workingHours: WorkingHour[];
  socials: {
    instagram?: string;
    facebook?: string;
    linkedin?: string;
    youtube?: string;
    twitter?: string;
    telegram?: string;
  };
  coords: { x: number; y: number }; // 0-100 map coordinates
  establishedYear: number;
  priceTier: '₹' | '₹₹' | '₹₹₹';
  viewsCount: number;
}

export type ResourceStatus = 'active' | 'draft' | 'deactive' | 'schedule' | 'deleted' | 'paused' | 'closed' | 'upcoming' | 'featured' | 'past';
export type ApprovalStatus = 'pending' | 'approved' | 'rejected';

export interface ServiceItem {
  id: string;
  listingId: string;
  vendorId: string;
  title: string;
  category: string;
  description: string;
  price: number;
  duration: string;
  image: string;
  images?: string[];
  active: boolean;
  status?: ResourceStatus;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  previousData?: Record<string, any>;
  clicksCount?: number;
  viewsCount?: number;
  createdAt?: string;
}

export interface ProductItem {
  id: string;
  listingId: string;
  vendorId: string;
  title: string;
  category: string;
  description: string;
  price: number;
  originalPrice: number;
  discountPercent: number;
  inStock: boolean;
  images: string[];
  rating: number;
  city: string;
  status?: ResourceStatus;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  previousData?: Record<string, any>;
  clicksCount?: number;
  viewsCount?: number;
  createdAt?: string;
}

export interface JobItem {
  id: string;
  listingId: string;
  vendorId: string;
  companyName: string;
  title: string;
  type: 'Full-time' | 'Part-time' | 'Remote' | 'Contract' | 'Internship';
  location: string;
  salaryMin: number;
  salaryMax: number;
  experience: string;
  postedDate: string;
  description: string;
  skills: string[];
  status: ResourceStatus;
  scheduledStart?: string;
  scheduledEnd?: string;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  previousData?: Record<string, any>;
  clicksCount?: number;
  viewsCount?: number;
  createdAt?: string;
  applicantsCount: number;
}

export interface EventItem {
  id: string;
  listingId: string;
  vendorId: string;
  organizerName: string;
  title: string;
  category: string;
  date: string; // YYYY-MM-DD
  time: string;
  venue: string;
  city: string;
  price: number; // 0 = Free
  description: string;
  image: string;
  images?: string[];
  interestedCount: number;
  status: ResourceStatus;
  scheduledStart?: string;
  scheduledEnd?: string;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  previousData?: Record<string, any>;
  clicksCount?: number;
  viewsCount?: number;
  createdAt?: string;
}

export interface OfferItem {
  id: string;
  listingId: string;
  vendorId: string;
  vendorName: string;
  title: string;
  subtitle: string;
  badge: string;
  discountText: string;
  code: string;
  validUntil: string;
  city: string;
  category: string;
  image: string;
  images?: string[];
  spotlightType: 'weekend' | 'spotlight' | 'new-arrival';
  active: boolean;
  status?: ResourceStatus;
  approvalStatus?: ApprovalStatus;
  rejectionReason?: string;
  previousData?: Record<string, any>;
  clicksCount?: number;
  viewsCount?: number;
  createdAt?: string;
}

export interface ReviewItem {
  id: string;
  listingId: string;
  vendorId: string;
  userId: string;
  userName: string;
  userAvatar: string;
  rating: number;
  title: string;
  text: string;
  date: string;
  helpfulCount: number;
  photos?: string[];
  vendorReply?: {
    text: string;
    date: string;
  };
  status: 'approved' | 'hidden' | 'flagged';
}

export interface InquiryItem {
  id: string;
  listingId: string;
  listingName: string;
  vendorId: string;
  vendorName: string;
  vendorHasPlan: boolean;
  userId: string;
  customerName: string;
  customerPhone: string;
  customerEmail: string;
  subject: string;
  type: 'business' | 'service' | 'product';
  message: string;
  date: string;
  bucket: 'upcoming' | 'previous';
  status: 'New' | 'Contacted' | 'Closed';
  vendorReply?: string;
  createdAt?: string;
}

export interface JobApplicationItem {
  id: string;
  jobId: string;
  jobTitle: string;
  listingId: string;
  vendorId: string;
  vendorName: string;
  vendorHasPlan: boolean;
  userId: string;
  applicantName: string;
  applicantEmail: string;
  applicantPhone: string;
  resumeName: string;
  coverNote: string;
  appliedDate: string;
  bucket: 'upcoming' | 'previous';
  status: 'Submitted' | 'Under Review' | 'Shortlisted' | 'Interview Scheduled' | 'Hired' | 'Rejected';
}

export interface SubscriptionPlan {
  id: string;
  name: string;
  slug: string;
  targetAudience: 'Vendor user' | 'Guest user';
  description: string;
  pricing: {
    monthly: number;
    quarterly: number;
    halfYearly: number;
    yearly: number;
  };
  limits: {
    products: number;
    services: number;
    events: number;
    jobs: number;
    galleryImages: number;
    inquiries?: number;
    jobApplications?: number;
    reviews?: number;
  };
  features: {
    brochureDownload: boolean;
    inquiryDetails: boolean;
    jobApplicationDetails: boolean;
    reviewManagement: boolean;
    customerContact: boolean;
    verifiedBadge: boolean;
    premiumPlacement: boolean;
    analyticsAccess: boolean;
    prioritySupport: boolean;
    brochureTemplates?: ('royal-heritage' | 'modern-minimal' | 'vibrant-bold')[];
  };
  status: 'active' | 'inactive';
  isPopular: boolean;
  trialDays: number;
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'User' | 'Vendor';
  city: string;
  status: 'Active' | 'Suspended' | 'Pending';
  joinedDate: string;
  planName?: string;
  avatarInitials: string;
}

export interface VendorAccount {
  id: string;
  userId: string;
  businessName: string;
  ownerName: string;
  email: string;
  phone: string;
  city: string;
  category: string;
  planId: string | null;
  planName: string;
  planValidUntil: string | null;
  daysLeft: number;
  status: 'Active' | 'Pending' | 'Suspended';
  isVerified: boolean;
}

export interface PaymentRecord {
  id: string;
  invoiceNo: string;
  vendorId: string;
  vendorName: string;
  planName: string;
  billingCycle: 'Monthly' | 'Quarterly' | 'Half-Yearly' | 'Yearly';
  amount: number;
  date: string;
  method: 'UPI' | 'Card' | 'NetBanking';
  status: 'Paid' | 'Pending' | 'Refunded';
}

export interface AuditLogEntry {
  id: string;
  actor: string;
  actorRole: string;
  action: string;
  entity: string;
  ip: string;
  time: string;
  severity: 'info' | 'warning' | 'critical';
}

export interface MarqueeEntry {
  id: string;
  text: string;
  link: string;
  badge: string;
  active: boolean;
  schedule: string;
  order: number;
}

export interface HeroSlide {
  id: string;
  kicker: string;
  title: string;
  subtitle: string;
  ctaLabel: string;
  ctaLink: string;
  image: string;
  cityTag: string;
  active: boolean;
  order: number;
}

export interface SavedSearchAlert {
  id: string;
  name: string;
  query: string;
  city: string;
  category: string;
  frequency: 'Instant' | 'Daily' | 'Weekly';
  active: boolean;
  createdDate: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'inquiry' | 'job' | 'review' | 'system' | 'plan' | 'approval';
  audience: 'user' | 'vendor' | 'admin' | 'all';
  userId?: string;
  targetType?: string;
  targetId?: string;
}

export interface CmsPageContent {
  slug: 'about' | 'terms' | 'privacy' | 'cookie-policy';
  title: string;
  subtitle: string;
  updatedAt: string;
  sections: { id: string; heading: string; body: string }[];
}

export interface FaqItem {
  id: string;
  category: 'General' | 'Users' | 'Vendors' | 'Plans & Billing';
  question: string;
  answer: string;
}

export interface TestimonialItem {
  id: string;
  name: string;
  role: string;
  organization: string;
  city: string;
  rating: number;
  quote: string;
  outcome: string;
  initials: string;
}

export interface SiteSettings {
  site_name: string;
  tagline: string;
  logo_url: string;
  favicon_url: string;
  support_email: string;
  support_phone: string;
  office_address: string;
  footer_description: string;
  copyright_text: string;
  seo_title: string;
  seo_description: string;
  seo_keywords: string;
  theme_primary_color: string;
  theme_secondary_color: string;
  theme_accent_color: string;
  navbar_items: { label: string; to: string }[];
  footer_links: Record<string, any>;
  social_links: Record<string, string>;
  maintenance_mode: boolean;
  allow_registration: boolean;
  auto_approve_listings: boolean;
  extra_config: Record<string, any>;
}

export interface AnalyticsSeriesPoint {
  month: string;
  listings?: number;
  users?: number;
  revenue?: number;
  views?: number;
  leads?: number;
}

export interface ContactSubmissionItem {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: string;
  created_at: string;
}
