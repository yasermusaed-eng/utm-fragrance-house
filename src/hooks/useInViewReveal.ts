import { useEffect, useRef, useState } from 'react';

interface UseInViewRevealOptions {
  amount?: number;
}

/**
 * Lightweight IntersectionObserver reveal hook replacing eager Framer Motion whileInView.
 */
export function useInViewReveal<T extends HTMLElement = HTMLDivElement>(
  options?: UseInViewRevealOptions
) {
  const ref = useRef<T>(null);
  const amount = options?.amount ?? 0.15;
  const [isVisible, setIsVisible] = useState<boolean>(() => {
    if (typeof window === 'undefined') return true;
    return (
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      typeof IntersectionObserver === 'undefined'
    );
  });

  useEffect(() => {
    if (isVisible) return;
    const node = ref.current;
    if (!node) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: amount }
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [amount, isVisible]);

  return { ref, isVisible };
}
