import { useEffect, useLayoutEffect, useState, type RefObject } from 'react';

const useIsomorphicLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

export function usePrefersReducedMotion(): boolean {
  const [reduced, setReduced] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return false;
    }
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = () => setReduced(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

/**
 * Shared single-shot IntersectionObserver reveal hook.
 * Animates once per element using GPU-composited transform & opacity only.
 * Checks viewport intersection synchronously before paint so above-the-fold headers
 * and initial rows never stall at opacity: 0 on route switches, and listens to
 * scroll/resize as a fallback when IntersectionObserver is delayed by layout transitions.
 */
export function useRevealOnce(
  ref: RefObject<HTMLElement | null>,
  rootMargin = '80px 0px 80px 0px',
  immediate = false
): boolean {
  const [revealed, setRevealed] = useState<boolean>(
    () => immediate || typeof IntersectionObserver === 'undefined'
  );

  useIsomorphicLayoutEffect(() => {
    if (immediate) {
      setRevealed(true);
      return;
    }
    if (revealed) return;
    const el = ref.current;
    if (!el || typeof window === 'undefined') {
      return;
    }

    const checkInViewport = (): boolean => {
      const rect = el.getBoundingClientRect();
      // Only treat non-zero layout boxes or boxes already positioned within/above viewport as visible
      const hasBox = rect.width > 0 || rect.height > 0;
      if (hasBox && rect.top <= window.innerHeight + 80) {
        setRevealed(true);
        return true;
      }
      return false;
    };

    if (checkInViewport()) {
      return;
    }

    if (typeof IntersectionObserver === 'undefined') {
      setRevealed(true);
      return;
    }

    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting || entry.boundingClientRect.top <= window.innerHeight + 80) {
            setRevealed(true);
            observer.disconnect();
            break;
          }
        }
      },
      { threshold: 0, rootMargin }
    );

    observer.observe(el);

    const onViewportChange = () => {
      if (checkInViewport()) {
        observer.disconnect();
      }
    };

    window.addEventListener('scroll', onViewportChange, { passive: true });
    window.addEventListener('resize', onViewportChange, { passive: true });

    return () => {
      observer.disconnect();
      window.removeEventListener('scroll', onViewportChange);
      window.removeEventListener('resize', onViewportChange);
    };
  }, [ref, revealed, rootMargin, immediate]);

  return revealed;
}
