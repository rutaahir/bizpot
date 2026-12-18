import gsap from 'gsap';

/**
 * Custom orange dot + follower ring cursor for desktop pointer devices.
 * Automatically disabled on touch devices and when prefers-reduced-motion is enabled.
 */
export function initCustomCursor(container: HTMLElement | null): () => void {
  if (typeof window === 'undefined' || !container) return () => {};

  const isTouch = 'ontouchstart' in window || navigator.maxTouchPoints > 0;
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (isTouch || prefersReduced) return () => {};

  const dot = container.querySelector<HTMLElement>('[data-ta-cursor-dot]');
  const ring = container.querySelector<HTMLElement>('[data-ta-cursor-ring]');
  if (!dot || !ring) return () => {};

  const setDotX = gsap.quickTo(dot, 'x', { duration: 0.08, ease: 'power3.out' });
  const setDotY = gsap.quickTo(dot, 'y', { duration: 0.08, ease: 'power3.out' });
  const setRingX = gsap.quickTo(ring, 'x', { duration: 0.24, ease: 'power3.out' });
  const setRingY = gsap.quickTo(ring, 'y', { duration: 0.24, ease: 'power3.out' });

  const onMove = (e: MouseEvent) => {
    setDotX(e.clientX - 4);
    setDotY(e.clientY - 4);
    const ringSize = ring.classList.contains('is-view')
      ? 39
      : ring.classList.contains('is-active')
      ? 26
      : 18;
    setRingX(e.clientX - ringSize);
    setRingY(e.clientY - ringSize);
  };

  const onOver = (e: MouseEvent) => {
    const target = e.target as HTMLElement | null;
    if (!target) return;

    const viewEl = target.closest('[data-cursor-view]');
    if (viewEl) {
      ring.classList.add('is-view');
      ring.classList.remove('is-active');
      ring.textContent = viewEl.getAttribute('data-cursor-view') || 'View';
      return;
    }

    const interactive = target.closest('a, button, [data-magnetic], [data-ta-tilt]');
    if (interactive) {
      ring.classList.add('is-active');
      ring.classList.remove('is-view');
      ring.textContent = '';
      return;
    }

    ring.classList.remove('is-active', 'is-view');
    ring.textContent = '';
  };

  window.addEventListener('mousemove', onMove, { passive: true });
  container.addEventListener('mouseover', onOver, { passive: true });

  return () => {
    window.removeEventListener('mousemove', onMove);
    container.removeEventListener('mouseover', onOver);
  };
}
