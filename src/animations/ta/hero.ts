import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { buildCollageSequence } from './collage';

gsap.registerPlugin(ScrollTrigger);

/**
 * EFFECT 1: Pinned Hero -> Shrink to Center + Collage Build-Up + Color Wipe
 */
export function initHeroScrollSequence(scope: HTMLElement, isMobile: boolean) {
  const hero = scope.querySelector<HTMLElement>('#ta-hero');
  const navbar = scope.querySelector<HTMLElement>('[data-ta-navbar]');
  if (!hero) return;

  if (navbar) {
    ScrollTrigger.create({
      start: 'top top',
      end: 'max',
      onUpdate: (self) => {
        if (self.scroll() < 80) {
          gsap.to(navbar, { yPercent: 0, duration: 0.25, ease: 'power2.out' });
          return;
        }
        if (self.direction === 1) {
          gsap.to(navbar, { yPercent: -100, duration: 0.3, ease: 'power2.in' });
        } else if (self.direction === -1) {
          gsap.to(navbar, { yPercent: 0, duration: 0.3, ease: 'power2.out' });
        }
      },
    });
  }

  const giantWord = hero.querySelector('[data-hero-giant-word]');
  const leftCopy = hero.querySelector('[data-hero-left]');
  const visualCard = hero.querySelector('[data-hero-visual]');

  const tl = gsap.timeline({
    scrollTrigger: {
      trigger: hero,
      start: 'top top',
      end: isMobile ? '+=90%' : '+=120%',
      scrub: 0.9,
      pin: true,
      anticipatePin: 1,
      invalidateOnRefresh: true,
    },
  });

  tl.addLabel('shrink');

  tl.to(
    hero,
    {
      backgroundColor: '#FFF6EE',
      duration: 0.55,
      ease: 'none',
    },
    'shrink'
  );

  if (giantWord) {
    tl.to(
      giantWord,
      {
        yPercent: -40,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
      },
      'shrink'
    );
  }

  if (leftCopy) {
    tl.to(
      leftCopy,
      {
        xPercent: -110,
        opacity: 0,
        duration: 0.5,
        ease: 'power2.in',
      },
      'shrink'
    );
  }

  if (visualCard) {
    tl.to(
      visualCard,
      {
        scale: isMobile ? 1.0 : 1.15,
        x: () => {
          if (isMobile) return 0;
          const rect = (visualCard as HTMLElement).getBoundingClientRect();
          return window.innerWidth / 2 - (rect.left + rect.width / 2);
        },
        duration: 0.6,
        ease: 'power2.inOut',
      },
      'shrink'
    );
  }

  buildCollageSequence(tl, hero, {
    startAt: 0.45,
    holdDuration: isMobile ? 0.25 : 0.4,
    exitAtEnd: false,
    distance: 110,
    stagger: 0.06,
  });
}
