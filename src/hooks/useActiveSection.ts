import { useEffect, useState } from 'react';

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

export function useActiveSection() {
  const [activeId, setActiveId] = useState<string>('hero');
  const [hasScrolled, setHasScrolled] = useState<boolean>(false);

  useEffect(() => {
    const elements = STORE_SECTIONS.map((s) => document.getElementById(s.id)).filter(
      (el): el is HTMLElement => el !== null
    );

    const handleScroll = () => {
      const y = window.scrollY;
      setHasScrolled(y > 36);
      if (y < 140) {
        setActiveId('hero');
      }
    };

    window.addEventListener('scroll', handleScroll, { passive: true });

    const observer = new IntersectionObserver(
      (entries) => {
        if (window.scrollY < 140) {
          setActiveId('hero');
          return;
        }
        const visible = entries
          .filter((entry) => entry.isIntersecting)
          .sort((a, b) => b.intersectionRatio - a.intersectionRatio);
        if (visible.length > 0 && visible[0].target.id) {
          setActiveId(visible[0].target.id);
        }
      },
      {
        rootMargin: '-28% 0px -48% 0px',
        threshold: [0.1, 0.25, 0.5],
      }
    );

    elements.forEach((el) => observer.observe(el));

    return () => {
      window.removeEventListener('scroll', handleScroll);
      observer.disconnect();
    };
  }, []);

  return { activeId, hasScrolled };
}
