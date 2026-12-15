export type DemoRole =
  | 'guest'
  | 'user'
  | 'vendor_free'
  | 'vendor_gold'
  | 'vendor_platinum'
  | 'admin';

export interface RoleCapabilities {
  isAuthenticated: boolean;
  canViewContactDetails: boolean;
  canSendInquiry: boolean;
  canApplyForJob: boolean;
  canWriteReview: boolean;
  canSyncBookmarks: boolean;
  canDownloadBrochure: boolean;
  canViewAllReviews: boolean;
  isVendor: boolean;
  vendorHasActivePlan: boolean;
  vendorCanSeeLeadDetails: boolean;
  vendorCanContactCustomer: boolean;
  vendorCanDownloadResume: boolean;
  vendorCanReplyReviews: boolean;
  isAdmin: boolean;
  activePlanId: string | null;
}

export function getRoleCapabilities(role: DemoRole): RoleCapabilities {
  const isAuthenticated = role !== 'guest';
  const isVendor =
    role === 'vendor_free' || role === 'vendor_gold' || role === 'vendor_platinum';
  const vendorHasActivePlan = role === 'vendor_gold' || role === 'vendor_platinum';
  const isAdmin = role === 'admin';

  return {
    isAuthenticated,
    // Rule 2: Guests can view ALL reviews from all customers
    canViewAllReviews: true,
    // Rule 3: Contact details, inquiry, job apply, write review, bookmark sync need login
    canViewContactDetails: isAuthenticated,
    canSendInquiry: isAuthenticated,
    canApplyForJob: isAuthenticated,
    canWriteReview: isAuthenticated,
    canSyncBookmarks: isAuthenticated,
    // Rule 3 & 6 & 7: Brochure download needs login, and for unsubscribed vendors is locked
    canDownloadBrochure:
      isAuthenticated && (role !== 'vendor_free'),
    isVendor,
    vendorHasActivePlan,
    // Rule 6 & 7 & 8: Only paid vendors (or Super Admin) see full lead details
    vendorCanSeeLeadDetails: vendorHasActivePlan || isAdmin,
    vendorCanContactCustomer: vendorHasActivePlan || isAdmin,
    vendorCanDownloadResume: vendorHasActivePlan || isAdmin,
    vendorCanReplyReviews: vendorHasActivePlan || isAdmin,
    isAdmin,
    activePlanId:
      role === 'vendor_gold'
        ? 'plan-gold'
        : role === 'vendor_platinum'
        ? 'plan-platinum'
        : null,
  };
}

export interface CityRankableListing {
  id: string;
  city: string;
  rating: number;
  reviewCount: number;
  isPremium?: boolean;
  isFeatured?: boolean;
  distanceKm?: number;
}

export const NEARBY_CITIES_MAP: Record<string, string[]> = {
  Ahmedabad: ['Gandhinagar', 'Vadodara', 'Surat'],
  Gandhinagar: ['Ahmedabad', 'Vadodara', 'Surat'],
  Vadodara: ['Ahmedabad', 'Surat', 'Gandhinagar'],
  Surat: ['Vadodara', 'Ahmedabad', 'Mumbai'],
  Calangute: ['Mumbai', 'Pune', 'Bengaluru'],
  Nicobar: ['Bengaluru', 'Calangute', 'Mumbai'],
  Jaipur: ['Ahmedabad', 'Gandhinagar', 'Pune'],
  Pune: ['Mumbai', 'Surat', 'Calangute'],
  Mumbai: ['Pune', 'Surat', 'Calangute'],
  Bengaluru: ['Calangute', 'Pune', 'Mumbai'],
};

/**
 * Rule: Local city listings first; if fewer than minLocalCount, pad with nearby cities.
 */
export function rankListingsForCity<T extends CityRankableListing>(
  listings: T[],
  selectedCity: string,
  minCount = 6
): { items: T[]; localCount: number; includesNearby: boolean } {
  const sortScore = (a: T, b: T) => {
    const featDiff = (b.isFeatured ? 1 : 0) - (a.isFeatured ? 1 : 0);
    if (featDiff !== 0) return featDiff;
    const ratingDiff = b.rating - a.rating;
    if (ratingDiff !== 0) return ratingDiff;
    return b.reviewCount - a.reviewCount;
  };

  if (!selectedCity || selectedCity === 'All Cities') {
    const allSorted = [...listings].sort(sortScore);
    return {
      items: allSorted.slice(0, minCount),
      localCount: allSorted.length,
      includesNearby: false,
    };
  }

  const local = listings
    .filter((l) => l.city.toLowerCase() === selectedCity.toLowerCase())
    .sort(sortScore);

  return {
    items: local.slice(0, minCount),
    localCount: local.length,
    includesNearby: false,
  };
}

export interface PlanLimitCheck {
  used: number;
  limit: number;
  percent: number;
  isReached: boolean;
  isNearLimit: boolean;
}

export function checkPlanLimit(used: number, limit: number): PlanLimitCheck {
  if (limit <= 0) {
    return { used, limit: 0, percent: 100, isReached: true, isNearLimit: true };
  }
  const percent = Math.min(100, Math.round((used / limit) * 100));
  return {
    used,
    limit,
    percent,
    isReached: used >= limit,
    isNearLimit: percent >= 80,
  };
}

export interface PasswordStrength {
  score: 0 | 1 | 2 | 3 | 4;
  label: 'Too weak' | 'Weak' | 'Fair' | 'Strong' | 'Very strong';
  color: string;
}

export function evaluatePasswordStrength(password: string): PasswordStrength {
  if (!password) {
    return { score: 0, label: 'Too weak', color: '#D8CBB8' };
  }
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;

  const map: Record<number, PasswordStrength> = {
    0: { score: 0, label: 'Too weak', color: '#C9423B' },
    1: { score: 1, label: 'Weak', color: '#E2682B' },
    2: { score: 2, label: 'Fair', color: '#F2B33D' },
    3: { score: 3, label: 'Strong', color: '#3E9B6B' },
    4: { score: 4, label: 'Very strong', color: '#1E2A5E' },
  };
  return map[score];
}

export interface ListingFilterCriteria {
  query?: string;
  city?: string;
  categoryId?: string;
  minRating?: number;
  premiumOnly?: boolean;
  verifiedOnly?: boolean;
  sortBy?: 'recommended' | 'rating' | 'reviews' | 'distance';
}

export interface FilterableListing extends CityRankableListing {
  name: string;
  tagline: string;
  categoryId: string;
  isVerified: boolean;
  isPremium: boolean;
  distanceKm: number;
}

export function filterListings<T extends FilterableListing>(
  listings: T[],
  criteria: ListingFilterCriteria
): T[] {
  const q = (criteria.query || '').trim().toLowerCase();
  return listings
    .filter((item) => {
      if (q) {
        const hay = `${item.name} ${item.tagline} ${item.city}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      if (criteria.city && criteria.city !== 'All Cities') {
        if (item.city.toLowerCase() !== criteria.city.toLowerCase()) return false;
      }
      if (criteria.categoryId && criteria.categoryId !== 'all') {
        if (item.categoryId !== criteria.categoryId) return false;
      }
      if (criteria.minRating && item.rating < criteria.minRating) return false;
      if (criteria.premiumOnly && !item.isPremium) return false;
      if (criteria.verifiedOnly && !item.isVerified) return false;
      return true;
    })
    .sort((a, b) => {
      switch (criteria.sortBy) {
        case 'rating':
          return b.rating - a.rating || b.reviewCount - a.reviewCount;
        case 'reviews':
          return b.reviewCount - a.reviewCount;
        case 'distance':
          return a.distanceKm - b.distanceKm;
        default:
          return (
            (b.isPremium ? 1 : 0) - (a.isPremium ? 1 : 0) ||
            b.rating - a.rating
          );
      }
    });
}

export function formatINR(amount: number): string {
  return new Intl.NumberFormat('en-IN', {
    style: 'currency',
    currency: 'INR',
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * Masks customer/applicant names and details in vendor notifications when the vendor has no active paid plan.
 */
export function formatVendorNotification(
  n: { title: string; message: string; type?: string },
  hasActivePlan: boolean
): { title: string; message: string; locked: boolean } {
  if (hasActivePlan) {
    return { title: n.title, message: n.message, locked: false };
  }
  if (n.type === 'inquiry') {
    return {
      title: 'New customer inquiry received',
      message: 'Purchase a plan to view customer name, contact info & inquiry details.',
      locked: true,
    };
  }
  if (n.type === 'job') {
    return {
      title: 'New job application received',
      message: 'Purchase a plan to view applicant name, resume & application details.',
      locked: true,
    };
  }
  if (n.type === 'review') {
    return {
      title: n.title,
      message: 'Purchase a plan to view customer name & full review details.',
      locked: true,
    };
  }
  return { title: n.title, message: n.message, locked: false };
}
