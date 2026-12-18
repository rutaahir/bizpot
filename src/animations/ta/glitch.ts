import gsap from 'gsap';

/**
 * EFFECT 6: Pixel-Mosaic Glitch Transition (Scroll-Scrubbed)
 * Starts hidden, rises smoothly with #F26A1B, triggers random mosaic
 * blocks + horizontal slice + RGB split, then peels away cleanly to reveal Footer.
 */
export function buildGlitchWipe(
  tl: gsap.core.Timeline,
  container: Element,
  options: { isMobile: boolean; startAt?: gsap.Position }
) {
  const { isMobile, startAt = '>' } = options;
  const wipeEl = container.querySelector('[data-glitch-wipe]');
  const blocks = container.querySelectorAll('[data-glitch-block]');
  const sliceRows = container.querySelectorAll('[data-glitch-slice]');
  const rgbLayer = container.querySelector('[data-glitch-rgb]');

  if (!wipeEl) return;

  gsap.set(wipeEl, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 });

  // 1. Orange curtain rises from bottom to full screen
  tl.to(
    wipeEl,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.42,
      ease: 'power3.inOut',
    },
    startAt
  );

  // 2. Horizontal slice displacement + RGB split
  if (sliceRows.length) {
    tl.to(
      sliceRows,
      {
        x: (i) => (i % 2 === 0 ? 22 : -26),
        duration: 0.16,
        stagger: 0.03,
        ease: 'steps(2)',
      },
      '<+0.12'
    ).to(sliceRows, { x: 0, duration: 0.14 });
  }

  if (rgbLayer && !isMobile) {
    tl.fromTo(
      rgbLayer,
      { opacity: 0, x: -10 },
      { opacity: 0.7, x: 10, duration: 0.16, ease: 'steps(3)' },
      '<'
    ).to(rgbLayer, { opacity: 0, x: 0, duration: 0.14 });
  }

  // 3. Random-staggered pixel-mosaic blocks (desktop)
  if (blocks.length && !isMobile) {
    tl.fromTo(
      blocks,
      { opacity: 0, scale: 0.78 },
      {
        opacity: 1,
        scale: 1,
        duration: 0.24,
        stagger: { amount: 0.28, from: 'random' },
        ease: 'power2.inOut',
      },
      '<-0.04'
    ).to(blocks, {
      opacity: 0,
      scale: 0.55,
      duration: 0.22,
      stagger: { amount: 0.24, from: 'random' },
      ease: 'power2.out',
    });
  }

  // 4. Peel away upward and hide cleanly
  tl.to(wipeEl, {
    clipPath: 'inset(0% 0% 100% 0%)',
    duration: 0.42,
    ease: 'power3.inOut',
  }).set(wipeEl, { opacity: 0 });
}
