import gsap from 'gsap';

/**
 * EFFECT 5: Color-Bar Rise -> Full-Screen Wipe
 * Starts hidden (opacity: 0, inset 100% bottom), rises smoothly to cover
 * the viewport, then peels away upward and fades back to opacity 0.
 */
export function buildColorWipe(
  tl: gsap.core.Timeline,
  wipeEl: Element | null,
  options: { startAt?: gsap.Position; peelAway?: boolean } = {}
) {
  if (!wipeEl) return;
  const { startAt = '>', peelAway = true } = options;

  gsap.set(wipeEl, { clipPath: 'inset(100% 0% 0% 0%)', opacity: 0 });

  tl.to(
    wipeEl,
    {
      opacity: 1,
      clipPath: 'inset(0% 0% 0% 0%)',
      duration: 0.45,
      ease: 'power3.inOut',
    },
    startAt
  );

  if (peelAway) {
    tl.to(wipeEl, {
      clipPath: 'inset(0% 0% 100% 0%)',
      duration: 0.45,
      ease: 'power3.inOut',
    }).set(wipeEl, { opacity: 0 });
  }
}
