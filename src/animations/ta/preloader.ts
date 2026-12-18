import gsap from 'gsap';

/**
 * Cinematic 6-stage Preloader Timeline (~4.8s desktop / ~2.5s mobile):
 * 1. Center TechnoAdviser circular badge scales 0 -> 1 + dotted ring draws itself
 * 2. Staggered 9-item collage (6 icons + 3 portfolio previews) pops in around center
 * 3. Collage collapses back into center badge
 * 4. Pixel-mosaic block dissolve
 * 5. Full-screen #F26A1B orange wipe in & away
 * 6. Calls onComplete() to trigger Hero reveal & unlock scroll
 */
export function runPreloaderTimeline(
  root: HTMLElement,
  options: { isMobile: boolean; onComplete: () => void }
): gsap.core.Timeline {
  const { isMobile, onComplete } = options;
  const speed = isMobile ? 0.55 : 1;

  const badge = root.querySelector('[data-preloader-badge]');
  const ring = root.querySelector<SVGCircleElement>('[data-preloader-ring]');
  const cards = root.querySelectorAll('[data-preloader-card]');
  const mosaicBlocks = root.querySelectorAll('[data-mosaic-block]');
  const wipePanel = root.querySelector('[data-preloader-wipe]');

  const tl = gsap.timeline({
    onComplete: () => {
      onComplete();
    },
  });

  // 1. Center badge pop-in + dotted ring stroke draw
  if (badge) {
    tl.fromTo(
      badge,
      { scale: 0, opacity: 0 },
      { scale: 1, opacity: 1, duration: 0.65 * speed, ease: 'back.out(1.7)' }
    );
  }

  if (ring) {
    const len = ring.getTotalLength ? ring.getTotalLength() : 520;
    gsap.set(ring, { strokeDasharray: len, strokeDashoffset: len });
    tl.to(
      ring,
      { strokeDashoffset: 0, duration: 0.9 * speed, ease: 'power2.out' },
      '<+0.15'
    );
  }

  // 2. Staggered pop-in collage around center
  if (cards.length) {
    tl.fromTo(
      cards,
      { scale: 0.6, y: 40, rotation: -8, opacity: 0 },
      {
        scale: 1,
        y: 0,
        rotation: 0,
        opacity: 1,
        duration: 0.55 * speed,
        stagger: 0.1 * speed,
        ease: 'expo.out',
      },
      '-=0.35'
    );
  }

  // Brief hold so viewer sees the balanced collage
  tl.to({}, { duration: 0.45 * speed });

  // 3. Collapse all collage cards back into the center badge
  if (cards.length) {
    tl.to(cards, {
      x: 0,
      y: 0,
      left: '50%',
      top: '50%',
      xPercent: -50,
      yPercent: -50,
      scale: 0.15,
      opacity: 0,
      rotation: 12,
      duration: 0.65 * speed,
      stagger: { amount: 0.2 * speed, from: 'edges' },
      ease: 'power4.inOut',
    });
  }

  if (badge) {
    tl.to(badge, { scale: 1.15, duration: 0.2 * speed, ease: 'power2.out' }, '-=0.2');
  }

  // 4. Pixel-mosaic glitch block dissolve
  if (mosaicBlocks.length) {
    tl.to(
      mosaicBlocks,
      {
        opacity: 1,
        scale: 1,
        duration: 0.18 * speed,
        stagger: { amount: 0.35 * speed, from: 'random' },
        ease: 'power2.in',
      },
      '-=0.1'
    );
  }

  // 5. Full-screen #F26A1B orange color wipe in from bottom, then up & away
  if (wipePanel) {
    tl.fromTo(
      wipePanel,
      { clipPath: 'inset(100% 0% 0% 0%)' },
      { clipPath: 'inset(0% 0% 0% 0%)', duration: 0.45 * speed, ease: 'power4.inOut' }
    ).to(wipePanel, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.45 * speed,
      ease: 'power4.inOut',
      onStart: () => {
        // Hide underlying cream preloader & mosaic as orange wipe lifts
        gsap.set(root.querySelector('[data-preloader-stage]'), { opacity: 0 });
      },
    });
  }

  tl.set(root, { display: 'none' });

  return tl;
}
