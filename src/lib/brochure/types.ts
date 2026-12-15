export type BrochureTemplateId = 'royal-heritage' | 'modern-minimal' | 'vibrant-bold';

export type BrochurePlanTier = 'free' | 'silver' | 'gold' | 'platinum';

export type BrochurePageSize = 'A4' | 'A5' | 'DL';

export type BrochureLanguage = 'en' | 'hi' | 'gu';

export type BrochureFontPairingId = 'heritage' | 'editorial' | 'modern';

export type BrochureSectionKey =
  | 'cover'
  | 'about'
  | 'highlights'
  | 'services'
  | 'products'
  | 'offers'
  | 'gallery'
  | 'testimonials'
  | 'awards'
  | 'team'
  | 'events'
  | 'contact'
  | 'closing';

export interface BrochureSectionConfig {
  key: BrochureSectionKey;
  label: string;
  enabled: boolean;
}

export interface BrochureTheme {
  templateId: BrochureTemplateId;
  primaryColor: string;
  accentColor: string;
  fontPairing: BrochureFontPairingId;
  pageSize: BrochurePageSize;
  showPageNumbers: boolean;
  showBleedMarks: boolean;
  colorMode: 'rgb' | 'print';
  language: BrochureLanguage;
  removeBizpotBranding: boolean;
}

export interface BrochureCoreValue {
  id: string;
  icon: string;
  title: string;
  text: string;
}

export interface BrochureHighlight {
  id: string;
  icon: string;
  title: string;
  text: string;
}

export interface BrochureStat {
  id: string;
  value: string;
  label: string;
}

export interface BrochureServiceEntry {
  id: string;
  title: string;
  description: string;
  price?: number;
  image?: string;
  popular?: boolean;
}

export interface BrochureProductEntry {
  id: string;
  title: string;
  description: string;
  price?: number;
  category?: string;
  image?: string;
}

export interface BrochureOfferEntry {
  id: string;
  title: string;
  discount: string;
  validity: string;
  terms: string;
  code: string;
}

export interface BrochureGalleryEntry {
  id: string;
  url: string;
  caption: string;
  isHero?: boolean;
}

export interface BrochureTestimonialEntry {
  id: string;
  name: string;
  rating: number;
  text: string;
  date?: string;
}

export interface BrochureAwardEntry {
  id: string;
  name: string;
  issuer: string;
  year: string;
  image?: string;
}

export interface BrochureClientEntry {
  id: string;
  name: string;
  logo?: string;
}

export interface BrochureTeamMember {
  id: string;
  name: string;
  role: string;
  photo?: string;
}

export interface BrochureEventEntry {
  id: string;
  title: string;
  date: string;
  time: string;
  venue: string;
  price: number;
  image?: string;
}

export interface BrochureWorkingHour {
  day: string;
  open: string;
  close: string;
  closed: boolean;
}

export interface BrochureOverrides {
  cover: {
    logoUrl: string;
    heroImage: string;
    businessName: string;
    tagline: string;
    category: string;
    establishedYear: string;
    editionLabel: string;
    priceTier: string;
  };
  about: {
    headline: string;
    story: string;
    ownerName: string;
    ownerDesignation: string;
    ownerPhoto: string;
    ownerQuote: string;
    mission: string;
    vision: string;
    values: BrochureCoreValue[];
  };
  highlights: {
    items: BrochureHighlight[];
    stats: BrochureStat[];
  };
  services: BrochureServiceEntry[];
  products: BrochureProductEntry[];
  offers: BrochureOfferEntry[];
  gallery: BrochureGalleryEntry[];
  testimonials: {
    selectedIds: string[];
    items: BrochureTestimonialEntry[];
    avgRating: number;
  };
  awards: {
    items: BrochureAwardEntry[];
    clients: BrochureClientEntry[];
  };
  team: BrochureTeamMember[];
  events: BrochureEventEntry[];
  contact: {
    address: string;
    phone: string;
    phone2: string;
    whatsapp: string;
    email: string;
    website: string;
    instagram: string;
    facebook: string;
    linkedin: string;
    youtube: string;
    mapUrl: string;
    qrUrl: string;
    workingHours: BrochureWorkingHour[];
    amenities: string[];
  };
  closing: {
    ctaHeadline: string;
    ctaSubtext: string;
    ctaActionLabel: string;
    footerNote: string;
  };
}

export interface BrochureHistoryEntry {
  id: string;
  date: string;
  templateId: string;
  templateName: string;
  format: string;
  filename: string;
  shareUrl: string;
}

export interface BrochureDocumentRecord {
  id?: string;
  vendorId: string;
  listingId?: string;
  slug: string;
  templateId: BrochureTemplateId;
  theme: BrochureTheme;
  sectionsOrder: BrochureSectionConfig[];
  overrides: BrochureOverrides;
  status: 'draft' | 'published';
  generationHistory: BrochureHistoryEntry[];
  pdfGenerationCount?: number;
  lastGeneratedAt?: string | null;
  updatedAt?: string;
}
