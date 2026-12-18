import gsap from 'gsap';

function getOffsetForDirection(from: string, distance = 115) {
  switch (from) {
    case 'left':
      return { xPercent: -distance, yPercent: 0, rotate: -6 };
    case 'right':
      return { xPercent: distance, yPercent: 0, rotate: 6 };
    case 'top':
      return { xPercent: 0, yPercent: -distance, rotate: -4 };
    case 'bottom':
      return { xPercent: 0, yPercent: distance, rotate: 4 };
    case 'top-left':
      return { xPercent: -distance, yPercent: -distance * 0.65, rotate: -8 };
    case 'top-right':
      return { xPercent: distance, yPercent: -distance * 0.65, rotate: 8 };
    case 'bottom-left':
      return { xPercent: -distance, yPercent: distance * 0.65, rotate: -8 };
    case 'bottom-right':
    default:
      return { xPercent: distance, yPercent: distance * 0.65, rotate: 8 };
  }
}

/**
 * EFFECT 2: Reusable Collage Build-Up (Edge Slide-In Grid)
 * Reads `data-anim="collage-card"` and `data-from="left|right|top|bottom|..."`
 */
export function buildCollageSequence(
  tl: gsap.core.Timeline,
  container: Element,
  options: {
    startAt?: number;
    holdDuration?: number;
    exitAtEnd?: boolean;
    distance?: number;
    stagger?: number;
  } = {}
) {
  const {
    startAt = 0.2,
    holdDuration = 0.45,
    exitAtEnd = true,
    distance = 115,
    stagger = 0.055,
  } = options;

  const cards = Array.from(
    container.querySelectorAll<HTMLElement>('[data-anim="collage-card"]')
  );

  if (!cards.length) return;

  cards.forEach((card) => {
    const dir = card.getAttribute('data-from') || 'bottom';
    const off = getOffsetForDirection(dir, distance);
    gsap.set(card, {
      xPercent: off.xPercent,
      yPercent: off.yPercent,
      rotation: off.rotate,
      scale: 0.78,
      opacity: 0,
    });
  });

  tl.to(
    cards,
    {
      xPercent: 0,
      yPercent: 0,
      rotation: 0,
      scale: 1,
      opacity: 1,
      duration: 0.55,
      stagger,
      ease: 'power3.out',
    },
    startAt
  );

  tl.to({}, { duration: holdDuration });

  if (exitAtEnd) {
    cards.forEach((card, idx) => {
      const dir = card.getAttribute('data-from') || 'bottom';
      const off = getOffsetForDirection(dir, distance);
      tl.to(
        card,
        {
          xPercent: off.xPercent,
          yPercent: off.yPercent,
          rotation: -off.rotate,
          scale: 0.82,
          opacity: 0,
          duration: 0.42,
          ease: 'power2.in',
        },
        idx === 0 ? '>' : `<+${stagger * 0.5}`
      );
    });
  }
}
