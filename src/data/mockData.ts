import { CATEGORY_IMAGE_MAP, GALLERY_SETS, MEDIA } from './media';
import type {
  AppUser,
  AuditLogEntry,
  Category,
  CityInfo,
  CmsPageContent,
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
  TestimonialItem,
  VendorAccount,
  WorkingHour,
} from './types';

export const STANDARD_HOURS: WorkingHour[] = [
  { day: 'Monday', open: '09:30 AM', close: '09:00 PM', closed: false },
  { day: 'Tuesday', open: '09:30 AM', close: '09:00 PM', closed: false },
  { day: 'Wednesday', open: '09:30 AM', close: '09:00 PM', closed: false },
  { day: 'Thursday', open: '09:30 AM', close: '09:00 PM', closed: false },
  { day: 'Friday', open: '09:30 AM', close: '09:30 PM', closed: false },
  { day: 'Saturday', open: '10:00 AM', close: '10:00 PM', closed: false },
  { day: 'Sunday', open: '', close: '', closed: true },
];

export const INITIAL_CATEGORIES: Category[] = [
  { id: 'cat-restaurants', slug: 'restaurants', name: 'Restaurants', iconName: 'UtensilsCrossed', color: '#E2682B', bgTint: '#FFF1E8', description: 'Fine dining courtyards, regional Gujarati thalis, artisanal cafes, and cloud kitchens.', listingCount: 4, active: true, order: 1, image: MEDIA.dining },
  { id: 'cat-beauty', slug: 'beauty', name: 'Beauty', iconName: 'Sparkles', color: '#C85A82', bgTint: '#FDF0F5', description: 'Ayurvedic spas, bridal makeup studios, organic hair salons, and skin clinics.', listingCount: 3, active: true, order: 2, image: MEDIA.wellness },
  { id: 'cat-education', slug: 'education', name: 'Education', iconName: 'GraduationCap', color: '#1E2A5E', bgTint: '#EEF0FB', description: 'Design institutes, UPSC/CAT coaching, robotics labs, and language academies.', listingCount: 2, active: true, order: 3, image: MEDIA.techStudio },
  { id: 'cat-events', slug: 'events', name: 'Events', iconName: 'CalendarHeart', color: '#D97706', bgTint: '#FEF6E4', description: 'Wedding planners, heritage venues, acoustic festivals, and corporate expos.', listingCount: 2, active: true, order: 4, image: MEDIA.localEvent },
  { id: 'cat-health', slug: 'health-wellness', name: 'Health & Wellness', iconName: 'HeartPulse', color: '#3E9B6B', bgTint: '#ECF8F1', description: 'Dental clinics, physiotherapy hubs, yoga studios, and strength clubs.', listingCount: 3, active: true, order: 5, image: MEDIA.wellness },
  { id: 'cat-home-services', slug: 'home-services', name: 'Home Services', iconName: 'Home', color: '#B45309', bgTint: '#FEF3E7', description: 'Interior carpenters, solar rooftop installers, AC repair, and deep cleaning.', listingCount: 3, active: true, order: 6, image: MEDIA.boutique },
  { id: 'cat-professional', slug: 'professional', name: 'Professional', iconName: 'Briefcase', color: '#2E3D7A', bgTint: '#EEF0FB', description: 'Chartered accountants, startup legal advisors, architects, and brand consultants.', listingCount: 2, active: true, order: 7, image: MEDIA.techStudio },
  { id: 'cat-real-estate', slug: 'real-estate', name: 'Real Estate', iconName: 'Building2', color: '#0F766E', bgTint: '#E9F7F5', description: 'Verified residential projects, commercial leasing, co-living, and farm plots.', listingCount: 2, active: true, order: 8, image: MEDIA.citySkyline },
  { id: 'cat-shopping', slug: 'shopping', name: 'Shopping', iconName: 'ShoppingBag', color: '#E2682B', bgTint: '#FFF1E8', description: 'Handloom boutiques, pottery studios, ethnic jewellery, and sustainable decor.', listingCount: 3, active: true, order: 9, image: MEDIA.boutique },
  { id: 'cat-tech', slug: 'tech-it', name: 'Tech & IT', iconName: 'Cpu', color: '#1E2A5E', bgTint: '#EEF0FB', description: 'Product engineering studios, SaaS consultancies, CCTV security, and Mac repair.', listingCount: 3, active: true, order: 10, image: MEDIA.techStudio },
  { id: 'cat-travel', slug: 'travel', name: 'Travel', iconName: 'Compass', color: '#0284C7', bgTint: '#EBF7FD', description: 'Boutique coastal stays, curated Rann tours, island charters, and visa desks.', listingCount: 2, active: true, order: 11, image: MEDIA.citySkyline },
  { id: 'cat-automotive', slug: 'automotive', name: 'Automotive', iconName: 'Car', color: '#5B6280', bgTint: '#F2F3F7', description: 'EV charging hubs, ceramic detailing bays, multi-brand service garages, and rentals.', listingCount: 1, active: true, order: 12, image: MEDIA.citySkyline },
];

export const INITIAL_CITIES: CityInfo[] = [
  { id: 'city-ahmedabad', slug: 'ahmedabad', name: 'Ahmedabad', state: 'Gujarat', popular: true, tagline: 'Heritage courtyards, thriving startups, and SG Highway commerce.', listingCount: 10, image: MEDIA.citySkyline },
  { id: 'city-gandhinagar', slug: 'gandhinagar', name: 'Gandhinagar', state: 'Gujarat', popular: true, tagline: 'Green avenues, GIFT City fintech, and serene wellness studios.', listingCount: 4, image: MEDIA.citySkyline },
  { id: 'city-vadodara', slug: 'vadodara', name: 'Vadodara', state: 'Gujarat', popular: true, tagline: 'Artisan ateliers, cultural festivals, and university-town energy.', listingCount: 4, image: MEDIA.localEvent },
  { id: 'city-calangute', slug: 'calangute', name: 'Calangute', state: 'Goa', popular: true, tagline: 'Coastal cafes, boutique stays, and vibrant beachfront studios.', listingCount: 3, image: MEDIA.dining },
  { id: 'city-nicobar', slug: 'nicobar', name: 'Nicobar', state: 'Andaman & Nicobar', popular: true, tagline: 'Eco-tourism experiences, island stays, and local craft markets.', listingCount: 2, image: MEDIA.citySkyline },
  { id: 'city-surat', slug: 'surat', name: 'Surat', state: 'Gujarat', popular: false, tagline: 'Textile boutiques, diamond craftsmanship, and celebrated street flavors.', listingCount: 2, image: MEDIA.boutique },
  { id: 'city-jaipur', slug: 'jaipur', name: 'Jaipur', state: 'Rajasthan', popular: false, tagline: 'Handblock textiles, courtyard hospitality, and architectural studios.', listingCount: 2, image: MEDIA.localEvent },
  { id: 'city-pune', slug: 'pune', name: 'Pune', state: 'Maharashtra', popular: false, tagline: 'Tech hubs, specialty coffee roasters, and creative workshops.', listingCount: 1, image: MEDIA.techStudio },
  { id: 'city-mumbai', slug: 'mumbai', name: 'Mumbai', state: 'Maharashtra', popular: false, tagline: 'Design houses, fine dining, and fast-moving neighbourhood pros.', listingCount: 1, image: MEDIA.dining },
  { id: 'city-bengaluru', slug: 'bengaluru', name: 'Bengaluru', state: 'Karnataka', popular: false, tagline: 'Startup studios, craft markets, and wellness sanctuaries.', listingCount: 1, image: MEDIA.techStudio },
];

export const INITIAL_PLANS: SubscriptionPlan[] = [
  {
    id: 'plan-gold',
    name: 'Gold',
    slug: 'gold',
    targetAudience: 'Vendor user',
    description: 'Ideal for growing neighborhood businesses ready to unlock full customer leads, reviews, and job applications.',
    pricing: { monthly: 1000, quarterly: 1200, halfYearly: 2000, yearly: 4000 },
    limits: { products: 25, services: 15, events: 8, jobs: 6, galleryImages: 20 },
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
    },
    status: 'active',
    isPopular: true,
    trialDays: 14,
  },
  {
    id: 'plan-platinum',
    name: 'Platinum',
    slug: 'platinum',
    targetAudience: 'Vendor user',
    description: 'Complete spotlight visibility with featured placements, unlimited-scale limits, and priority concierge support.',
    pricing: { monthly: 1500, quarterly: 2500, halfYearly: 3000, yearly: 4000 },
    limits: { products: 100, services: 50, events: 25, jobs: 20, galleryImages: 50 },
    features: {
      brochureDownload: true,
      inquiryDetails: true,
      jobApplicationDetails: true,
      reviewManagement: true,
      customerContact: true,
      verifiedBadge: true,
      premiumPlacement: true,
      analyticsAccess: true,
      prioritySupport: true,
    },
    status: 'active',
    isPopular: false,
    trialDays: 14,
  },
  {
    id: 'plan-starter',
    name: 'Neighborhood Starter',
    slug: 'starter',
    targetAudience: 'Vendor user',
    description: 'Entry visibility plan for solo professionals and independent home-service specialists.',
    pricing: { monthly: 499, quarterly: 999, halfYearly: 1699, yearly: 2999 },
    limits: { products: 8, services: 6, events: 3, jobs: 2, galleryImages: 10 },
    features: {
      brochureDownload: true,
      inquiryDetails: true,
      jobApplicationDetails: false,
      reviewManagement: true,
      customerContact: true,
      verifiedBadge: false,
      premiumPlacement: false,
      analyticsAccess: false,
      prioritySupport: false,
    },
    status: 'active',
    isPopular: false,
    trialDays: 7,
  },
];

// Primary demo vendor is 'vendor-1' (Kesar Courtyard Kitchen & Artisan Cafe — owned by current logged-in Vendor demo role)
export const INITIAL_VENDORS: VendorAccount[] = [
  { id: 'vendor-1', userId: 'usr-v1', businessName: 'Kesar Courtyard Kitchen', ownerName: 'Rohan Mehta', email: 'rohan@kesarcourtyard.in', phone: '+91 98250 11420', city: 'Ahmedabad', category: 'Restaurants', planId: 'plan-gold', planName: 'Gold', planValidUntil: '2027-03-15', daysLeft: 103, status: 'Active', isVerified: true },
  { id: 'vendor-2', userId: 'usr-v2', businessName: 'Prana Ayurvedic Sanctuary', ownerName: 'Meera Deshmukh', email: 'care@pranasanctuary.in', phone: '+91 98791 33012', city: 'Ahmedabad', category: 'Beauty', planId: 'plan-platinum', planName: 'Platinum', planValidUntil: '2027-08-01', daysLeft: 242, status: 'Active', isVerified: true },
  { id: 'vendor-3', userId: 'usr-v3', businessName: 'Kaari Handloom Collective', ownerName: 'Nandini Shah', email: 'hello@kaarihandloom.in', phone: '+91 99099 44510', city: 'Vadodara', category: 'Shopping', planId: null, planName: 'No Plan', planValidUntil: null, daysLeft: 0, status: 'Active', isVerified: true },
  { id: 'vendor-4', userId: 'usr-v4', businessName: 'Verge Digital Studio', ownerName: 'Siddharth Joshi', email: 'team@vergestudio.in', phone: '+91 97270 88211', city: 'Gandhinagar', category: 'Tech & IT', planId: 'plan-gold', planName: 'Gold', planValidUntil: '2027-02-20', daysLeft: 80, status: 'Active', isVerified: true },
  { id: 'vendor-5', userId: 'usr-v5', businessName: 'Sabarmati Heritage Spaces', ownerName: 'Vikramaditya Patel', email: 'leasing@sabarmatispaces.in', phone: '+91 98240 66290', city: 'Ahmedabad', category: 'Real Estate', planId: 'plan-platinum', planName: 'Platinum', planValidUntil: '2027-11-10', daysLeft: 343, status: 'Active', isVerified: true },
  { id: 'vendor-6', userId: 'usr-v6', businessName: 'Saffron Coast Experiences', ownerName: 'Ananya Fernandes', email: 'bookings@saffroncoast.in', phone: '+91 98221 77412', city: 'Calangute', category: 'Travel', planId: null, planName: 'No Plan', planValidUntil: null, daysLeft: 0, status: 'Active', isVerified: false },
  { id: 'vendor-7', userId: 'usr-v7', businessName: 'Kalakriti Cultural Guild', ownerName: 'Devika Rathore', email: 'events@kalakritiguild.in', phone: '+91 98290 55109', city: 'Jaipur', category: 'Events', planId: 'plan-gold', planName: 'Gold', planValidUntil: '2027-05-05', daysLeft: 154, status: 'Active', isVerified: true },
  { id: 'vendor-8', userId: 'usr-v8', businessName: 'Emerald Island Eco Stays', ownerName: 'Arjun Nair', email: 'stay@emeraldisland.in', phone: '+91 94342 20190', city: 'Nicobar', category: 'Travel', planId: null, planName: 'No Plan', planValidUntil: null, daysLeft: 0, status: 'Pending', isVerified: false },
];

export const INITIAL_USERS: AppUser[] = [
  { id: 'usr-1', name: 'Aarav Kulkarni', email: 'aarav.k@gmail.com', phone: '+91 98254 31029', role: 'User', city: 'Ahmedabad', status: 'Active', joinedDate: '2026-04-12', avatarInitials: 'AK' },
  { id: 'usr-2', name: 'Priya Trivedi', email: 'priya.trivedi@outlook.in', phone: '+91 98980 22311', role: 'User', city: 'Gandhinagar', status: 'Active', joinedDate: '2026-05-08', avatarInitials: 'PT' },
  { id: 'usr-3', name: 'Kabir Malhotra', email: 'kabir.m@yahoo.in', phone: '+91 98201 77451', role: 'User', city: 'Mumbai', status: 'Active', joinedDate: '2026-06-19', avatarInitials: 'KM' },
  { id: 'usr-4', name: 'Sneha Iyer', email: 'sneha.iyer@gmail.com', phone: '+91 98450 61209', role: 'User', city: 'Bengaluru', status: 'Active', joinedDate: '2026-07-02', avatarInitials: 'SI' },
  { id: 'usr-5', name: 'Harshvardhan Parmar', email: 'harsh.parmar@gmail.com', phone: '+91 99250 19843', role: 'User', city: 'Vadodara', status: 'Active', joinedDate: '2026-07-28', avatarInitials: 'HP' },
  { id: 'usr-6', name: 'Riya Chatterjee', email: 'riya.c@gmail.com', phone: '+91 98300 41288', role: 'User', city: 'Pune', status: 'Suspended', joinedDate: '2026-08-14', avatarInitials: 'RC' },
  { id: 'usr-v1', name: 'Rohan Mehta', email: 'rohan@kesarcourtyard.in', phone: '+91 98250 11420', role: 'Vendor', city: 'Ahmedabad', status: 'Active', joinedDate: '2026-02-11', planName: 'Gold', avatarInitials: 'RM' },
  { id: 'usr-v2', name: 'Meera Deshmukh', email: 'care@pranasanctuary.in', phone: '+91 98791 33012', role: 'Vendor', city: 'Ahmedabad', status: 'Active', joinedDate: '2026-03-01', planName: 'Platinum', avatarInitials: 'MD' },
  { id: 'usr-v3', name: 'Nandini Shah', email: 'hello@kaarihandloom.in', phone: '+91 99099 44510', role: 'Vendor', city: 'Vadodara', status: 'Active', joinedDate: '2026-06-05', planName: 'No Plan', avatarInitials: 'NS' },
  { id: 'usr-v4', name: 'Siddharth Joshi', email: 'team@vergestudio.in', phone: '+91 97270 88211', role: 'Vendor', city: 'Gandhinagar', status: 'Active', joinedDate: '2026-04-22', planName: 'Gold', avatarInitials: 'SJ' },
];

interface ListingSeed {
  id: string;
  vendorId: string;
  name: string;
  tagline: string;
  categoryId: string;
  city: string;
  area: string;
  rating: number;
  reviewCount: number;
  isOpenNow: boolean;
  isVerified: boolean;
  isPremium: boolean;
  isFeatured: boolean;
  status?: 'approved' | 'pending' | 'rejected';
  distanceKm: number;
  priceTier: '₹' | '₹₹' | '₹₹₹';
  amenities: string[];
  about: string;
}

const LISTING_SEEDS: ListingSeed[] = [
  { id: 'lst-1', vendorId: 'vendor-1', name: 'Kesar Courtyard Kitchen', tagline: 'Sunlit artisan Indian dining & wood-fired flatbreads in a terracotta courtyard.', categoryId: 'cat-restaurants', city: 'Ahmedabad', area: 'Bodakdev', rating: 4.9, reviewCount: 184, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 1.4, priceTier: '₹₹₹', amenities: ['Wi-Fi', 'Outdoor Seating', 'Wheelchair Accessible', 'Valet Parking', 'Family Friendly'], about: 'Nestled off Sindhu Bhavan Road, Kesar Courtyard Kitchen brings together heirloom Gujarati & North Indian slow-cooked recipes in a warm brick-and-brass courtyard setting.' },
  { id: 'lst-2', vendorId: 'vendor-2', name: 'Prana Ayurvedic Sanctuary', tagline: 'Holistic Panchakarma therapies, botanical facials & serene wellness suites.', categoryId: 'cat-beauty', city: 'Ahmedabad', area: 'Navrangpura', rating: 4.8, reviewCount: 142, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 2.1, priceTier: '₹₹₹', amenities: ['Wi-Fi', 'Private Suites', 'Wheelchair Accessible', 'Organic Oils', 'Herbal Lounge'], about: 'Certified Ayurvedic physicians and senior therapists craft personalized dosha rituals using cold-pressed herbs sourced from Kerala and Gir.' },
  { id: 'lst-3', vendorId: 'vendor-3', name: 'Kaari Handloom Collective', tagline: 'Curated Patola silks, Ajrakh block prints, studio ceramics & brassware.', categoryId: 'cat-shopping', city: 'Vadodara', area: 'Alkapuri', rating: 4.9, reviewCount: 96, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: true, distanceKm: 1.8, priceTier: '₹₹', amenities: ['Gift Wrapping', 'Custom Tailoring', 'Wi-Fi', 'Wheelchair Accessible'], about: 'Working directly with 42 master weaver families across Kutch and Patan, Kaari showcases contemporary apparel and warm home textiles.' },
  { id: 'lst-4', vendorId: 'vendor-4', name: 'Verge Digital Studio', tagline: 'Product design, React/Cloud engineering & brand systems for Indian startups.', categoryId: 'cat-tech', city: 'Gandhinagar', area: 'GIFT City', rating: 4.8, reviewCount: 74, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 3.2, priceTier: '₹₹₹', amenities: ['Wi-Fi', 'Meeting Lounges', 'Wheelchair Accessible', 'EV Charging'], about: 'An independent digital engineering & UI architecture partner helping high-growth SaaS and fintech teams ship reliable products.' },
  { id: 'lst-5', vendorId: 'vendor-5', name: 'Sabarmati Heritage Spaces', tagline: 'Verified Grade-A commercial offices & sunlit residences along SG Highway.', categoryId: 'cat-real-estate', city: 'Ahmedabad', area: 'Makarba', rating: 4.7, reviewCount: 68, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 2.7, priceTier: '₹₹₹', amenities: ['RERA Verified', 'Site Visits', 'Legal Desk', 'Parking'], about: 'Transparent residential and commercial advisory specializing in SG Highway, Prahlad Nagar, and GIFT City developments.' },
  { id: 'lst-6', vendorId: 'vendor-6', name: 'Saffron Coast Experiences', tagline: 'Boutique coastal retreats, sunset kayaking & private Goan culinary trails.', categoryId: 'cat-travel', city: 'Calangute', area: 'Baga Road', rating: 4.9, reviewCount: 118, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 0.9, priceTier: '₹₹', amenities: ['Outdoor Seating', 'Airport Pickup', 'Wi-Fi', 'Local Guides'], about: 'Curated small-group coastal adventures and heritage villa stays led by local Goan naturalists and home chefs.' },
  { id: 'lst-7', vendorId: 'vendor-7', name: 'Kalakriti Cultural Guild', tagline: 'Artisan courtyard bazaars, acoustic evenings & bespoke destination events.', categoryId: 'cat-events', city: 'Jaipur', area: 'C-Scheme', rating: 4.8, reviewCount: 89, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: true, distanceKm: 2.4, priceTier: '₹₹₹', amenities: ['Outdoor Courtyard', 'Live Sound Stage', 'Valet Parking', 'Wheelchair Accessible'], about: 'Hosting quarterly craft markets, folk-fusion nights, and tailored heritage celebrations across Rajasthan and Gujarat.' },
  { id: 'lst-8', vendorId: 'vendor-8', name: 'Emerald Island Eco Stays', tagline: 'Low-impact wooden cottages, coral snorkeling & mangrove walks in Nicobar.', categoryId: 'cat-travel', city: 'Nicobar', area: 'Campbell Bay', rating: 4.9, reviewCount: 41, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: true, distanceKm: 1.2, priceTier: '₹₹', amenities: ['Eco-Certified', 'Solar Powered', 'Local Cuisine', 'Guided Boat'], about: 'Community-run island hospitality celebrating untouched rainforest trails and responsible marine tourism.' },
  { id: 'lst-9', vendorId: 'vendor-1', name: 'Tamarind & Clay Bistro', tagline: 'Modern coastal thalis, filter kaapi bar & Sunday jazz brunches.', categoryId: 'cat-restaurants', city: 'Ahmedabad', area: 'Prahlad Nagar', rating: 4.7, reviewCount: 129, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 3.1, priceTier: '₹₹', amenities: ['Wi-Fi', 'Outdoor Seating', 'Live Music', 'Pet Friendly'], about: 'Warm terracotta interiors serving single-estate Chikmagalur coffee and regional coastal plates all day.' },
  { id: 'lst-10', vendorId: 'vendor-2', name: 'Neev Dental & Smile Studio', tagline: 'Painless digital dentistry, clear aligners & pediatric care.', categoryId: 'cat-health', city: 'Ahmedabad', area: 'Satellite', rating: 4.9, reviewCount: 203, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 1.9, priceTier: '₹₹', amenities: ['Wheelchair Accessible', 'Digital X-Ray', 'Emergency Care', 'Parking'], about: 'NABH-accredited multi-specialty dental clinic focused on gentle, transparent treatments.' },
  { id: 'lst-11', vendorId: 'vendor-4', name: 'Aakar Design Academy', tagline: 'Hands-on UI/UX bootcamps, ceramics & spatial design fellowships.', categoryId: 'cat-education', city: 'Ahmedabad', area: 'University Road', rating: 4.8, reviewCount: 64, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 2.5, priceTier: '₹₹', amenities: ['Wi-Fi', 'Maker Lab', 'Library', 'Placement Cell'], about: 'Mentor-led cohorts combining studio craft with industry product portfolios for college grads and career switchers.' },
  { id: 'lst-12', vendorId: 'vendor-5', name: 'Solaris Home Care & Rooftops', tagline: 'Residential solar EPC, smart inverter setup & annual maintenance.', categoryId: 'cat-home-services', city: 'Ahmedabad', area: 'Thaltej', rating: 4.6, reviewCount: 77, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 4.3, priceTier: '₹₹', amenities: ['Subsidy Support', '5-Year Warranty', 'Same-Day Audit'], about: 'Helping 1,200+ Gujarat homeowners cut electricity bills up to 80% with net-metered rooftop solar.' },
  { id: 'lst-13', vendorId: 'vendor-4', name: 'Chanakya Tax & Startup Advisors', tagline: 'GST filings, DPIIT incorporation, virtual CFO & audit services.', categoryId: 'cat-professional', city: 'Ahmedabad', area: 'CG Road', rating: 4.8, reviewCount: 91, isOpenNow: false, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 2.8, priceTier: '₹₹', amenities: ['Online Consults', 'CA Certified', 'Dedicated Manager'], about: 'Clarity-first chartered accountancy and legal compliance for D2C founders and SMEs.' },
  { id: 'lst-14', vendorId: 'vendor-1', name: 'VoltDrive EV Detailing & Service', tagline: 'Ceramic coating, EV battery diagnostics & express car spa.', categoryId: 'cat-automotive', city: 'Ahmedabad', area: 'SG Highway', rating: 4.7, reviewCount: 58, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 5.0, priceTier: '₹₹', amenities: ['EV Fast Charger', 'Pickup & Drop', 'Customer Lounge', 'Wi-Fi'], about: 'Dust-free detailing bays and certified EV technicians servicing all Indian and global passenger models.' },
  { id: 'lst-15', vendorId: 'vendor-2', name: 'Sattva Yoga & Movement Loft', tagline: 'Morning Ashtanga flows, prenatal yoga & breathwork workshops.', categoryId: 'cat-health', city: 'Gandhinagar', area: 'Sector 21', rating: 4.9, reviewCount: 83, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 1.5, priceTier: '₹', amenities: ['Natural Light', 'Mats Provided', 'Showers', 'Parking'], about: 'A sunlit rooftop studio welcoming beginners and seasoned practitioners alike.' },
  { id: 'lst-16', vendorId: 'vendor-3', name: 'Vastra & Clay Studio', tagline: 'Organic cotton resortwear & hand-thrown stoneware dinner sets.', categoryId: 'cat-shopping', city: 'Gandhinagar', area: 'Infocity', rating: 4.6, reviewCount: 47, isOpenNow: true, isVerified: false, isPremium: false, isFeatured: false, distanceKm: 3.6, priceTier: '₹₹', amenities: ['Custom Orders', 'Gift Cards', 'Parking'], about: 'Slow-made wardrobe staples and studio pottery fired in small batches.' },
  { id: 'lst-17', vendorId: 'vendor-4', name: 'Kinetix Robotics & Coding Lab', tagline: 'After-school STEM, Arduino robotics & Python workshops for teens.', categoryId: 'cat-education', city: 'Gandhinagar', area: 'Sargasan', rating: 4.7, reviewCount: 52, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 4.1, priceTier: '₹₹', amenities: ['Wi-Fi', 'Hardware Kits', 'Parent Portal'], about: 'Sparking engineering curiosity with hands-on electronics and project demos.' },
  { id: 'lst-18', vendorId: 'vendor-3', name: 'Banyan Tree Roastery & Bakery', tagline: 'Sourdough loaves, single-origin pour-overs & shaded garden tables.', categoryId: 'cat-restaurants', city: 'Vadodara', area: 'Fatehgunj', rating: 4.8, reviewCount: 155, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 1.1, priceTier: '₹₹', amenities: ['Wi-Fi', 'Outdoor Seating', 'Pet Friendly', 'Vegan Options'], about: 'Small-batch coffee roastery tucked under a century-old banyan tree.' },
  { id: 'lst-19', vendorId: 'vendor-2', name: 'Aurelia Hair & Bridal Atelier', tagline: 'Botanical hair rituals, clean bridal makeup & scalp therapy.', categoryId: 'cat-beauty', city: 'Vadodara', area: 'Gotri Road', rating: 4.7, reviewCount: 94, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 2.3, priceTier: '₹₹', amenities: ['Bridal Room', 'Cruelty-Free', 'Wi-Fi'], about: 'Warm, calm salon experience specializing in textured hair and luminous skin prep.' },
  { id: 'lst-20', vendorId: 'vendor-5', name: 'Narmada Home Interio & Carpentry', tagline: 'Modular kitchens, solid teak restoration & turnkey flat makeovers.', categoryId: 'cat-home-services', city: 'Vadodara', area: 'Akota', rating: 4.6, reviewCount: 61, isOpenNow: false, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 3.4, priceTier: '₹₹', amenities: ['3D Renders', 'Transparent BOQ', '10-Yr Hardware Warranty'], about: 'Dedicated carpenter teams and interior supervisors delivering on-schedule renovations.' },
  { id: 'lst-21', vendorId: 'vendor-6', name: 'Palms & Pepper Kitchen', tagline: 'Wood-fired Goan seafood, cashew feni cocktails & sunset courtyard.', categoryId: 'cat-restaurants', city: 'Calangute', area: 'Naika Waddo', rating: 4.8, reviewCount: 167, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 0.7, priceTier: '₹₹', amenities: ['Outdoor Seating', 'Live Acoustic', 'Wi-Fi', 'Family Friendly'], about: 'Fresh morning catch cooked with heirloom Konkan spices in a lantern-lit courtyard.' },
  { id: 'lst-22', vendorId: 'vendor-6', name: 'Tidepool Wellness & Surf House', tagline: 'Morning surf lessons, sound healing & ayurvedic recovery massages.', categoryId: 'cat-health', city: 'Calangute', area: 'Candolim Border', rating: 4.9, reviewCount: 72, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 1.6, priceTier: '₹₹', amenities: ['Board Rentals', 'Showers', 'Cafe', 'Wi-Fi'], about: 'Certified surf coaches and holistic therapists creating active coastal mornings.' },
  { id: 'lst-23', vendorId: 'vendor-8', name: 'Coral Cove Crafts & Provisions', tagline: 'Locally carved coconut bowls, organic island spices & woven baskets.', categoryId: 'cat-shopping', city: 'Nicobar', area: 'Harbour Market', rating: 4.7, reviewCount: 29, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 0.8, priceTier: '₹', amenities: ['Fair Trade', 'Island Delivery', 'Gift Boxes'], about: 'Supporting island women artisans with ethically sourced tropical spices and home goods.' },
  { id: 'lst-24', vendorId: 'vendor-3', name: 'Zari & Loom Bridal Couture', tagline: 'Hand-embroidered lehengas, Surat zari weaves & personal styling.', categoryId: 'cat-shopping', city: 'Surat', area: 'Piplod', rating: 4.8, reviewCount: 112, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 2.0, priceTier: '₹₹₹', amenities: ['Private Trials', 'Custom Sizing', 'Valet Parking'], about: 'Three generations of Surat textile mastery reimagined for modern Indian celebrations.' },
  { id: 'lst-25', vendorId: 'vendor-4', name: 'PixelCraft Cloud & Security', tagline: 'Enterprise Wi-Fi, smart CCTV & cloud migration for SME offices.', categoryId: 'cat-tech', city: 'Surat', area: 'Vesu', rating: 4.5, reviewCount: 44, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 3.9, priceTier: '₹₹', amenities: ['24/7 SLA', 'On-Site Support', 'Certified Hardware'], about: 'End-to-end IT infrastructure and managed security for factories, clinics, and offices.' },
  { id: 'lst-26', vendorId: 'vendor-7', name: 'Hawa Mahal Courtyard Weddings', tagline: 'Boutique palace weddings, floral scenography & hospitality logistics.', categoryId: 'cat-events', city: 'Jaipur', area: 'Bani Park', rating: 4.9, reviewCount: 105, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 1.7, priceTier: '₹₹₹', amenities: ['Full Production', 'Guest Concierge', 'Sustainable Decor'], about: 'Intimate royal celebrations designed with craft artisans and zero-waste hospitality.' },
  { id: 'lst-27', vendorId: 'vendor-4', name: 'Deccan Cloud Forge', tagline: 'AI workflow automation, mobile apps & DevOps advisory.', categoryId: 'cat-tech', city: 'Pune', area: 'Baner', rating: 4.8, reviewCount: 69, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 2.2, priceTier: '₹₹₹', amenities: ['Wi-Fi', 'Conference Rooms', 'Hybrid Teams'], about: 'Senior product engineers building resilient consumer and B2B platforms.' },
  { id: 'lst-28', vendorId: 'vendor-2', name: 'Malabar Glow Skin Clinic', tagline: 'Dermatologist-led facials, laser care & clean skincare rituals.', categoryId: 'cat-beauty', city: 'Mumbai', area: 'Bandra West', rating: 4.9, reviewCount: 188, isOpenNow: true, isVerified: true, isPremium: true, isFeatured: false, distanceKm: 1.3, priceTier: '₹₹₹', amenities: ['MD Dermatologists', 'Private Cabins', 'Valet Parking'], about: 'Science-backed dermatology blended with a calm, warm sanctuary atmosphere.' },
  { id: 'lst-29', vendorId: 'vendor-5', name: 'Indiranagar Co-Living & Lofts', tagline: 'Furnished studio lofts, fast fiber & community rooftop workspaces.', categoryId: 'cat-real-estate', city: 'Bengaluru', area: 'Indiranagar', rating: 4.7, reviewCount: 93, isOpenNow: true, isVerified: true, isPremium: false, isFeatured: false, distanceKm: 1.5, priceTier: '₹₹', amenities: ['1 Gbps Wi-Fi', 'Housekeeping', 'Rooftop Lounge', 'Zero Brokerage'], about: 'Move-in ready design-forward urban stays for founders, designers, and remote pros.' },
  { id: 'lst-30', vendorId: 'vendor-5', name: 'SparkClean Eco Home Pros', tagline: 'Non-toxic sofa spa, kitchen degreasing & move-in deep cleaning.', categoryId: 'cat-home-services', city: 'Ahmedabad', area: 'Bopal', rating: 4.6, reviewCount: 86, isOpenNow: true, isVerified: false, isPremium: false, isFeatured: false, status: 'pending', distanceKm: 4.7, priceTier: '₹', amenities: ['Plant-Based Cleaners', 'Background Verified', 'Re-Clean Guarantee'], about: 'Trained in-house cleaning specialists using kid-safe and pet-safe solutions.' },
];

const LOGO_COLORS = ['#1E2A5E', '#E2682B', '#3E9B6B', '#B45309', '#2E3D7A', '#0F766E'];

export const INITIAL_LISTINGS: Listing[] = LISTING_SEEDS.map((s, idx) => {
  const slug = s.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '');
  const initials = s.name
    .split(' ')
    .slice(0, 2)
    .map((w) => w[0])
    .join('')
    .toUpperCase();
  return {
    id: s.id,
    slug,
    vendorId: s.vendorId,
    name: s.name,
    tagline: s.tagline,
    categoryId: s.categoryId,
    city: s.city,
    area: s.area,
    address: `${104 + idx * 7}, ${s.area} Main Road, Near Landmark Square, ${s.city}, India`,
    phone: `+91 98${String(240 + idx).padStart(3, '0')} ${String(11400 + idx * 137).slice(0, 5)}`,
    whatsapp: `+91 98${String(240 + idx).padStart(3, '0')} ${String(11400 + idx * 137).slice(0, 5)}`,
    email: `hello@${slug.slice(0, 14)}.in`,
    website: `https://www.${slug.slice(0, 14)}.in`,
    about: s.about,
    logoText: initials,
    logoColor: LOGO_COLORS[idx % LOGO_COLORS.length],
    coverImage: CATEGORY_IMAGE_MAP[s.categoryId] || MEDIA.dining,
    gallery: GALLERY_SETS[idx % GALLERY_SETS.length],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ',
    brochureTitle: `${s.name} — 2026 Services & Pricing Catalogue.pdf`,
    rating: s.rating,
    reviewCount: s.reviewCount,
    isOpenNow: s.isOpenNow,
    isVerified: s.isVerified,
    isPremium: s.isPremium,
    isFeatured: s.isFeatured,
    status: s.status || 'approved',
    distanceKm: s.distanceKm,
    amenities: s.amenities,
    workingHours: STANDARD_HOURS,
    socials: {
      instagram: `https://instagram.com/${slug}`,
      facebook: `https://facebook.com/${slug}`,
      linkedin: `https://linkedin.com/company/${slug}`,
    },
    coords: {
      x: 15 + ((idx * 17) % 72),
      y: 16 + ((idx * 23) % 68),
    },
    establishedYear: 2016 + (idx % 9),
    priceTier: s.priceTier,
    viewsCount: 420 + idx * 95,
  };
});

export const INITIAL_SERVICES: ServiceItem[] = [
  { id: 'srv-1', listingId: 'lst-1', vendorId: 'vendor-1', title: 'Private Courtyard Chef Table (Up to 12 Guests)', category: 'Restaurants', description: '7-course seasonal tasting menu curated by Chef Rohan with artisanal mocktail pairings.', price: 14500, duration: '3 hours', image: MEDIA.dining, active: true },
  { id: 'srv-2', listingId: 'lst-1', vendorId: 'vendor-1', title: 'Boutique Home Catering & Live Chaat Counter', category: 'Restaurants', description: 'Complete copper-vessel setup with dedicated hospitality staff for family celebrations.', price: 18000, duration: '5 hours', image: MEDIA.dining, active: true },
  { id: 'srv-3', listingId: 'lst-1', vendorId: 'vendor-1', title: 'Artisanal Festive Hampers (Corporate Orders)', category: 'Restaurants', description: 'Hand-packed saffron mithai, spiced nuts, and brass diya boxes customizable with logos.', price: 1850, duration: '48 hr prep', image: MEDIA.boutique, active: true },
  { id: 'srv-4', listingId: 'lst-2', vendorId: 'vendor-2', title: 'Royal Abhyanga & Shirodhara Ritual', category: 'Beauty', description: 'Warm medicated sesame oil body therapy followed by soothing forehead stream relaxation.', price: 3400, duration: '90 mins', image: MEDIA.wellness, active: true },
  { id: 'srv-5', listingId: 'lst-2', vendorId: 'vendor-2', title: 'Saffron & Rose Botanical Radiance Facial', category: 'Beauty', description: 'Chemical-free lymphatic facial using fresh Kashmiri kesar and steam-distilled rose hydrosol.', price: 2200, duration: '60 mins', image: MEDIA.wellness, active: true },
  { id: 'srv-6', listingId: 'lst-3', vendorId: 'vendor-3', title: 'Bespoke Bridal Trousseau Handloom Styling', category: 'Shopping', description: 'One-on-one fabric sourcing and custom tailoring with master artisans.', price: 4500, duration: '2 hours', image: MEDIA.boutique, active: true },
  { id: 'srv-7', listingId: 'lst-4', vendorId: 'vendor-4', title: 'UI/UX Product Audit & Design Sprint', category: 'Tech & IT', description: '5-day rapid redesign and interactive prototype for web or mobile SaaS products.', price: 65000, duration: '1 week', image: MEDIA.techStudio, active: true },
  { id: 'srv-8', listingId: 'lst-4', vendorId: 'vendor-4', title: 'Full-Stack Web App Launch Package', category: 'Tech & IT', description: 'Modern TypeScript + React application with cloud deployment and SEO setup.', price: 145000, duration: '4 weeks', image: MEDIA.techStudio, active: true },
  { id: 'srv-9', listingId: 'lst-5', vendorId: 'vendor-5', title: 'Commercial Office Leasing Advisory', category: 'Real Estate', description: 'Zero-hassle shortlisting, RERA verification, and lease negotiation across SG Highway.', price: 12000, duration: 'End-to-end', image: MEDIA.citySkyline, active: true },
  { id: 'srv-10', listingId: 'lst-6', vendorId: 'vendor-6', title: 'Private Sunset Kayaking & Mangroves Trail', category: 'Travel', description: 'Guided twilight paddle with Goan snacks and photography coverage.', price: 2800, duration: '2.5 hours', image: MEDIA.localEvent, active: true },
  { id: 'srv-11', listingId: 'lst-7', vendorId: 'vendor-7', title: 'Heritage Courtyard Event Scenography', category: 'Events', description: 'Warm brass lighting, marigold installations, and live folk curation for up to 150 guests.', price: 85000, duration: 'Full Day', image: MEDIA.localEvent, active: true },
  { id: 'srv-12', listingId: 'lst-10', vendorId: 'vendor-2', title: '3D Digital Smile Design & Aligners Consult', category: 'Health & Wellness', description: 'Intraoral 3D scan with customized clear aligner roadmap and dental hygiene polish.', price: 1500, duration: '45 mins', image: MEDIA.wellness, active: true },
  { id: 'srv-13', listingId: 'lst-12', vendorId: 'vendor-5', title: '3kW Residential Rooftop Solar Assessment', category: 'Home Services', description: 'Shadow analysis, DISCOM subsidy paperwork, and turnkey installation quote.', price: 999, duration: '90 mins', image: MEDIA.citySkyline, active: true },
  { id: 'srv-14', listingId: 'lst-13', vendorId: 'vendor-4', title: 'Startup Incorporation & GST Registration', category: 'Professional', description: 'Private Limited / LLP setup with DPIIT startup certificate and initial tax briefing.', price: 9500, duration: '7 days', image: MEDIA.techStudio, active: true },
  { id: 'srv-15', listingId: 'lst-14', vendorId: 'vendor-1', title: '9H Graphene Ceramic Car Coating', category: 'Automotive', description: 'Multi-stage paint correction and 3-year hydrophobic protection.', price: 16500, duration: '1 day', image: MEDIA.citySkyline, active: true },
  { id: 'srv-16', listingId: 'lst-30', vendorId: 'vendor-5', title: '3 BHK Eco Deep Home Sanitization', category: 'Home Services', description: '4-specialist team with steam extraction for kitchen, bathrooms, and upholstery.', price: 3800, duration: '4 hours', image: MEDIA.boutique, active: true },
];

export const INITIAL_PRODUCTS: ProductItem[] = [
  { id: 'prd-1', listingId: 'lst-1', vendorId: 'vendor-1', title: 'House-Roasted Kashmiri Saffron Chai Tin (250g)', category: 'Gourmet', description: 'Single-estate Assam CTC blended with green cardamom, cinnamon bark, and real Pampore kesar.', price: 680, originalPrice: 850, discountPercent: 20, inStock: true, images: [MEDIA.dining, MEDIA.boutique], rating: 4.9, city: 'Ahmedabad' },
  { id: 'prd-2', listingId: 'lst-1', vendorId: 'vendor-1', title: 'Handcrafted Terracotta Biryani Handi Set', category: 'Kitchen', description: 'Seasoned unglazed clay slow-cooking pot crafted by Gundiyali potters with brass ladle.', price: 1450, originalPrice: 1800, discountPercent: 19, inStock: true, images: [MEDIA.boutique, MEDIA.dining], rating: 4.8, city: 'Ahmedabad' },
  { id: 'prd-3', listingId: 'lst-1', vendorId: 'vendor-1', title: 'Artisanal Raw Forest Honey & Spiced Fig Jar', category: 'Gourmet', description: 'Wildflower honey infused with toasted figs and cracked black pepper.', price: 540, originalPrice: 650, discountPercent: 17, inStock: true, images: [MEDIA.dining, MEDIA.wellness], rating: 4.7, city: 'Ahmedabad' },
  { id: 'prd-4', listingId: 'lst-2', vendorId: 'vendor-2', title: 'Kumkumadi Night Radiance Facial Elixir (30ml)', category: 'Beauty', description: '21-herb classical Ayurvedic oil macerated for 40 days for luminous skin.', price: 1950, originalPrice: 2400, discountPercent: 19, inStock: true, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.9, city: 'Ahmedabad' },
  { id: 'prd-5', listingId: 'lst-2', vendorId: 'vendor-2', title: 'Hand-Beaten Kansa Wand Facial Massager', category: 'Wellness', description: 'Pure bronze & teakwood tool for lymphatic drainage and tension relief.', price: 1290, originalPrice: 1600, discountPercent: 19, inStock: true, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.8, city: 'Ahmedabad' },
  { id: 'prd-6', listingId: 'lst-3', vendorId: 'vendor-3', title: 'Ajrakh Indigo Modal Silk Stole', category: 'Handloom', description: '16-step natural dye handblock printed stole crafted in Bhujodi, Kutch.', price: 2450, originalPrice: 2950, discountPercent: 17, inStock: true, images: [MEDIA.boutique, MEDIA.localEvent], rating: 4.9, city: 'Vadodara' },
  { id: 'prd-7', listingId: 'lst-3', vendorId: 'vendor-3', title: 'Handwoven Kala Cotton Kurta — Terracotta', category: 'Apparel', description: 'Breathable rain-fed Kutch cotton relaxed silhouette with wooden buttons.', price: 2850, originalPrice: 3400, discountPercent: 16, inStock: true, images: [MEDIA.boutique, MEDIA.dining], rating: 4.8, city: 'Vadodara' },
  { id: 'prd-8', listingId: 'lst-3', vendorId: 'vendor-3', title: 'Hammered Brass Urli Centerpiece Bowl', category: 'Home Decor', description: '12-inch artisanal brass bowl ideal for floating flowers and festive entryways.', price: 3200, originalPrice: 4000, discountPercent: 20, inStock: true, images: [MEDIA.boutique, MEDIA.wellness], rating: 4.9, city: 'Vadodara' },
  { id: 'prd-9', listingId: 'lst-4', vendorId: 'vendor-4', title: 'BizLaunch SaaS UI Kit & React Boilerplate', category: 'Digital', description: 'Production-ready React + Tailwind design system with 60 accessible templates.', price: 4999, originalPrice: 7500, discountPercent: 33, inStock: true, images: [MEDIA.techStudio, MEDIA.citySkyline], rating: 4.8, city: 'Gandhinagar' },
  { id: 'prd-10', listingId: 'lst-6', vendorId: 'vendor-6', title: 'Small-Batch Goan Kokum & Spiced Cashew Box', category: 'Gourmet', description: 'Sun-dried coastal kokum syrup paired with wood-roasted organic cashews.', price: 920, originalPrice: 1150, discountPercent: 20, inStock: true, images: [MEDIA.dining, MEDIA.localEvent], rating: 4.8, city: 'Calangute' },
  { id: 'prd-11', listingId: 'lst-7', vendorId: 'vendor-7', title: 'Jaipur Blue Pottery Tea Cup Set (Set of 4)', category: 'Home Decor', description: 'Quartz-stone glazed ceramic cups hand-painted with floral motifs.', price: 1680, originalPrice: 2100, discountPercent: 20, inStock: true, images: [MEDIA.boutique, MEDIA.localEvent], rating: 4.9, city: 'Jaipur' },
  { id: 'prd-12', listingId: 'lst-8', vendorId: 'vendor-8', title: 'Nicobar Cold-Pressed Virgin Coconut Oil (500ml)', category: 'Wellness', description: 'Unrefined island coconut oil pressed fresh from sun-ripened kernels.', price: 620, originalPrice: 750, discountPercent: 17, inStock: true, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.9, city: 'Nicobar' },
  { id: 'prd-13', listingId: 'lst-16', vendorId: 'vendor-3', title: 'Speckled Stoneware Pour-Over Coffee Dripper', category: 'Kitchen', description: 'Wheel-thrown matte sandstone ceramic dripper with matching carafe.', price: 1790, originalPrice: 2200, discountPercent: 19, inStock: true, images: [MEDIA.boutique, MEDIA.dining], rating: 4.7, city: 'Gandhinagar' },
  { id: 'prd-14', listingId: 'lst-18', vendorId: 'vendor-3', title: 'Chikmagalur Estate Medium Roast Beans (500g)', category: 'Gourmet', description: 'Notes of roasted hazelnut, jaggery, and orange zest roasted fresh weekly.', price: 890, originalPrice: 1050, discountPercent: 15, inStock: true, images: [MEDIA.dining, MEDIA.boutique], rating: 4.9, city: 'Vadodara' },
  { id: 'prd-15', listingId: 'lst-19', vendorId: 'vendor-2', title: 'Bhringraj & Hibiscus Scalp Revival Serum', category: 'Beauty', description: 'Lightweight botanical scalp oil to strengthen roots and restore shine.', price: 840, originalPrice: 1000, discountPercent: 16, inStock: true, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.7, city: 'Vadodara' },
  { id: 'prd-16', listingId: 'lst-23', vendorId: 'vendor-8', title: 'Hand-Carved Coconut Shell Serving Bowls (Pair)', category: 'Home Decor', description: 'Polished reclaimed island coconut bowls finished with organic beeswax.', price: 760, originalPrice: 950, discountPercent: 20, inStock: true, images: [MEDIA.boutique, MEDIA.dining], rating: 4.8, city: 'Nicobar' },
  { id: 'prd-17', listingId: 'lst-24', vendorId: 'vendor-3', title: 'Banarasi Organza Festive Dupatta — Marigold', category: 'Handloom', description: 'Sheer handwoven silk organza accented with antique gold zari border.', price: 4200, originalPrice: 5200, discountPercent: 19, inStock: true, images: [MEDIA.boutique, MEDIA.localEvent], rating: 4.9, city: 'Surat' },
  { id: 'prd-18', listingId: 'lst-15', vendorId: 'vendor-2', title: 'Natural Cork & Rubber Grip Yoga Mat (6mm)', category: 'Wellness', description: 'Anti-slip antimicrobial cork surface with alignment markings and cotton strap.', price: 3100, originalPrice: 3800, discountPercent: 18, inStock: true, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.8, city: 'Gandhinagar' },
  { id: 'prd-19', listingId: 'lst-25', vendorId: 'vendor-4', title: 'Smart 4K Wi-Fi Indoor Security Camera Kit', category: 'Tech', description: 'Night vision, two-way audio, and local encrypted storage with mobile alerts.', price: 3499, originalPrice: 4499, discountPercent: 22, inStock: true, images: [MEDIA.techStudio, MEDIA.citySkyline], rating: 4.6, city: 'Surat' },
  { id: 'prd-20', listingId: 'lst-28', vendorId: 'vendor-2', title: 'Niacinamide + Saffron Barrier Repair Cream', category: 'Beauty', description: 'Dermatologist-formulated daily moisturizer for humid Indian climates.', price: 1150, originalPrice: 1400, discountPercent: 18, inStock: false, images: [MEDIA.wellness, MEDIA.boutique], rating: 4.8, city: 'Mumbai' },
];

export const INITIAL_JOBS: JobItem[] = [
  { id: 'job-1', listingId: 'lst-1', vendorId: 'vendor-1', companyName: 'Kesar Courtyard Kitchen', title: 'Sous Chef — Modern Indian & Wood-Fired Kitchen', type: 'Full-time', location: 'Ahmedabad', salaryMin: 42000, salaryMax: 58000, experience: '3-5 yrs', postedDate: '2026-11-28', description: 'Lead evening kitchen service, mentor junior line chefs, and collaborate on seasonal Gujarati-modern tasting menus.', skills: ['Indian Cuisine', 'Menu R&D', 'Kitchen Ops', 'Food Safety'], status: 'active', applicantsCount: 14 },
  { id: 'job-2', listingId: 'lst-1', vendorId: 'vendor-1', companyName: 'Kesar Courtyard Kitchen', title: 'Guest Experience & Floor Manager', type: 'Full-time', location: 'Ahmedabad', salaryMin: 30000, salaryMax: 42000, experience: '2-4 yrs', postedDate: '2026-11-30', description: 'Own warm hospitality, table reservations, private dining coordination, and guest satisfaction.', skills: ['Hospitality', 'POS Systems', 'Team Leadership'], status: 'active', applicantsCount: 9 },
  { id: 'job-3', listingId: 'lst-4', vendorId: 'vendor-4', companyName: 'Verge Digital Studio', title: 'Senior Frontend Engineer (React + TypeScript)', type: 'Remote', location: 'Gandhinagar / Remote', salaryMin: 95000, salaryMax: 145000, experience: '4-7 yrs', postedDate: '2026-11-26', description: 'Architect high-craft web applications, design systems, and real-time dashboards for global SaaS clients.', skills: ['React', 'TypeScript', 'Tailwind CSS', 'Motion'], status: 'active', applicantsCount: 28 },
  { id: 'job-4', listingId: 'lst-4', vendorId: 'vendor-4', companyName: 'Verge Digital Studio', title: 'Product Designer (UI/UX)', type: 'Remote', location: 'Remote (India)', salaryMin: 65000, salaryMax: 105000, experience: '2-5 yrs', postedDate: '2026-11-29', description: 'Design intuitive B2B and marketplace experiences from user research through Figma tokens.', skills: ['Figma', 'Design Systems', 'Prototyping', 'UX Research'], status: 'active', applicantsCount: 21 },
  { id: 'job-5', listingId: 'lst-2', vendorId: 'vendor-2', companyName: 'Prana Ayurvedic Sanctuary', title: 'Certified Ayurveda Wellness Therapist', type: 'Full-time', location: 'Ahmedabad', salaryMin: 28000, salaryMax: 38000, experience: '2-5 yrs', postedDate: '2026-11-25', description: 'Deliver Panchakarma therapies and serene guest consultations in our Navrangpura sanctuary.', skills: ['Abhyanga', 'Shirodhara', 'Guest Care'], status: 'active', applicantsCount: 7 },
  { id: 'job-6', listingId: 'lst-3', vendorId: 'vendor-3', companyName: 'Kaari Handloom Collective', title: 'Visual Merchandiser & Boutique Stylist', type: 'Full-time', location: 'Vadodara', salaryMin: 25000, salaryMax: 35000, experience: '1-3 yrs', postedDate: '2026-11-27', description: 'Curate seasonal textile displays, assist bridal clients, and manage Instagram lookbooks.', skills: ['Merchandising', 'Textiles', 'Client Styling'], status: 'active', applicantsCount: 11 },
  { id: 'job-7', listingId: 'lst-5', vendorId: 'vendor-5', companyName: 'Sabarmati Heritage Spaces', title: 'Commercial Leasing Consultant', type: 'Full-time', location: 'Ahmedabad', salaryMin: 35000, salaryMax: 65000, experience: '2-4 yrs', postedDate: '2026-11-22', description: 'Connect expanding tech and finance firms with verified Grade-A office spaces.', skills: ['Real Estate', 'Negotiation', 'CRM'], status: 'active', applicantsCount: 16 },
  { id: 'job-8', listingId: 'lst-6', vendorId: 'vendor-6', companyName: 'Saffron Coast Experiences', title: 'Experience Host & Coastal Trail Guide', type: 'Part-time', location: 'Calangute', salaryMin: 22000, salaryMax: 32000, experience: '1-2 yrs', postedDate: '2026-11-24', description: 'Lead small-group heritage walks and kayak trails with warm storytelling.', skills: ['Storytelling', 'First Aid', 'Local Culture'], status: 'active', applicantsCount: 8 },
  { id: 'job-9', listingId: 'lst-7', vendorId: 'vendor-7', companyName: 'Kalakriti Cultural Guild', title: 'Event Production Coordinator', type: 'Contract', location: 'Jaipur', salaryMin: 38000, salaryMax: 52000, experience: '2-4 yrs', postedDate: '2026-11-21', description: 'Manage artisan vendor stalls, stage lighting timelines, and artist hospitality.', skills: ['Event Ops', 'Vendor Mgmt', 'Scheduling'], status: 'active', applicantsCount: 13 },
  { id: 'job-10', listingId: 'lst-10', vendorId: 'vendor-2', companyName: 'Neev Dental & Smile Studio', title: 'Associate Dentist (MDS / BDS)', type: 'Full-time', location: 'Ahmedabad', salaryMin: 55000, salaryMax: 85000, experience: '2-5 yrs', postedDate: '2026-11-19', description: 'Perform restorative dentistry and clear-aligner consultations in a modern clinic.', skills: ['Restorative', 'Aligners', 'Patient Care'], status: 'active', applicantsCount: 6 },
  { id: 'job-11', listingId: 'lst-11', vendorId: 'vendor-4', companyName: 'Aakar Design Academy', title: 'Weekend UX Design Mentor', type: 'Part-time', location: 'Ahmedabad', salaryMin: 25000, salaryMax: 40000, experience: '3+ yrs', postedDate: '2026-11-26', description: 'Review student capstone portfolios and run live Saturday design critique workshops.', skills: ['Teaching', 'UI/UX', 'Portfolio Review'], status: 'active', applicantsCount: 10 },
  { id: 'job-12', listingId: 'lst-13', vendorId: 'vendor-4', companyName: 'Chanakya Tax & Startup Advisors', title: 'Semi-Qualified CA / GST Executive', type: 'Full-time', location: 'Ahmedabad', salaryMin: 32000, salaryMax: 48000, experience: '1-3 yrs', postedDate: '2026-11-23', description: 'Handle monthly GST reconciliations, TDS compliance, and founder bookkeeping.', skills: ['Tally', 'GST', 'Excel', 'Taxation'], status: 'active', applicantsCount: 19 },
  { id: 'job-13', listingId: 'lst-18', vendorId: 'vendor-3', companyName: 'Banyan Tree Roastery & Bakery', title: 'Specialty Barista & Roaster Apprentice', type: 'Full-time', location: 'Vadodara', salaryMin: 20000, salaryMax: 28000, experience: '0-2 yrs', postedDate: '2026-11-29', description: 'Dial in espresso, craft manual pour-overs, and learn small-batch coffee roasting.', skills: ['Espresso', 'Latte Art', 'Customer Service'], status: 'active', applicantsCount: 15 },
  { id: 'job-14', listingId: 'lst-27', vendorId: 'vendor-4', companyName: 'Deccan Cloud Forge', title: 'DevOps & Cloud Reliability Intern', type: 'Internship', location: 'Remote / Pune', salaryMin: 18000, salaryMax: 25000, experience: '0-1 yr', postedDate: '2026-12-01', description: 'Assist with Docker pipelines, observability dashboards, and CI/CD automation.', skills: ['Docker', 'Linux', 'GitHub Actions'], status: 'active', applicantsCount: 34 },
  { id: 'job-15', listingId: 'lst-12', vendorId: 'vendor-5', companyName: 'Solaris Home Care & Rooftops', title: 'Solar Site Engineer', type: 'Full-time', location: 'Ahmedabad', salaryMin: 30000, salaryMax: 45000, experience: '1-3 yrs', postedDate: '2026-11-20', description: 'Conduct residential roof surveys, inverter commissioning, and net-metering inspections.', skills: ['Electrical Eng', 'AutoCAD', 'Solar PV'], status: 'active', applicantsCount: 12 },
];

export const INITIAL_EVENTS: EventItem[] = [
  { id: 'evt-1', listingId: 'lst-1', vendorId: 'vendor-1', organizerName: 'Kesar Courtyard Kitchen', title: 'Winter Courtyard Thali & Folk Acoustic Evening', category: 'Food & Music', date: '2026-12-12', time: '07:00 PM - 10:30 PM', venue: 'Kesar Courtyard, Bodakdev', city: 'Ahmedabad', price: 1200, description: 'Celebrate winter harvest flavors with live sitar & indie folk under brass lanterns.', image: MEDIA.localEvent, interestedCount: 148, status: 'featured' },
  { id: 'evt-2', listingId: 'lst-7', vendorId: 'vendor-7', organizerName: 'Kalakriti Cultural Guild', title: 'Kalakriti Winter Artisan Bazaar 2026', category: 'Art & Crafts', date: '2026-12-14', time: '11:00 AM - 09:00 PM', venue: 'Heritage Courtyard, C-Scheme', city: 'Jaipur', price: 0, description: '60+ handblock weavers, ceramicists, organic food makers, and live folk stages.', image: MEDIA.localEvent, interestedCount: 312, status: 'featured' },
  { id: 'evt-3', listingId: 'lst-2', vendorId: 'vendor-2', organizerName: 'Prana Ayurvedic Sanctuary', title: 'Sunday Morning Dosha Nutrition & Breathwork Circle', category: 'Wellness', date: '2026-12-06', time: '07:30 AM - 10:00 AM', venue: 'Prana Sanctuary, Navrangpura', city: 'Ahmedabad', price: 499, description: 'Interactive Ayurvedic winter immunity session followed by warm herbal kahwa.', image: MEDIA.wellness, interestedCount: 74, status: 'upcoming' },
  { id: 'evt-4', listingId: 'lst-4', vendorId: 'vendor-4', organizerName: 'Verge Digital Studio', title: 'Gujarat Founders & Product Designers Meetup', category: 'Tech & Networking', date: '2026-12-18', time: '05:30 PM - 08:30 PM', venue: 'Verge Studio, GIFT City', city: 'Gandhinagar', price: 0, description: 'Lightning talks on AI UX, local SaaS scaling, and open portfolio critiques.', image: MEDIA.techStudio, interestedCount: 192, status: 'featured' },
  { id: 'evt-5', listingId: 'lst-3', vendorId: 'vendor-3', organizerName: 'Kaari Handloom Collective', title: 'Natural Indigo Block-Printing Hands-on Workshop', category: 'Workshop', date: '2026-12-19', time: '03:00 PM - 06:00 PM', venue: 'Kaari Atelier, Alkapuri', city: 'Vadodara', price: 850, description: 'Print and take home your own organic cotton scarf guided by Kutch craftspeople.', image: MEDIA.boutique, interestedCount: 63, status: 'upcoming' },
  { id: 'evt-6', listingId: 'lst-6', vendorId: 'vendor-6', organizerName: 'Saffron Coast Experiences', title: 'Full-Moon Coastal Kayaking & Beach Bonfire', category: 'Outdoors', date: '2026-12-21', time: '06:00 PM - 09:30 PM', venue: 'Calangute Backwater Pier', city: 'Calangute', price: 1500, description: 'Paddle under moonlight followed by acoustic guitar and coastal tapas.', image: MEDIA.localEvent, interestedCount: 89, status: 'upcoming' },
  { id: 'evt-7', listingId: 'lst-18', vendorId: 'vendor-3', organizerName: 'Banyan Tree Roastery & Bakery', title: 'Manual Pour-Over & Sourdough Tasting Lab', category: 'Food & Music', date: '2026-12-08', time: '10:00 AM - 12:30 PM', venue: 'Banyan Tree Garden, Fatehgunj', city: 'Vadodara', price: 600, description: 'Taste 4 Indian estate roasts paired with fresh rosemary focaccia.', image: MEDIA.dining, interestedCount: 57, status: 'upcoming' },
  { id: 'evt-8', listingId: 'lst-11', vendorId: 'vendor-4', organizerName: 'Aakar Design Academy', title: 'Open Studio Exhibition & Ceramic Pop-Up', category: 'Art & Crafts', date: '2026-12-20', time: '10:30 AM - 07:00 PM', venue: 'University Road Campus', city: 'Ahmedabad', price: 0, description: 'Explore student industrial design prototypes and buy handmade studio pottery.', image: MEDIA.boutique, interestedCount: 118, status: 'upcoming' },
  { id: 'evt-9', listingId: 'lst-15', vendorId: 'vendor-2', organizerName: 'Sattva Yoga & Movement Loft', title: 'Solstice 108 Sun Salutations & Sound Bath', category: 'Wellness', date: '2026-12-21', time: '06:30 AM - 09:00 AM', venue: 'Sattva Rooftop, Sector 21', city: 'Gandhinagar', price: 350, description: 'Energizing group practice closing with Tibetan singing bowl meditation.', image: MEDIA.wellness, interestedCount: 95, status: 'upcoming' },
  { id: 'evt-10', listingId: 'lst-8', vendorId: 'vendor-8', organizerName: 'Emerald Island Eco Stays', title: 'Island Reef Conservation & Eco-Market Day', category: 'Outdoors', date: '2026-12-26', time: '09:00 AM - 04:00 PM', venue: 'Campbell Bay Beachfront', city: 'Nicobar', price: 0, description: 'Marine biologist briefing, coastal cleanup, and local Nicobar spice tasting.', image: MEDIA.citySkyline, interestedCount: 42, status: 'upcoming' },
  { id: 'evt-11', listingId: 'lst-24', vendorId: 'vendor-3', organizerName: 'Zari & Loom Bridal Couture', title: 'Winter Bridal Weaves Private Preview', category: 'Fashion', date: '2026-12-15', time: '12:00 PM - 07:00 PM', venue: 'Zari Flagship, Piplod', city: 'Surat', price: 0, description: 'Exclusive trunk show featuring heritage Banarasi and Surat zari weaves.', image: MEDIA.boutique, interestedCount: 84, status: 'upcoming' },
  { id: 'evt-12', listingId: 'lst-1', vendorId: 'vendor-1', organizerName: 'Kesar Courtyard Kitchen', title: 'New Year Eve Courtyard Feast & Live Sufi Night', category: 'Food & Music', date: '2026-12-31', time: '08:00 PM - 12:30 AM', venue: 'Kesar Courtyard, Bodakdev', city: 'Ahmedabad', price: 2499, description: 'Unlimited slow-cooked winter feast, bonfire lounge, and live Sufi ensemble.', image: MEDIA.dining, interestedCount: 234, status: 'featured' },
];

export const INITIAL_OFFERS: OfferItem[] = [
  { id: 'off-1', listingId: 'lst-1', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', title: 'Weekend Courtyard Feast — Flat 25% Off', subtitle: 'Valid on family dining tables of 4+ every Friday to Sunday evening.', badge: '25% OFF', discountText: 'Up to ₹1,200 savings', code: 'KESAR25', validUntil: '2026-12-20', city: 'Ahmedabad', category: 'Restaurants', image: MEDIA.dining, spotlightType: 'weekend', active: true },
  { id: 'off-2', listingId: 'lst-2', vendorId: 'vendor-2', vendorName: 'Prana Ayurvedic Sanctuary', title: 'Winter Immunity Spa Duo — Up to 35% Off', subtitle: 'Book Abhyanga + Botanical Facial together and receive a complimentary herbal kit.', badge: '35% OFF', discountText: 'Save ₹1,850', code: 'PRANA35', validUntil: '2026-12-25', city: 'Ahmedabad', category: 'Beauty', image: MEDIA.wellness, spotlightType: 'spotlight', active: true },
  { id: 'off-3', listingId: 'lst-3', vendorId: 'vendor-3', vendorName: 'Kaari Handloom Collective', title: 'New Arrival Winter Handloom Edit — 20% Off', subtitle: 'Fresh Kutch Ajrakh stoles and Kala cotton kurtas straight from the loom.', badge: '20% OFF', discountText: 'Free gift wrap included', code: 'KAARI20', validUntil: '2026-12-18', city: 'Vadodara', category: 'Shopping', image: MEDIA.boutique, spotlightType: 'new-arrival', active: true },
  { id: 'off-4', listingId: 'lst-4', vendorId: 'vendor-4', vendorName: 'Verge Digital Studio', title: 'Startup UX Audit — Flat ₹15,000 Off', subtitle: 'Limited December slots for Gujarat and remote Indian tech startups.', badge: '₹15K OFF', discountText: 'Priority 5-day turnaround', code: 'VERGEUX', validUntil: '2026-12-30', city: 'Gandhinagar', category: 'Tech & IT', image: MEDIA.techStudio, spotlightType: 'spotlight', active: true },
  { id: 'off-5', listingId: 'lst-6', vendorId: 'vendor-6', vendorName: 'Saffron Coast Experiences', title: 'Early-Bird Coastal Trail Combo — 30% Off', subtitle: 'Sunset kayaking + Konkan tasting dinner for couples and small groups.', badge: '30% OFF', discountText: 'Save ₹1,400', code: 'COAST30', validUntil: '2026-12-28', city: 'Calangute', category: 'Travel', image: MEDIA.localEvent, spotlightType: 'weekend', active: true },
  { id: 'off-6', listingId: 'lst-14', vendorId: 'vendor-1', vendorName: 'VoltDrive EV Detailing', title: 'Monsoon-to-Winter Ceramic Shield — 40% Off', subtitle: 'Complete interior spa + hydrophobic glass coat on any EV or SUV.', badge: '40% OFF', discountText: 'Free pickup & drop', code: 'VOLT40', validUntil: '2026-12-22', city: 'Ahmedabad', category: 'Automotive', image: MEDIA.citySkyline, spotlightType: 'weekend', active: true },
  { id: 'off-7', listingId: 'lst-18', vendorId: 'vendor-3', vendorName: 'Banyan Tree Roastery', title: 'Buy 2 Estate Coffee Bags, Get 1 Sourdough Free', subtitle: 'Freshly roasted Chikmagalur & Coorg single-origin whole beans.', badge: 'FREE LOAF', discountText: 'Fresh weekend bake', code: 'BANYAN3', validUntil: '2026-12-19', city: 'Vadodara', category: 'Restaurants', image: MEDIA.dining, spotlightType: 'new-arrival', active: true },
  { id: 'off-8', listingId: 'lst-10', vendorId: 'vendor-2', vendorName: 'Neev Dental & Smile Studio', title: 'Complimentary 3D Smile Scan & Consultation', subtitle: 'Book your December dental wellness check with zero consultation fee.', badge: 'FREE SCAN', discountText: 'Worth ₹1,500', code: 'SMILEFREE', validUntil: '2026-12-31', city: 'Ahmedabad', category: 'Health & Wellness', image: MEDIA.wellness, spotlightType: 'spotlight', active: true },
];

const REVIEW_NAMES = [
  'Aarav Kulkarni', 'Priya Trivedi', 'Kabir Malhotra', 'Sneha Iyer', 'Harshvardhan Parmar',
  'Diya Patel', 'Karanveer Singh', 'Anjali Nair', 'Manav Desai', 'Tanvi Bhatt',
  'Rishabh Jain', 'Neha Kulkarni', 'Pranav Joshi', 'Shruti Rao', 'Varun Mehta',
];

const REVIEW_TITLES = [
  'Warm hospitality and unforgettable quality',
  'Genuinely stands out in the neighborhood',
  'Worth every rupee — clean, prompt, and honest',
  'My go-to spot whenever family visits town',
  'Attention to detail you rarely find today',
  'Great experience from inquiry to completion',
  'Peaceful ambiance and super courteous team',
  'Transparent pricing with zero hidden surprises',
];

const REVIEW_BODIES = [
  'Booked through BizPot after reading local reviews and the experience exceeded expectations. The staff was welcoming, timings were accurate, and the overall craftsmanship felt truly premium.',
  'Visited on a Saturday afternoon and loved how thoughtfully everything is organized. Clear communication before we arrived and attentive service throughout.',
  'Highly recommended for anyone looking for reliable local professionals. They answered every question patiently and delivered right on schedule.',
  'Warm atmosphere, spotless space, and genuinely passionate owners. We have already recommended them to three neighbors.',
  'Good value and consistent quality. Calling ahead for a weekend slot made everything smooth and stress-free.',
];

export const INITIAL_REVIEWS: ReviewItem[] = Array.from({ length: 42 }, (_, idx) => {
  const listing = INITIAL_LISTINGS[idx % 14];
  const reviewerName = REVIEW_NAMES[idx % REVIEW_NAMES.length];
  const initials = reviewerName.split(' ').map((n) => n[0]).join('');
  const rating = idx % 7 === 0 ? 4 : 5;
  return {
    id: `rev-${idx + 1}`,
    listingId: listing.id,
    vendorId: listing.vendorId,
    userId: idx % 4 === 0 ? 'usr-1' : `usr-${(idx % 6) + 1}`,
    userName: reviewerName,
    userAvatar: initials,
    rating,
    title: REVIEW_TITLES[idx % REVIEW_TITLES.length],
    text: REVIEW_BODIES[idx % REVIEW_BODIES.length],
    date: `2026-11-${String(28 - (idx % 24)).padStart(2, '0')}`,
    helpfulCount: 3 + (idx % 15),
    photos: idx % 3 === 0 ? [listing.coverImage] : undefined,
    vendorReply:
      idx % 2 === 0
        ? {
            text: `Thank you so much, ${reviewerName.split(' ')[0]}! We are thrilled you enjoyed visiting ${listing.name} and look forward to welcoming you back soon.`,
            date: `2026-11-${String(29 - (idx % 24)).padStart(2, '0')}`,
          }
        : undefined,
    status: idx === 19 ? 'flagged' : 'approved',
  };
});

export const INITIAL_INQUIRIES: InquiryItem[] = [
  { id: 'inq-1', listingId: 'lst-1', listingName: 'Kesar Courtyard Kitchen', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-1', customerName: 'Aarav Kulkarni', customerPhone: '+91 98254 31029', customerEmail: 'aarav.k@gmail.com', subject: 'Anniversary Chef Table for 10 Guests', type: 'service', message: 'Hi team, we would love to reserve the sunlit courtyard chef table for 10 guests on Dec 15 evening. Do you offer Jain menu options?', date: '2026-12-02', bucket: 'upcoming', status: 'New' },
  { id: 'inq-2', listingId: 'lst-1', listingName: 'Kesar Courtyard Kitchen', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-2', customerName: 'Priya Trivedi', customerPhone: '+91 98980 22311', customerEmail: 'priya.trivedi@outlook.in', subject: 'Corporate Diwali & New Year Hampers (40 boxes)', type: 'product', message: 'Looking for 40 saffron chai & brass diya hampers with our company greeting card by Dec 22.', date: '2026-12-01', bucket: 'upcoming', status: 'Contacted', vendorReply: 'Hi Priya, we have sent the custom corporate catalogue to your email with 15% bulk savings.' },
  { id: 'inq-3', listingId: 'lst-1', listingName: 'Kesar Courtyard Kitchen', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-5', customerName: 'Harshvardhan Parmar', customerPhone: '+91 99250 19843', customerEmail: 'harsh.parmar@gmail.com', subject: 'Home Catering Quote for 60 Guests', type: 'business', message: 'Need live chaat & wood-fired flatbread setup in Thaltej for a housewarming lunch.', date: '2026-11-21', bucket: 'previous', status: 'Closed', vendorReply: 'Booking confirmed and deposit received. Thank you!' },
  { id: 'inq-4', listingId: 'lst-3', listingName: 'Kaari Handloom Collective', vendorId: 'vendor-3', vendorName: 'Kaari Handloom Collective', vendorHasPlan: false, userId: 'usr-1', customerName: 'Aarav Kulkarni', customerPhone: '+91 98254 31029', customerEmail: 'aarav.k@gmail.com', subject: 'Bulk Ajrakh Stoles for Wedding Favors', type: 'product', message: 'Interested in ordering 25 natural indigo Ajrakh stoles for a destination wedding in Udaipur.', date: '2026-12-02', bucket: 'upcoming', status: 'New' },
  { id: 'inq-5', listingId: 'lst-6', listingName: 'Saffron Coast Experiences', vendorId: 'vendor-6', vendorName: 'Saffron Coast Experiences', vendorHasPlan: false, userId: 'usr-3', customerName: 'Kabir Malhotra', customerPhone: '+91 98201 77451', customerEmail: 'kabir.m@yahoo.in', subject: 'Private Sunset Kayak for 6 Friends', type: 'service', message: 'We are visiting Calangute Dec 18–21 and want a private twilight kayaking + dinner session.', date: '2026-12-01', bucket: 'upcoming', status: 'New' },
  { id: 'inq-6', listingId: 'lst-2', listingName: 'Prana Ayurvedic Sanctuary', vendorId: 'vendor-2', vendorName: 'Prana Ayurvedic Sanctuary', vendorHasPlan: true, userId: 'usr-1', customerName: 'Aarav Kulkarni', customerPhone: '+91 98254 31029', customerEmail: 'aarav.k@gmail.com', subject: 'Weekend Abhyanga Spa Duo Booking', type: 'service', message: 'Would like two side-by-side rooms this Sunday morning at 10 AM.', date: '2026-11-29', bucket: 'upcoming', status: 'Contacted', vendorReply: 'Reserved for 10:00 AM! Please arrive 10 minutes early for your herbal tea consultation.' },
  { id: 'inq-7', listingId: 'lst-8', listingName: 'Emerald Island Eco Stays', vendorId: 'vendor-8', vendorName: 'Emerald Island Eco Stays', vendorHasPlan: false, userId: 'usr-4', customerName: 'Sneha Iyer', customerPhone: '+91 98450 61209', customerEmail: 'sneha.iyer@gmail.com', subject: '4-Night Cottage Availability in January', type: 'business', message: 'Checking availability for 2 oceanfront wooden cottages from Jan 14 to Jan 18.', date: '2026-11-30', bucket: 'upcoming', status: 'New' },
  { id: 'inq-8', listingId: 'lst-1', listingName: 'Kesar Courtyard Kitchen', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-4', customerName: 'Sneha Iyer', customerPhone: '+91 98450 61209', customerEmail: 'sneha.iyer@gmail.com', subject: 'Terracotta Handi Set Shipping to Bengaluru', type: 'product', message: 'Can you safely ship two seasoned clay biryani handis to Bengaluru?', date: '2026-11-18', bucket: 'previous', status: 'Closed', vendorReply: 'Yes! Packed in double-corrugated eco cushioning and dispatched via BlueDart.' },
];

export const INITIAL_JOB_APPLICATIONS: JobApplicationItem[] = [
  { id: 'app-1', jobId: 'job-1', jobTitle: 'Sous Chef — Modern Indian & Wood-Fired Kitchen', listingId: 'lst-1', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-5', applicantName: 'Harshvardhan Parmar', applicantEmail: 'harsh.parmar@gmail.com', applicantPhone: '+91 99250 19843', resumeName: 'Harshvardhan_Chef_Portfolio_2026.pdf', coverNote: '4 years leading regional Indian kitchens in Ahmedabad and Udaipur. Passionate about slow-cooked heirloom recipes.', appliedDate: '2026-12-01', bucket: 'upcoming', status: 'Shortlisted' },
  { id: 'app-2', jobId: 'job-2', jobTitle: 'Guest Experience & Floor Manager', listingId: 'lst-1', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-2', applicantName: 'Priya Trivedi', applicantEmail: 'priya.trivedi@outlook.in', applicantPhone: '+91 98980 22311', resumeName: 'Priya_Trivedi_Hospitality_CV.pdf', coverNote: 'Managed boutique cafe operations with 4.9 guest rating and private event bookings.', appliedDate: '2026-12-02', bucket: 'upcoming', status: 'Under Review' },
  { id: 'app-3', jobId: 'job-3', jobTitle: 'Senior Frontend Engineer (React + TypeScript)', listingId: 'lst-4', vendorId: 'vendor-4', vendorName: 'Verge Digital Studio', vendorHasPlan: true, userId: 'usr-1', applicantName: 'Aarav Kulkarni', applicantEmail: 'aarav.k@gmail.com', applicantPhone: '+91 98254 31029', resumeName: 'Aarav_Kulkarni_Frontend_Resume.pdf', coverNote: '5 years shipping TypeScript + React design systems and marketplace interfaces.', appliedDate: '2026-11-29', bucket: 'upcoming', status: 'Interview Scheduled' },
  { id: 'app-4', jobId: 'job-6', jobTitle: 'Visual Merchandiser & Boutique Stylist', listingId: 'lst-3', vendorId: 'vendor-3', vendorName: 'Kaari Handloom Collective', vendorHasPlan: false, userId: 'usr-1', applicantName: 'Aarav Kulkarni', applicantEmail: 'aarav.k@gmail.com', applicantPhone: '+91 98254 31029', resumeName: 'Aarav_Styling_Deck.pdf', coverNote: 'Deep appreciation for Kutch textiles and spatial storytelling.', appliedDate: '2026-11-27', bucket: 'upcoming', status: 'Submitted' },
  { id: 'app-5', jobId: 'job-1', jobTitle: 'Sous Chef — Modern Indian & Wood-Fired Kitchen', listingId: 'lst-1', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', vendorHasPlan: true, userId: 'usr-3', applicantName: 'Kabir Malhotra', applicantEmail: 'kabir.m@yahoo.in', applicantPhone: '+91 98201 77451', resumeName: 'Kabir_Malhotra_Culinary_CV.pdf', coverNote: 'Trained at IHM Mumbai with specialization in tandoor and wood-fired breads.', appliedDate: '2026-11-14', bucket: 'previous', status: 'Hired' },
];

export const INITIAL_PAYMENTS: PaymentRecord[] = [
  { id: 'pay-1', invoiceNo: 'BP-2026-1042', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', planName: 'Gold', billingCycle: 'Yearly', amount: 4000, date: '2026-11-28', method: 'UPI', status: 'Paid' },
  { id: 'pay-2', invoiceNo: 'BP-2026-1041', vendorId: 'vendor-2', vendorName: 'Prana Ayurvedic Sanctuary', planName: 'Platinum', billingCycle: 'Yearly', amount: 4000, date: '2026-11-25', method: 'Card', status: 'Paid' },
  { id: 'pay-3', invoiceNo: 'BP-2026-1040', vendorId: 'vendor-4', vendorName: 'Verge Digital Studio', planName: 'Gold', billingCycle: 'Half-Yearly', amount: 2000, date: '2026-11-19', method: 'NetBanking', status: 'Paid' },
  { id: 'pay-4', invoiceNo: 'BP-2026-1039', vendorId: 'vendor-5', vendorName: 'Sabarmati Heritage Spaces', planName: 'Platinum', billingCycle: 'Quarterly', amount: 2500, date: '2026-11-14', method: 'UPI', status: 'Paid' },
  { id: 'pay-5', invoiceNo: 'BP-2026-1038', vendorId: 'vendor-7', vendorName: 'Kalakriti Cultural Guild', planName: 'Gold', billingCycle: 'Monthly', amount: 1000, date: '2026-11-09', method: 'Card', status: 'Refunded' },
  { id: 'pay-6', invoiceNo: 'BP-2026-1037', vendorId: 'vendor-1', vendorName: 'Kesar Courtyard Kitchen', planName: 'Gold', billingCycle: 'Quarterly', amount: 1200, date: '2026-08-15', method: 'UPI', status: 'Paid' },
];

export const INITIAL_AUDIT_LOGS: AuditLogEntry[] = [
  { id: 'aud-1', actor: 'Super Admin', actorRole: 'Super Admin', action: 'Updated Platinum Plan yearly pricing to ₹4,000', entity: 'Plan: Platinum', ip: '103.241.18.42', time: 'Today, 09:42 AM', severity: 'info' },
  { id: 'aud-2', actor: 'Super Admin', actorRole: 'Super Admin', action: 'Approved & verified listing Kesar Courtyard Kitchen', entity: 'Listing: lst-1', ip: '103.241.18.42', time: 'Today, 08:15 AM', severity: 'info' },
  { id: 'aud-3', actor: 'Moderation Desk', actorRole: 'Admin', action: 'Flagged review rev-19 for tone verification', entity: 'Review: rev-19', ip: '103.241.18.45', time: 'Yesterday, 06:30 PM', severity: 'warning' },
  { id: 'aud-4', actor: 'Super Admin', actorRole: 'Super Admin', action: 'Suspended user account Riya Chatterjee', entity: 'User: usr-6', ip: '103.241.18.42', time: 'Nov 30, 03:18 PM', severity: 'critical' },
  { id: 'aud-5', actor: 'Super Admin', actorRole: 'Super Admin', action: 'Published Winter Artisan Bazaar banner to Home Slider', entity: 'Banner: hero-2', ip: '103.241.18.42', time: 'Nov 29, 11:05 AM', severity: 'info' },
];

export const INITIAL_MARQUEE: MarqueeEntry[] = [
  { id: 'mq-1', text: 'Winter Courtyard Dining Fest in Ahmedabad — Flat 25% off at Kesar Courtyard Kitchen (Code: KESAR25)', link: '/offers', badge: 'Featured Offer', active: true, schedule: 'Dec 1 – Dec 20', order: 1 },
  { id: 'mq-2', text: 'Zero listing fee to get started — Put your local business on BizPot in under 3 minutes', link: '/add-listing', badge: 'For Vendors', active: true, schedule: 'Always On', order: 2 },
  { id: 'mq-3', text: 'Kalakriti Winter Artisan Bazaar returns to Jaipur on Dec 14 — Free Entry for Families', link: '/events', badge: 'Live Event', active: true, schedule: 'Dec 1 – Dec 14', order: 3 },
  { id: 'mq-4', text: 'Gold & Platinum Annual Plans now save up to 77% — Unlock full customer leads & verified badge', link: '/pricing', badge: 'Vendor Deal', active: true, schedule: 'Dec 1 – Dec 31', order: 4 },
];

export const INITIAL_HERO_SLIDES: HeroSlide[] = [
  {
    id: 'hero-1',
    kicker: 'Food & Dining Spotlight',
    title: 'Sunlit courtyards & heirloom flavors right around the corner',
    subtitle: 'Explore top-rated neighborhood kitchens, artisanal bakeries, and verified family dining across India.',
    ctaLabel: 'Explore Restaurants',
    ctaLink: '/categories/restaurants',
    image: MEDIA.dining,
    cityTag: 'Ahmedabad · Vadodara · Calangute',
    active: true,
    order: 1,
  },
  {
    id: 'hero-2',
    kicker: 'Wellness & Calm Spaces',
    title: 'Restore your rhythm at verified Ayurvedic sanctuaries',
    subtitle: 'Discover serene spas, holistic clinics, and boutique yoga studios trusted by real local reviews.',
    ctaLabel: 'Browse Wellness',
    ctaLink: '/categories/beauty',
    image: MEDIA.wellness,
    cityTag: 'Navrangpura · Gandhinagar · Mumbai',
    active: true,
    order: 2,
  },
  {
    id: 'hero-3',
    kicker: 'Neighborhood Events & Craft',
    title: 'Weekend artisan bazaars, live music & workshops near you',
    subtitle: 'Never miss a courtyard market, founder meetup, or handloom pop-up happening in your city.',
    ctaLabel: 'See Local Events',
    ctaLink: '/events',
    image: MEDIA.localEvent,
    cityTag: 'Jaipur · Ahmedabad · Vadodara',
    active: true,
    order: 3,
  },
];

export const INITIAL_SAVED_ALERTS: SavedSearchAlert[] = [
  { id: 'al-1', name: 'Verified Cafes in Ahmedabad', query: 'courtyard', city: 'Ahmedabad', category: 'Restaurants', frequency: 'Weekly', active: true, createdDate: '2026-11-18' },
  { id: 'al-2', name: 'Remote React Jobs in Gujarat', query: 'React', city: 'Gandhinagar', category: 'Tech & IT', frequency: 'Instant', active: true, createdDate: '2026-11-24' },
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  { id: 'nt-1', title: 'New customer inquiry received', message: 'Aarav Kulkarni inquired about Anniversary Chef Table for 10 Guests.', time: '12 mins ago', read: false, type: 'inquiry', audience: 'vendor' },
  { id: 'nt-2', title: 'New job application', message: 'Priya Trivedi applied for Guest Experience & Floor Manager.', time: '1 hr ago', read: false, type: 'job', audience: 'vendor' },
  { id: 'nt-3', title: 'Vendor replied to your inquiry', message: 'Prana Ayurvedic Sanctuary confirmed your Sunday 10:00 AM slot.', time: '2 hrs ago', read: false, type: 'inquiry', audience: 'user' },
  { id: 'nt-4', title: 'Interview scheduled', message: 'Verge Digital Studio moved your Frontend Engineer application to Interview Scheduled.', time: 'Yesterday', read: true, type: 'job', audience: 'user' },
  { id: 'nt-5', title: 'Pending listing approval', message: 'SparkClean Eco Home Pros in Ahmedabad awaits moderation review.', time: '25 mins ago', read: false, type: 'system', audience: 'admin' },
  { id: 'nt-6', title: 'Unsubscribed vendor lead captured', message: 'Kaari Handloom Collective received a bulk inquiry visible in Admin Inquiries.', time: '3 hrs ago', read: false, type: 'inquiry', audience: 'admin' },
];

export const INITIAL_TESTIMONIALS: TestimonialItem[] = [
  { id: 'tst-1', name: 'Rohan Mehta', role: 'Founder & Head Chef', organization: 'Kesar Courtyard Kitchen', city: 'Ahmedabad', rating: 5, quote: 'Switching to BizPot Gold doubled our private dining inquiries in six weeks. Every lead arrives with clear guest expectations and verified contact details.', outcome: '+118% direct table inquiries in 60 days', initials: 'RM' },
  { id: 'tst-2', name: 'Meera Deshmukh', role: 'Wellness Director', organization: 'Prana Ayurvedic Sanctuary', city: 'Ahmedabad', rating: 5, quote: 'Our guests love browsing our service menu, reading unfiltered community reviews, and downloading our seasonal wellness brochure right from one clean profile.', outcome: '4.8★ across 140+ verified customer reviews', initials: 'MD' },
  { id: 'tst-3', name: 'Siddharth Joshi', role: 'Co-Founder', organization: 'Verge Digital Studio', city: 'Gandhinagar', rating: 5, quote: 'We hired two outstanding engineers through BizPot Jobs and met three enterprise clients via our featured studio listing. Best local ROI we have seen.', outcome: '2 full-time hires + 14 qualified B2B leads', initials: 'SJ' },
  { id: 'tst-4', name: 'Aarav Kulkarni', role: 'Local Explorer', organization: 'Neighborhood Member', city: 'Ahmedabad', rating: 5, quote: 'Instead of noisy ads and fake numbers, BizPot actually shows honest neighborhood reviews, real working hours, and genuine weekend offers.', outcome: 'Bookmarked 18 trusted neighborhood spots', initials: 'AK' },
];

export const INITIAL_FAQS: FaqItem[] = [
  { id: 'faq-1', category: 'General', question: 'Is BizPot free for shoppers and local residents?', answer: 'Yes! Browsing listings, reading every customer review, comparing businesses, bookmarking favorites, sending inquiries, and applying for local jobs is 100% free for users.' },
  { id: 'faq-2', category: 'Users', question: 'Why do I need to sign in to view phone numbers or send an inquiry?', answer: 'Signing in keeps local business owners safe from spam bots and lets us sync your bookmarks, track vendor replies, and keep your job applications organized in one personal dashboard.' },
  { id: 'faq-3', category: 'Vendors', question: 'How do I list my business on BizPot?', answer: 'Click "Add Listing" or register a Vendor account. Add your business details, working hours, services, products, jobs, or events. Your public listing goes live right after quick verification.' },
  { id: 'faq-4', category: 'Plans & Billing', question: 'What happens when a vendor does not have an active subscription plan?', answer: 'Free vendors still appear in search and receive real-time count alerts when customers inquire, apply, or review. Upgrading to Gold or Platinum unlocks full customer contact details, resume downloads, brochure sharing, and direct replies.' },
  { id: 'faq-5', category: 'Plans & Billing', question: 'Can I switch billing duration or upgrade from Gold to Platinum later?', answer: 'Absolutely. You can upgrade anytime from your Vendor Dashboard under Subscription & Billing, and save up to 77% when choosing yearly plans.' },
  { id: 'faq-6', category: 'General', question: 'How does BizPot verify local businesses?', answer: 'Our team verifies business address, GST/registration documents, and active phone numbers before awarding the green Verified badge.' },
];

export const INITIAL_CMS_PAGES: Record<CmsPageContent['slug'], CmsPageContent> = {
  about: {
    slug: 'about',
    title: 'About BizPot',
    subtitle: 'Connecting Indian neighborhoods with trustworthy local businesses, makers, and opportunities.',
    updatedAt: 'December 2026',
    sections: [
      { id: 'mission', heading: 'Our Neighborhood Mission', body: 'Every great Indian city is powered by independent restaurants, family clinics, handloom boutiques, neighborhood technicians, and creative studios. BizPot brings them together in a warm, transparent marketplace where real reviews and verified profiles replace noisy ad clutter.' },
      { id: 'for-shoppers', heading: 'Built for Everyday Discovery', body: 'Whether you are searching for a Sunday brunch courtyard in Ahmedabad, a handloom atelier in Vadodara, a remote tech role in Gandhinagar, or a sunset kayak trail in Calangute, BizPot puts services, products, offers, jobs, and events under one intuitive roof.' },
      { id: 'for-vendors', heading: 'Fair Growth for Local Vendors', body: 'We design vendor tools that feel effortless: publish your catalog, post open roles, host neighborhood events, and turn local discovery into loyal repeat customers without needing a tech team.' },
      { id: 'team', heading: 'Crafted in Ahmedabad', body: 'BizPot is developed and maintained by TechnoAdviser from our headquarters at Titanium Business Park, Makarba, Ahmedabad, serving neighborhoods across Gujarat and India.' },
    ],
  },
  terms: {
    slug: 'terms',
    title: 'Terms & Conditions',
    subtitle: 'Clear, plain-language guidelines for using BizPot as a visitor, member, or vendor.',
    updatedAt: 'December 2026',
    sections: [
      { id: 'acceptance', heading: '1. Using BizPot', body: 'By accessing BizPot, you agree to provide accurate information when creating an account, posting reviews, or listing a business. You must be at least 18 years old to register a vendor profile.' },
      { id: 'listings', heading: '2. Vendor Listings & Accuracy', body: 'Vendors are responsible for keeping working hours, pricing in INR, job openings, and offer terms accurate. BizPot reserves the right to pause listings that receive verified reports of misleading details.' },
      { id: 'reviews', heading: '3. Honest Community Reviews', body: 'All customer reviews are publicly visible to help neighbors make informed choices. Reviews must reflect genuine first-hand experiences and remain respectful.' },
      { id: 'subscriptions', heading: '4. Vendor Subscriptions & Plans', body: 'Paid plans (Gold, Platinum, and custom admin tiers) unlock full customer inquiry details, job application resumes, brochure downloads, and featured placements for the selected billing cycle.' },
    ],
  },
  privacy: {
    slug: 'privacy',
    title: 'Privacy Policy',
    subtitle: 'How BizPot protects your personal details, inquiries, and browsing preferences.',
    updatedAt: 'December 2026',
    sections: [
      { id: 'collection', heading: '1. Information We Collect', body: 'We collect only the details needed to deliver neighborhood discovery: your selected city, account profile (name, email, phone), saved bookmarks, inquiries you choose to send, and job applications you submit.' },
      { id: 'contact-gating', heading: '2. Contact Privacy & Spam Protection', body: 'Vendor phone numbers, email addresses, and WhatsApp links are visible only to signed-in members to protect local businesses from automated scraping and spam.' },
      { id: 'lead-access', heading: '3. Inquiry & Resume Visibility', body: 'Customer inquiries and job applications are shared strictly with the specific vendor you contacted (when on an active verified plan) and authorized platform administrators for quality assurance.' },
      { id: 'controls', heading: '4. Your Data Controls', body: 'You may edit your profile, manage saved search alerts, update notification preferences, or delete your account anytime from your User Dashboard settings.' },
    ],
  },
  'cookie-policy': {
    slug: 'cookie-policy',
    title: 'Cookie Policy',
    subtitle: 'Understanding the lightweight cookies that remember your city, bookmarks, and preferences.',
    updatedAt: 'December 2026',
    sections: [
      { id: 'what-are-cookies', heading: '1. What Cookies Do on BizPot', body: 'Cookies are small text files stored in your browser that keep your selected city, recently viewed listings, and session preferences intact across page reloads.' },
      { id: 'essential', heading: '2. Essential Functional Cookies', body: 'Required for navigation, security validation, form state, and remembering your cookie consent choice.' },
      { id: 'preferences', heading: '3. Personalization Cookies', body: 'Help prioritize local listings in your chosen city (such as Ahmedabad, Vadodara, or Calangute) and show relevant nearby events.' },
      { id: 'manage', heading: '4. Managing Preferences', body: 'You can accept, customize, or clear browser cookies anytime via your browser settings or the BizPot cookie banner.' },
    ],
  },
};

export const ADMIN_ANALYTICS_SERIES = [
  { month: 'Jul', revenue: 42000, signups: 140, inquiries: 310, views: 8400 },
  { month: 'Aug', revenue: 54500, signups: 185, inquiries: 420, views: 11200 },
  { month: 'Sep', revenue: 61000, signups: 220, inquiries: 515, views: 14900 },
  { month: 'Oct', revenue: 78500, signups: 295, inquiries: 640, views: 18600 },
  { month: 'Nov', revenue: 92400, signups: 340, inquiries: 790, views: 23400 },
  { month: 'Dec', revenue: 114000, signups: 412, inquiries: 945, views: 28900 },
];

export const VENDOR_ANALYTICS_SERIES = [
  { day: 'Mon', views: 142, inquiries: 6, clicks: 38 },
  { day: 'Tue', views: 168, inquiries: 9, clicks: 45 },
  { day: 'Wed', views: 154, inquiries: 7, clicks: 41 },
  { day: 'Thu', views: 196, inquiries: 11, clicks: 54 },
  { day: 'Fri', views: 264, inquiries: 16, clicks: 79 },
  { day: 'Sat', views: 348, inquiries: 22, clicks: 108 },
  { day: 'Sun', views: 290, inquiries: 14, clicks: 86 },
];
