import { useEffect } from 'react';

/**
 * Delegated cursor spotlight tracker for desktop pointer devices.
 * Updates --mx / --my on hovered `.glass-panel` / `.interactive-box` elements
 * without per-card listener overhead; touch devices rely on instant CSS :active feedback.
 */
export function useInteractiveSurfaces(): void {
  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    if (!window.matchMedia('(hover: hover) and (pointer: fine)').matches) return;

    let activeEl: HTMLElement | null = null;
    let rafId = 0;
    let pendingX = 0;
    let pendingY = 0;

    const applySpotlight = () => {
      rafId = 0;
      if (!activeEl) return;
      const rect = activeEl.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) return;
      activeEl.style.setProperty('--mx', `${pendingX - rect.left}px`);
      activeEl.style.setProperty('--my', `${pendingY - rect.top}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const target = e.target as HTMLElement | null;
      const card = target?.closest(
        '.glass-panel, .interactive-box, .btn-gold-option'
      ) as HTMLElement | null;

      if (!card) {
        activeEl = null;
        return;
      }

      activeEl = card;
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(applySpotlight);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}
