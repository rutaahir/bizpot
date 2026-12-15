import type {
  BrochureFontPairingId,
  BrochurePlanTier,
  BrochureSectionConfig,
  BrochureTemplateId,
} from './types';

export interface BrochurePlanLimits {
  tier: BrochurePlanTier;
  label: string;
  allowedTemplates: BrochureTemplateId[];
  allowQrCode: boolean;
  allowCustomColors: boolean;
  allowMultiLanguage: boolean;
  allowRemoveBranding: boolean;
  allowBleedMarks: boolean;
  watermarkFree: boolean;
}

/**
 * Single configurable source of truth for Brochure Studio plan limits.
 * Change plan entitlements here (and mirror template restriction in backend views.py if needed).
 */
export const BROCHURE_PLAN_LIMITS: Record<BrochurePlanTier, BrochurePlanLimits> = {
  free: {
    tier: 'free',
    label: 'Free',
    allowedTemplates: [],
    allowQrCode: false,
    allowCustomColors: false,
    allowMultiLanguage: false,
    allowRemoveBranding: false,
    allowBleedMarks: false,
    watermarkFree: false,
  },
  silver: {
    tier: 'silver',
    label: 'Silver / Starter',
    allowedTemplates: ['royal-heritage'],
    allowQrCode: false,
    allowCustomColors: false,
    allowMultiLanguage: false,
    allowRemoveBranding: false,
    allowBleedMarks: false,
    watermarkFree: true,
  },
  gold: {
    tier: 'gold',
    label: 'Gold',
    allowedTemplates: ['royal-heritage', 'modern-minimal', 'vibrant-bold'],
    allowQrCode: true,
    allowCustomColors: true,
    allowMultiLanguage: false,
    allowRemoveBranding: false,
    allowBleedMarks: true,
    watermarkFree: true,
  },
  platinum: {
    tier: 'platinum',
    label: 'Platinum',
    allowedTemplates: ['royal-heritage', 'modern-minimal', 'vibrant-bold'],
    allowQrCode: true,
    allowCustomColors: true,
    allowMultiLanguage: true,
    allowRemoveBranding: true,
    allowBleedMarks: true,
    watermarkFree: true,
  },
};

export interface BrochureTemplateMeta {
  id: BrochureTemplateId;
  code: string;
  name: string;
  subtitle: string;
  bestFor: string;
  defaultPrimary: string;
  defaultAccent: string;
  defaultFontPairing: BrochureFontPairingId;
  swatch: [string, string, string];
}

export const BROCHURE_TEMPLATES: BrochureTemplateMeta[] = [
  {
    id: 'royal-heritage',
    code: 'T1',
    name: 'Royal Heritage',
    subtitle: 'Editorial luxury, navy & gold',
    bestFor: 'Restaurants, Hotels, Jewellery, Boutiques',
    defaultPrimary: '#1E2A5E',
    defaultAccent: '#C99A2E',
    defaultFontPairing: 'heritage',
    swatch: ['#1E2A5E', '#C99A2E', '#FDF8F0'],
  },
  {
    id: 'modern-minimal',
    code: 'T2',
    name: 'Modern Minimal',
    subtitle: '12-col Swiss grid & bold type',
    bestFor: 'Agencies, Clinics, Tech, Real Estate',
    defaultPrimary: '#111827',
    defaultAccent: '#E2682B',
    defaultFontPairing: 'editorial',
    swatch: ['#111827', '#E2682B', '#FFFFFF'],
  },
  {
    id: 'vibrant-bold',
    code: 'T3',
    name: 'Vibrant Bold',
    subtitle: 'Color-blocked & dynamic angles',
    bestFor: 'Gyms, Salons, Education, Events',
    defaultPrimary: '#E2682B',
    defaultAccent: '#1E2A5E',
    defaultFontPairing: 'modern',
    swatch: ['#E2682B', '#1E2A5E', '#FFF3E6'],
  },
];

export const FONT_PAIRINGS: Record<
  BrochureFontPairingId,
  { label: string; display: string; body: string }
> = {
  heritage: {
    label: 'Playfair Display + Poppins',
    display: "'Playfair Display', Georgia, serif",
    body: "'Poppins', 'Plus Jakarta Sans', sans-serif",
  },
  editorial: {
    label: 'Cormorant Garamond + Inter',
    display: "'Cormorant Garamond', Georgia, serif",
    body: "'Inter', 'Plus Jakarta Sans', sans-serif",
  },
  modern: {
    label: 'Sora + Plus Jakarta Sans',
    display: "'Sora', 'Plus Jakarta Sans', sans-serif",
    body: "'Plus Jakarta Sans', -apple-system, sans-serif",
  },
};

export const DEFAULT_SECTIONS_ORDER: BrochureSectionConfig[] = [
  { key: 'cover', label: 'Cover Page', enabled: true },
  { key: 'about', label: 'About Us & Founder', enabled: true },
  { key: 'highlights', label: 'Highlights & Stats', enabled: true },
  { key: 'services', label: 'Services', enabled: true },
  { key: 'products', label: 'Products / Catalog', enabled: true },
  { key: 'offers', label: 'Special Offers', enabled: true },
  { key: 'gallery', label: 'Gallery Mosaic', enabled: true },
  { key: 'testimonials', label: 'Testimonials', enabled: true },
  { key: 'awards', label: 'Awards & Clients', enabled: true },
  { key: 'team', label: 'Our Team', enabled: true },
  { key: 'events', label: 'Upcoming Events', enabled: true },
  { key: 'contact', label: 'Contact & Location', enabled: true },
  { key: 'closing', label: 'Closing CTA', enabled: true },
];

export const BROCHURE_LABELS: Record<'en' | 'hi' | 'gu', Record<string, string>> = {
  en: {
    about: 'About Us',
    highlights: 'Why Choose Us',
    services: 'Our Services',
    products: 'Signature Catalog',
    offers: 'Exclusive Offers',
    gallery: 'Visual Gallery',
    testimonials: 'Client Voices',
    awards: 'Awards & Partners',
    team: 'Meet the Team',
    events: 'Events & Happenings',
    contact: 'Visit & Connect',
    scanToBook: 'Scan to explore & book on BizPot',
  },
  hi: {
    about: 'हमारे बारे में',
    highlights: 'हमें क्यों चुनें',
    services: 'हमारी सेवाएँ',
    products: 'प्रमुख उत्पाद',
    offers: 'विशेष ऑफ़र',
    gallery: 'गैलरी',
    testimonials: 'ग्राहकों के विचार',
    awards: 'पुरस्कार और साझेदार',
    team: 'हमारी टीम',
    events: 'आगामी कार्यक्रम',
    contact: 'संपर्क और स्थान',
    scanToBook: 'BizPot पर देखने के लिए स्कैन करें',
  },
  gu: {
    about: 'અમારા વિશે',
    highlights: 'અમને શા માટે પસંદ કરો',
    services: 'અમારી સેવાઓ',
    products: 'અમારું કૅટલૉગ',
    offers: 'ખાસ ઑફર્સ',
    gallery: 'ગેલેરી',
    testimonials: 'ગ્રાહકોના પ્રતિભાવો',
    awards: 'પુરસ્કારો અને ભાગીદારો',
    team: 'અમારી ટીમ',
    events: 'આગામી ઇવેન્ટ્સ',
    contact: 'સંપર્ક અને સ્થળ',
    scanToBook: 'BizPot પર જોવા માટે સ્કેન કરો',
  },
};

export function resolvePlanTier(
  planSlugOrName?: string | null,
  demoRole?: string,
  hasActivePlan?: boolean
): BrochurePlanTier {
  const key = (planSlugOrName || '').toLowerCase();
  if (demoRole === 'admin' || demoRole === 'vendor_platinum' || key.includes('platinum')) {
    return 'platinum';
  }
  if (demoRole === 'vendor_gold' || key.includes('gold')) {
    return 'gold';
  }
  if (key.includes('silver') || key.includes('starter') || hasActivePlan) {
    return 'silver';
  }
  return 'free';
}
