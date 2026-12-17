import type {
  Category,
  EventItem,
  Listing,
  OfferItem,
  ProductItem,
  ReviewItem,
  ServiceItem,
} from '../../data/types';
import { DEFAULT_SECTIONS_ORDER } from './config';
import type { BrochureDocumentRecord, BrochureOverrides, BrochureTheme } from './types';
import { getCompanyPath } from '../../utils/bizpotRules';

export const DEFAULT_BROCHURE_THEME: BrochureTheme = {
  templateId: 'royal-heritage',
  primaryColor: '#1E2A5E',
  accentColor: '#C99A2E',
  fontPairing: 'heritage',
  pageSize: 'A4',
  showPageNumbers: true,
  showBleedMarks: false,
  colorMode: 'rgb',
  language: 'en',
  removeBizpotBranding: false,
};

export function buildOverridesFromProfile(params: {
  listing?: Listing;
  category?: Category;
  services: ServiceItem[];
  products: ProductItem[];
  offers: OfferItem[];
  reviews: ReviewItem[];
  events: EventItem[];
}): BrochureOverrides {
  const { listing, category, services, products, offers, reviews, events } = params;
  const origin = typeof window !== 'undefined' ? window.location.origin : 'https://bizpot.in';
  const publicUrl = listing ? `${origin}${getCompanyPath(listing)}` : origin;
  const socials = (listing?.socials || {}) as Record<string, string | undefined>;
  const mapQuery = encodeURIComponent(
    [listing?.name, listing?.address, listing?.area, listing?.city, 'India'].filter(Boolean).join(', ')
  );

  const selectedReviews = reviews.filter((r) => r.status !== 'hidden').slice(0, 4);
  const avgRating = selectedReviews.length
    ? Number((selectedReviews.reduce((s, r) => s + r.rating, 0) / selectedReviews.length).toFixed(1))
    : listing?.rating || 0;

  return {
    cover: {
      logoUrl: listing?.logoUrl || '',
      heroImage: listing?.coverImage || listing?.gallery?.[0] || '/images/food-dining-lounge.jpg',
      businessName: listing?.name || 'Your Business Name',
      tagline: listing?.tagline || 'One Platform. Endless Possibilities.',
      category: category?.name || 'Local Business',
      establishedYear: String(listing?.establishedYear || new Date().getFullYear()),
      editionLabel: `Brochure ${new Date().getFullYear()}`,
      priceTier: listing?.priceTier || '₹₹',
    },
    about: {
      headline: listing ? `The Story of ${listing.name}` : 'Our Story & Craft',
      story: (listing?.about || '').slice(0, 900),
      ownerName: '',
      ownerDesignation: 'Founder & Managing Director',
      ownerPhoto: '',
      ownerQuote: '',
      mission: '',
      vision: '',
      values: [
        { id: 'val-1', icon: 'award', title: 'Uncompromising Quality', text: 'Every detail crafted to exceed expectations.' },
        { id: 'val-2', icon: 'heart', title: 'Customer First', text: 'Warm, personal hospitality at every step.' },
      ],
    },
    highlights: {
      items: [
        { id: 'hl-1', icon: 'shield', title: 'Verified on BizPot', text: 'Trusted local business with verified contact details.' },
        { id: 'hl-2', icon: 'star', title: `${avgRating > 0 ? `${avgRating}★` : 'Top'} Rated`, text: 'Loved by customers across the neighborhood.' },
        { id: 'hl-3', icon: 'sparkles', title: 'Signature Experience', text: 'Curated offerings designed for lasting impressions.' },
        { id: 'hl-4', icon: 'clock', title: 'Reliable Service', text: 'Consistent quality and timely delivery every day.' },
      ],
      stats: [
        {
          id: 'st-1',
          value: listing?.establishedYear
            ? `${Math.max(1, new Date().getFullYear() - listing.establishedYear)}+`
            : '5+',
          label: 'Years of Excellence',
        },
        { id: 'st-2', value: `${Math.max(100, (listing?.reviewCount || 1) * 25)}+`, label: 'Happy Customers' },
        { id: 'st-3', value: `${services.length + products.length || 12}+`, label: 'Offerings' },
        { id: 'st-4', value: avgRating > 0 ? `${avgRating}` : '4.8', label: 'Average Rating' },
      ],
    },
    services: services.slice(0, 8).map((s, idx) => ({
      id: s.id,
      title: s.title,
      description: s.description,
      price: s.price,
      image: s.image,
      popular: idx === 0,
    })),
    products: products.slice(0, 12).map((p) => ({
      id: p.id,
      title: p.title,
      description: p.description,
      price: p.price,
      category: p.category,
      image: p.images?.[0] || '',
    })),
    offers: offers
      .filter((o) => o.active)
      .slice(0, 3)
      .map((o) => ({
        id: o.id,
        title: o.title,
        discount: o.badge || o.discountText,
        validity: o.validUntil,
        terms: o.subtitle || 'Valid on direct bookings & inquiries.',
        code: o.code,
      })),
    gallery: (listing?.gallery || []).slice(0, 12).map((url, idx) => ({
      id: `gal-${idx + 1}`,
      url,
      caption: `${listing?.name || 'Business'} Showcase ${idx + 1}`,
      isHero: idx === 0,
    })),
    testimonials: {
      selectedIds: selectedReviews.map((r) => r.id),
      items: selectedReviews.map((r) => ({
        id: r.id,
        name: r.userName,
        rating: r.rating,
        text: r.text || r.title,
        date: r.date,
      })),
      avgRating,
    },
    awards: {
      items: [],
      clients: [],
    },
    team: [],
    events: events.slice(0, 4).map((e) => ({
      id: e.id,
      title: e.title,
      date: e.date,
      time: e.time,
      venue: e.venue,
      price: e.price,
      image: e.image,
    })),
    contact: {
      address: listing?.address || `${listing?.area || ''}, ${listing?.city || ''}`.trim(),
      phone: listing?.phone || '',
      phone2: socials.phone2 || '',
      whatsapp: listing?.whatsapp || listing?.phone || '',
      email: listing?.email || '',
      website: listing?.website || '',
      instagram: socials.instagram || '',
      facebook: socials.facebook || '',
      linkedin: socials.linkedin || '',
      youtube: socials.youtube || '',
      mapUrl: `https://www.google.com/maps/search/?api=1&query=${mapQuery}`,
      qrUrl: publicUrl,
      workingHours: listing?.workingHours || [],
      amenities: listing?.amenities || [],
    },
    closing: {
      ctaHeadline: `Experience ${listing?.name || 'Us'} Today`,
      ctaSubtext: 'Scan the QR code to view live menus, offers, reviews, and send an instant inquiry on BizPot.',
      ctaActionLabel: 'Visit Our BizPot Page',
      footerNote: 'Thank you for choosing local excellence.',
    },
  };
}

export function createInitialBrochureDoc(params: {
  vendorId: string;
  listing?: Listing;
  category?: Category;
  services: ServiceItem[];
  products: ProductItem[];
  offers: OfferItem[];
  reviews: ReviewItem[];
  events: EventItem[];
  slug?: string;
}): BrochureDocumentRecord {
  const { vendorId, listing, slug } = params;
  return {
    vendorId,
    listingId: listing?.id,
    slug: slug || listing?.slug || vendorId,
    templateId: DEFAULT_BROCHURE_THEME.templateId,
    theme: { ...DEFAULT_BROCHURE_THEME },
    sectionsOrder: DEFAULT_SECTIONS_ORDER.map((s) => ({ ...s })),
    overrides: buildOverridesFromProfile(params),
    status: 'draft',
    generationHistory: [],
  };
}

export function computeCompletion(doc: BrochureDocumentRecord): {
  percent: number;
  missing: { key: string; label: string }[];
} {
  const o = doc.overrides;
  const checks: { key: string; label: string; done: boolean }[] = [
    { key: 'cover', label: 'Cover hero image & business name', done: Boolean(o.cover.heroImage && o.cover.businessName) },
    { key: 'cover', label: 'Business tagline', done: Boolean(o.cover.tagline.trim()) },
    { key: 'about', label: 'About Us story', done: o.about.story.trim().length >= 40 },
    { key: 'highlights', label: 'Key highlights (at least 2)', done: o.highlights.items.length >= 2 },
    { key: 'services', label: 'At least 1 service or product', done: o.services.length > 0 || o.products.length > 0 },
    { key: 'gallery', label: 'Gallery images (at least 2)', done: o.gallery.length >= 2 },
    { key: 'testimonials', label: 'Customer testimonials', done: o.testimonials.items.length > 0 },
    { key: 'contact', label: 'Phone & email contact info', done: Boolean(o.contact.phone && o.contact.email) },
    { key: 'contact', label: 'Street address', done: Boolean(o.contact.address.trim()) },
    { key: 'closing', label: 'Closing call-to-action', done: Boolean(o.closing.ctaHeadline.trim()) },
  ];
  const doneCount = checks.filter((c) => c.done).length;
  return {
    percent: Math.round((doneCount / checks.length) * 100),
    missing: checks.filter((c) => !c.done).map(({ key, label }) => ({ key, label })),
  };
}

/** Ensures WCAG-readable foreground text for a given hex color. */
export function getContrastText(hex: string): '#FFFFFF' | '#111827' {
  const clean = (hex || '#1E2A5E').replace('#', '');
  if (clean.length !== 6) return '#FFFFFF';
  const r = parseInt(clean.slice(0, 2), 16) / 255;
  const g = parseInt(clean.slice(2, 4), 16) / 255;
  const b = parseInt(clean.slice(4, 6), 16) / 255;
  const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
  return lum > 0.62 ? '#111827' : '#FFFFFF';
}

export function hexToRgba(hex: string, alpha: number): string {
  const clean = (hex || '#1E2A5E').replace('#', '');
  if (clean.length !== 6) return `rgba(30,42,94,${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${alpha})`;
}

export function safeExternalUrl(url: string): string {
  if (!url) return '';
  if (/^javascript:/i.test(url.trim())) return '';
  if (/^(https?:\/\/|\/)/i.test(url.trim())) return url.trim();
  return `https://${url.trim()}`;
}

export function sanitizeRichText(text: string): string {
  return (text || '')
    .replace(/<\s*script[^>]*>.*?<\s*\/\s*script\s*>/gi, '')
    .replace(/on\w+\s*=\s*["'][^"']*["']/gi, '');
}
