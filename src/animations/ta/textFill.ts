import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import SplitType from 'split-type';

gsap.registerPlugin(ScrollTrigger);

/**
 * EFFECT 4: Scroll-Scrubbed Word-by-Word Text Fill
 * Splits target paragraphs into words starting at #D9C9BC (25% opacity)
 * and fills each word sequentially to full color as the user scrolls.
 */
export function initScrubTextFill(scope: HTMLElement): () => void {
  const splits: SplitType[] = [];
  const targets = scope.querySelectorAll<HTMLElement>('[data-anim="text-fill"]');

  targets.forEach((el) => {
    const fillColor = el.getAttribute('data-fill-color') || '#0F1B4D';
    const baseColor = el.getAttribute('data-base-color') || '#D9C9BC';
    const split = new SplitType(el, { types: 'words' });
    splits.push(split);

    if (split.words && split.words.length) {
      gsap.set(split.words, { color: baseColor, opacity: 0.38 });
      gsap.to(split.words, {
        color: fillColor,
        opacity: 1,
        stagger: 0.06,
        ease: 'none',
        scrollTrigger: {
          trigger: el,
          start: 'top 86%',
          end: 'bottom 52%',
          scrub: 0.8,
        },
      });
    }
  });

  return () => {
    splits.forEach((s) => s.revert());
  };
}

/**
 * EFFECT 3: Headline with Inline Image Window
 * Builds headline lines with mask reveal (yPercent 110 -> 0) and opens
 * an inline image window between words (width 0 -> 1.4em, clip-path center-out).
 */
export function buildHeadlineWindowTimeline(
  tl: gsap.core.Timeline,
  container: Element,
  position: gsap.Position = 0
) {
  const lines = container.querySelectorAll('[data-headline-line]');
  const inlineWin = container.querySelector('[data-inline-window]');
  const scriptWord = container.querySelector('[data-script-accent]');

  if (scriptWord) {
    tl.fromTo(
      scriptWord,
      { yPercent: 80, opacity: 0, rotate: -4 },
      { yPercent: 0, opacity: 1, rotate: -2, duration: 0.35, ease: 'power3.out' },
      position
    );
  }

  if (lines.length) {
    tl.fromTo(
      lines,
      { yPercent: 110, opacity: 0 },
      { yPercent: 0, opacity: 1, duration: 0.45, stagger: 0.08, ease: 'power3.out' },
      position
    );
  }

  if (inlineWin) {
    tl.fromTo(
      inlineWin,
      { width: 0, clipPath: 'inset(0 50% 0 50%)', opacity: 0 },
      {
        width: '1.4em',
        clipPath: 'inset(0 0% 0 0%)',
        opacity: 1,
        duration: 0.45,
        ease: 'power3.inOut',
      },
      typeof position === 'number' ? position + 0.15 : '>'
    );
  }
}
