import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { initHeroScrollSequence } from './hero';
import { buildCollageSequence } from './collage';
import { buildHeadlineWindowTimeline, initScrubTextFill } from './textFill';
import { buildGlitchWipe } from './glitch';
import { initGlobalReveals } from './reveal';

gsap.registerPlugin(ScrollTrigger);

/**
 * Master Scroll-Driven Timeline Orchestrator for /ta
 */
export function initAllScrollSections(scope: HTMLElement): () => void {
  const mm = gsap.matchMedia();
  const extraCleanups: (() => void)[] = [];

  const progressBar = scope.querySelector<HTMLElement>('[data-scroll-progress]');
  if (progressBar) {
    gsap.to(progressBar, {
      scaleX: 1,
      ease: 'none',
      scrollTrigger: {
        trigger: scope,
        start: 'top top',
        end: 'bottom bottom',
        scrub: 0.15,
      },
    });
  }

  mm.add('(prefers-reduced-motion: reduce)', () => {
    gsap.set(
      '[data-anim="collage-card"], [data-headline-line], [data-inline-window], [data-script-accent], [data-portfolio-card], [data-ta-footer]',
      { clearProps: 'all', opacity: 1 }
    );
  });

  mm.add(
    {
      isDesktop: '(min-width: 768px) and (prefers-reduced-motion: no-preference)',
      isMobile: '(max-width: 767px) and (prefers-reduced-motion: no-preference)',
    },
    (context) => {
      const { isMobile } = context.conditions as { isDesktop: boolean; isMobile: boolean };

      const cleanTextFill = initScrubTextFill(scope);
      const cleanGlobal = initGlobalReveals(scope, isMobile);
      extraCleanups.push(cleanTextFill, cleanGlobal);

      // 1. HERO
      initHeroScrollSequence(scope, isMobile);

      // 2. STATS & SERVICE STRIP
      const statsSection = scope.querySelector<HTMLElement>('#ta-stats-band');
      if (statsSection) {
        const statCards = statsSection.querySelectorAll('[data-stat-card]');
        if (statCards.length) {
          gsap.fromTo(
            statCards,
            {
              xPercent: (i) => (i % 2 === 0 ? -70 : 70),
              yPercent: 30,
              opacity: 0,
              scale: 0.88,
            },
            {
              xPercent: 0,
              yPercent: 0,
              opacity: 1,
              scale: 1,
              stagger: 0.08,
              ease: 'power3.out',
              scrollTrigger: {
                trigger: statsSection,
                start: 'top 86%',
                end: 'top 42%',
                scrub: 0.9,
              },
            }
          );
        }

        statsSection.querySelectorAll<HTMLElement>('[data-counter-target]').forEach((el) => {
          const target = Number(el.getAttribute('data-counter-target') || '0');
          const suffix = el.getAttribute('data-counter-suffix') || '';
          const counter = { val: 0 };
          gsap.to(counter, {
            val: target,
            ease: 'none',
            scrollTrigger: {
              trigger: statsSection,
              start: 'top 85%',
              end: 'top 38%',
              scrub: 0.8,
            },
            onUpdate: () => {
              el.textContent = `${Math.round(counter.val)}${suffix}`;
            },
          });
        });
      }

      // 3. INDUSTRY SOLUTIONS WE SERVE
      const solSection = scope.querySelector<HTMLElement>('#ta-solutions');
      if (solSection) {
        const solTl = gsap.timeline({
          scrollTrigger: {
            trigger: solSection,
            start: 'top top',
            end: isMobile ? '+=95%' : '+=125%',
            scrub: 0.9,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        buildHeadlineWindowTimeline(solTl, solSection, 0);

        const arcPath = solSection.querySelector<SVGPathElement>('[data-solutions-arc]');
        if (arcPath) {
          const len = arcPath.getTotalLength ? arcPath.getTotalLength() : 400;
          gsap.set(arcPath, { strokeDasharray: len, strokeDashoffset: len });
          solTl.to(arcPath, { strokeDashoffset: 0, duration: 0.6, ease: 'none' }, 0.15);
        }

        buildCollageSequence(solTl, solSection, {
          startAt: 0.2,
          holdDuration: isMobile ? 0.3 : 0.5,
          exitAtEnd: false,
          distance: 100,
          stagger: 0.035,
        });
      }

      // 4. EXPLORE RECENT WORK (Pinned Horizontal Scrub)
      const portSection = scope.querySelector<HTMLElement>('#ta-portfolio');
      const portTrack = scope.querySelector<HTMLElement>('[data-portfolio-track]');
      if (portSection && portTrack) {
        const cards = Array.from(portTrack.querySelectorAll<HTMLElement>('[data-portfolio-card]'));

        const portTl = gsap.timeline({
          scrollTrigger: {
            trigger: portSection,
            start: 'top top',
            end: isMobile ? '+=110%' : '+=150%',
            scrub: 1.0,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
            onUpdate: () => {
              if (!cards.length) return;
              const centerX = window.innerWidth / 2;
              cards.forEach((card) => {
                const rect = card.getBoundingClientRect();
                const cardCenter = rect.left + rect.width / 2;
                const dist = Math.abs(centerX - cardCenter);
                const norm = Math.min(1, dist / (window.innerWidth * 0.45));
                const scale = 1.04 - norm * 0.09;
                const opacity = 1 - norm * 0.22;
                gsap.set(card, { scale, opacity });
              });
            },
          },
        });

        buildHeadlineWindowTimeline(portTl, portSection, 0);

        portTl.to(
          portTrack,
          {
            x: () => {
              const parentW = portTrack.parentElement?.clientWidth || window.innerWidth * 0.8;
              return -Math.max(0, portTrack.scrollWidth - parentW + 24);
            },
            duration: 1.4,
            ease: 'none',
          },
          0.2
        );
      }

      // 5. OUR VALUABLE CUSTOMERS
      const custSection = scope.querySelector<HTMLElement>('#ta-customers');
      if (custSection) {
        gsap.fromTo(
          custSection,
          { y: 40, opacity: 0, scale: 0.97 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: custSection,
              start: 'top 86%',
              end: 'top 52%',
              scrub: 0.8,
            },
          }
        );
      }

      // 6. START YOUR IT JOURNEY CTA (Pinned + Ken Burns + Glitch Wipe)
      const ctaSection = scope.querySelector<HTMLElement>('#ta-cta-band');
      if (ctaSection) {
        const ctaTl = gsap.timeline({
          scrollTrigger: {
            trigger: ctaSection,
            start: 'top top',
            end: isMobile ? '+=130%' : '+=180%',
            scrub: 1.1,
            pin: true,
            anticipatePin: 1,
            invalidateOnRefresh: true,
          },
        });

        const ctaBg = ctaSection.querySelector('[data-cta-bg]');
        if (ctaBg) {
          ctaTl.fromTo(ctaBg, { scale: 1 }, { scale: 1.14, duration: 1, ease: 'none' }, 0);
        }

        buildHeadlineWindowTimeline(ctaTl, ctaSection, 0.05);

        ctaTl.to({}, { duration: 0.25 });
        buildGlitchWipe(ctaTl, ctaSection, { isMobile, startAt: '>' });
      }

      // 7. FOOTER (Always crisp & visible once scrolled into view)
      const footer = scope.querySelector<HTMLElement>('[data-ta-footer]');
      if (footer) {
        gsap.fromTo(
          footer,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: footer,
              start: 'top 95%',
              once: true,
            },
          }
        );
      }

      const backTop = scope.querySelector<HTMLElement>('[data-ta-back-top]');
      if (backTop) {
        ScrollTrigger.create({
          start: 450,
          onEnter: () => gsap.to(backTop, { scale: 1, opacity: 1, pointerEvents: 'auto', duration: 0.25 }),
          onLeaveBack: () => gsap.to(backTop, { scale: 0.8, opacity: 0, pointerEvents: 'none', duration: 0.25 }),
        });
      }
    }
  );

  const onLoadRefresh = () => ScrollTrigger.refresh();
  window.addEventListener('load', onLoadRefresh);
  if (document.fonts?.ready) {
    void document.fonts.ready.then(() => ScrollTrigger.refresh());
  }

  return () => {
    window.removeEventListener('load', onLoadRefresh);
    extraCleanups.forEach((fn) => fn());
    mm.revert();
  };
}
