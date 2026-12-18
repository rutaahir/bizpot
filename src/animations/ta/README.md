# TechnoAdviser `/ta` Scroll-Driven Animation System

## Libraries Added
- `gsap` (`^3.x`) + `ScrollTrigger` — Pinned, scrubbed master timelines (`pin: true`, `scrub: 1`, `anticipatePin: 1`) and `gsap.matchMedia()` responsive control.
- `@gsap/react` — `useGSAP` hook for React lifecycle & automatic cleanup.
- `lenis` — Smooth inertia scrolling synced to `gsap.ticker` (`lenis.on('scroll', ScrollTrigger.update)`).
- `split-type` — Word and line splitting for scroll-scrubbed text fill and masked headline reveals.

## Reusable Modules (`src/animations/ta/`)
- `smoothScroll.ts` — Lenis smooth scroll setup.
- `hero.ts` — **EFFECT 1**: Pinned Hero shrink-to-center + giant cropped wordmark + navbar hide/show on scroll direction.
- `collage.ts` — **EFFECT 2**: Reusable edge slide-in collage (`data-anim="collage-card"`, `data-from="left|right|top|bottom|..."`, `data-speed`).
- `textFill.ts` — **EFFECT 3** (Headline with inline image window `0 -> 1.4em`) & **EFFECT 4** (Scroll-scrubbed word-by-word text fill `data-anim="text-fill"`).
- `wipe.ts` — **EFFECT 5**: Bottom orange color-bar rise -> full-screen wipe -> peel away.
- `glitch.ts` — **EFFECT 6**: Pixel-mosaic random block dissolve + horizontal slice + RGB split (CSS slice fallback on `<768px`).
- `reveal.ts` — **EFFECT 7**: Image clip-path + inner `scale 1.3 -> 1` reveals, background parallax, scroll-velocity marquee, and desktop 3D tilt/magnetic buttons.
- `cursor.ts` — Desktop-only custom orange dot + follower ring (`View Project` on portfolio cards).
- `sections.ts` — Master `gsap.matchMedia()` timelines for all 7 sections.

## Tuning Scroll Lengths, Speeds & Colors
- **Section scroll length (`end`)**: Edit `end: '+=240%'` (Hero), `end: '+=260%'` (Solutions & Portfolio), and `end: '+=190%'` (CTA) in `hero.ts` and `sections.ts`.
- **Scrub smoothness**: Change `scrub: 1.1` / `1.2` in `hero.ts` and `sections.ts`.
- **Colors**: Primary `#F26A1B`, Navy `#0F1B4D`, Warm Cream `#FFF4EC`, Text Fill Base `#D9C9BC`.
- **Marquee speed**: Adjust `26s` / `30s` in `ta-animations.css` (speed dynamically scales with scroll velocity via `data-velocity-marquee`).

## Disabling Any Effect
- **Disable pinning/scrubbing**: Use `prefers-reduced-motion: reduce` (built-in) or remove the corresponding `ScrollTrigger` timeline in `sections.ts`.
- **Disable custom cursor**: Remove `initCustomCursor(scope)` in `TechnoAdviserPage.tsx`.
- **Disable glitch mosaic**: Replace `buildGlitchWipe(...)` with `buildColorWipe(...)` in `sections.ts`.
