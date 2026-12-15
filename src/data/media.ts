export const BIZPOT_LOGO = '/images/bizpot-logo.png?v=3';

export const MEDIA = {
  dining: '/images/food-dining-lounge.jpg',
  diningBurger: '/images/hero-food-burger.jpg',
  diningBiryani: '/images/food-indian-biryani.jpg',
  wellness: '/images/lifestyle-modern-interior.jpg',
  citySkyline: '/images/media-skyline.jpg',
  boutique: '/images/lifestyle-boutique-space.jpg',
  shopping: '/images/hero-shopping-woman.jpg',
  techStudio: '/images/media-tech-studio.jpg',
  localEvent: '/images/media-local-event.jpg',
} as const;

export const CATEGORY_IMAGE_MAP: Record<string, string> = {
  'cat-restaurants': MEDIA.dining,
  'cat-beauty': MEDIA.wellness,
  'cat-health': MEDIA.wellness,
  'cat-real-estate': MEDIA.citySkyline,
  'cat-tech': MEDIA.techStudio,
  'cat-shopping': MEDIA.shopping,
  'cat-events': MEDIA.localEvent,
  'cat-education': MEDIA.techStudio,
  'cat-travel': MEDIA.citySkyline,
  'cat-home-services': MEDIA.boutique,
  'cat-automotive': '/images/cat-automotive.png',
  'cat-professional': MEDIA.techStudio,
};

export const GALLERY_SETS: string[][] = [
  [MEDIA.dining, MEDIA.diningBurger, MEDIA.diningBiryani, MEDIA.boutique],
  [MEDIA.wellness, MEDIA.shopping, MEDIA.boutique, MEDIA.citySkyline],
  [MEDIA.techStudio, MEDIA.citySkyline, MEDIA.boutique, MEDIA.localEvent],
  [MEDIA.shopping, MEDIA.dining, MEDIA.wellness, MEDIA.localEvent],
  [MEDIA.localEvent, MEDIA.diningBiryani, MEDIA.citySkyline, MEDIA.boutique],
  [MEDIA.citySkyline, MEDIA.techStudio, MEDIA.wellness, MEDIA.dining],
];
