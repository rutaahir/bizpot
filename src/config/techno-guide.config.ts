export interface TechGroup {
  group: string;
  items: { name: string; icon: 'code' | 'mobile' | 'shop' | 'cloud' | 'design' }[];
}

export interface VideoCaptionCue {
  at: number;
  text: string;
}

export interface TechnoGuideConfig {
  enabled: boolean;
  characterName: string;
  storageKey: string;
  muteStorageKey: string;
  videoSrc: string;
  durationSeconds: number;
  pointAtSeconds: number;
  captions: VideoCaptionCue[];
  timings: {
    loadDelayMs: number;
    hardFallbackMs: number;
    enterSec: number;
    exitSec: number;
  };
  companyName: string;
  phoneDisplay: string;
  phoneRaw: string;
  whatsappNumber: string;
  whatsappPrefill: string;
  email: string;
  workingHours: string;
  address: string;
  quoteHref: string;
  tooltip: string;
  technologies: TechGroup[];
  socials: {
    name: string;
    href: string;
    kind: 'linkedin' | 'facebook' | 'instagram' | 'x';
  }[];
}

export const TECHNO_GUIDE_CONFIG: TechnoGuideConfig = {
  enabled: true,
  characterName: 'Techno',
  storageKey: 'techno_video_seen',
  muteStorageKey: 'techno_guide_muted',
  videoSrc: '/mascot/techno-welcome.mp4',
  durationSeconds: 10.03,
  pointAtSeconds: 6.8,
  captions: [
    { at: 0.0, text: 'Welcome to TechnoAdviser!' },
    { at: 2.4, text: "I'm Techno, your digital guide." },
    { at: 5.0, text: 'Tap the button here to see our contact details!' },
  ],
  timings: {
    loadDelayMs: 1500,
    hardFallbackMs: 4000,
    enterSec: 0.7,
    exitSec: 0.6,
  },
  companyName: 'TechnoAdviser Technologies Pvt. Ltd.',
  phoneDisplay: '+91 84 9091 1781',
  phoneRaw: '+918490911781',
  whatsappNumber: '918490911781',
  whatsappPrefill: 'Hi TechnoAdviser, I need a quote',
  email: 'info@technoadviser.com',
  workingHours: 'Mon-Sat, 10:00 AM - 7:00 PM IST',
  address: '402, TechnoAdviser House, SG Highway, Ahmedabad, Gujarat 380054, India',
  quoteHref: '#ta-cta-band',
  tooltip: 'Need help? Talk to us',
  technologies: [
    {
      group: 'Web',
      items: [
        { name: 'HTML5', icon: 'code' },
        { name: 'CSS3', icon: 'code' },
        { name: 'JavaScript', icon: 'code' },
        { name: 'React', icon: 'code' },
        { name: 'Next.js', icon: 'code' },
        { name: 'Node.js', icon: 'code' },
        { name: 'PHP', icon: 'code' },
        { name: 'Laravel', icon: 'code' },
      ],
    },
    {
      group: 'Mobile',
      items: [
        { name: 'Flutter', icon: 'mobile' },
        { name: 'React Native', icon: 'mobile' },
        { name: 'Android', icon: 'mobile' },
        { name: 'iOS', icon: 'mobile' },
      ],
    },
    {
      group: 'CMS / E-commerce',
      items: [
        { name: 'WordPress', icon: 'shop' },
        { name: 'Shopify', icon: 'shop' },
        { name: 'WooCommerce', icon: 'shop' },
      ],
    },
    {
      group: 'Cloud',
      items: [
        { name: 'AWS', icon: 'cloud' },
        { name: 'Azure', icon: 'cloud' },
        { name: 'DigitalOcean', icon: 'cloud' },
      ],
    },
    {
      group: 'Design / Marketing',
      items: [
        { name: 'Figma', icon: 'design' },
        { name: 'UI/UX', icon: 'design' },
        { name: 'SEO', icon: 'design' },
        { name: 'Social Media', icon: 'design' },
      ],
    },
  ],
  socials: [
    { name: 'LinkedIn', href: 'https://www.linkedin.com', kind: 'linkedin' },
    { name: 'Facebook', href: 'https://www.facebook.com', kind: 'facebook' },
    { name: 'Instagram', href: 'https://www.instagram.com', kind: 'instagram' },
    { name: 'X', href: 'https://x.com', kind: 'x' },
  ],
};
