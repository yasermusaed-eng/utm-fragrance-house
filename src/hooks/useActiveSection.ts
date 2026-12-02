import { useEffect, useState, type RefObject } from 'react';

export interface StoreSectionItem {
  id: string;
  href: string;
  label: string;
  index: string;
  showInNavbar?: boolean;
}

export const STORE_SECTIONS: StoreSectionItem[] = [
  { id: 'hero', href: '#hero', label: 'Overview', index: '00', showInNavbar: false },
  { id: 'scents', href: '#scents', label: 'Collection', index: '01', showInNavbar: true },
  { id: 'custom-blend', href: '#custom-blend', label: 'Budget Blend', index: '02', showInNavbar: true },
  { id: 'pricing', href: '#pricing', label: 'Pricing', index: '03', showInNavbar: true },
  { id: 'craft', href: '#craft', label: 'Our Craft', index: '04', showInNavbar: true },
  { id: 'pickup', href: '#pickup', label: 'Pickup', index: '05', showInNavbar: true },
  { id: 'faq', href: '#faq', label: 'FAQ', index: '06', showInNavbar: true },
];

export function scrollToStoreSection(id: string): void {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const behavior: ScrollBehavior = prefersReduced ? 'auto' : 'smooth';

  if (id === 'hero') {
    window.scrollTo({ top: 0, behavior });
    return;
  }

  const target = document.getElementById(id);
  if (target) {
    target.scrollIntoView({ behavior, block: 'start' });
  }
}

export interface ScrollSentinels {
  navSentinelRef?: RefObject<HTMLDivElement | null>;
  scrollSentinelRef?: RefObject<HTMLDivElement | null>;
  heroTopSentinelRef?: RefObject<HTMLDivElement | null>;
}

export function useActiveSection(
  progressBarRef?: RefObject<HTMLDivElement | null>,
  sentinels?: ScrollSentinels
) {
  const [activeId, setActiveId] = useState<string>('hero');
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);
  const [isNavScrolled, setIsNavScrolled] = useState<boolean>(false);

  const navSentinelRef = sentinels?.navSentinelRef;
  const scrollSentinelRef = sentinels?.scrollSentinelRef;
  const heroTopSentinelRef = sentinels?.heroTopSentinelRef;

  useEffect(() => {
    const elements = STORE_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    const hasAllSentinels = Boolean(
      navSentinelRef?.current &&
        scrollSentinelRef?.current &&
        heroTopSentinelRef?.current &&
        typeof IntersectionObserver !== 'undefined'
    );
    const supportsScrollTimeline =
      typeof CSS !== 'undefined' &&
      typeof CSS.supports === 'function' &&
      CSS.supports('animation-timeline', 'scroll()');

    let isHeroAtTop = window.scrollY < 140;
    let maxScroll = 0;
    let rafPending = false;
    const intersectingRatios = new Map<string, number>();

    const pickActiveFromMap = () => {
      if (isHeroAtTop || window.scrollY < 140) {
        setActiveId('hero');
        return;
      }
      let bestId: string | null = null;
      let bestScore = -1;
      for (const s of STORE_SECTIONS) {
        const ratio = intersectingRatios.get(s.id);
        if (ratio !== undefined) {
          // Prefer non-zero ratio, break ties by DOM section order when tall sections fill band
          const score = ratio > 0 ? ratio : 0.001;
          if (score > bestScore) {
            bestScore = score;
            bestId = s.id;
          }
        }
      }
      if (bestId) {
        setActiveId(bestId);
      }
    };

    const refreshMaxScroll = () => {
      maxScroll = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
    };

    const updateScrollState = () => {
      rafPending = false;
      if (!supportsScrollTimeline) {
        if (maxScroll === 0) {
          refreshMaxScroll();
        }
        const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
        if (progressBarRef?.current) {
          progressBarRef.current.style.setProperty('--scroll-progress', String(progress));
        }
      }

      if (!hasAllSentinels) {
        const y = window.scrollY;
        isHeroAtTop = y < 140;
        setIsNavScrolled(y > 20);
        setHasScrolled(y > 36);
        pickActiveFromMap();
      }
    };

    const scheduleUpdate = () => {
      if (!rafPending) {
        rafPending = true;
        requestAnimationFrame(updateScrollState);
      }
    };

    const handleResize = () => {
      refreshMaxScroll();
      scheduleUpdate();
    };

    let resizeObserver: ResizeObserver | null = null;
    if (!supportsScrollTimeline && typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        refreshMaxScroll();
        scheduleUpdate();
      });
      resizeObserver.observe(document.documentElement);
    }

    const needScrollListener = !supportsScrollTimeline || !hasAllSentinels;
    if (needScrollListener) {
      window.addEventListener('scroll', scheduleUpdate, { passive: true });
      window.addEventListener('resize', handleResize, { passive: true });
      scheduleUpdate();
    }

    let sentinelObserver: IntersectionObserver | null = null;
    if (hasAllSentinels) {
      sentinelObserver = new IntersectionObserver(
        (entries) => {
          let topChanged = false;
          for (const entry of entries) {
            if (entry.target === navSentinelRef?.current) {
              setIsNavScrolled(!entry.isIntersecting);
            } else if (entry.target === scrollSentinelRef?.current) {
              setHasScrolled(!entry.isIntersecting);
            } else if (entry.target === heroTopSentinelRef?.current) {
              isHeroAtTop = entry.isIntersecting;
              topChanged = true;
            }
          }
          if (topChanged) {
            pickActiveFromMap();
          }
        },
        { threshold: 0 }
      );
      if (navSentinelRef?.current) sentinelObserver.observe(navSentinelRef.current);
      if (scrollSentinelRef?.current) sentinelObserver.observe(scrollSentinelRef.current);
      if (heroTopSentinelRef?.current) sentinelObserver.observe(heroTopSentinelRef.current);
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const id = entry.target.id;
          if (!id) continue;
          if (entry.isIntersecting) {
            intersectingRatios.set(id, entry.intersectionRatio);
          } else {
            intersectingRatios.delete(id);
          }
        }
        pickActiveFromMap();
      },
      {
        rootMargin: '-24% 0px -50% 0px',
        threshold: [0, 0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      if (needScrollListener) {
        window.removeEventListener('scroll', scheduleUpdate);
        window.removeEventListener('resize', handleResize);
      }
      resizeObserver?.disconnect();
      sentinelObserver?.disconnect();
      observer.disconnect();
    };
  }, [progressBarRef, navSentinelRef, scrollSentinelRef, heroTopSentinelRef]);

  return { activeId, hasScrolled, isNavScrolled };
}
