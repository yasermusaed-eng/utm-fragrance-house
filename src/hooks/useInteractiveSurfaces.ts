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
    let cachedRect: DOMRect | null = null;
    let cachedScrollX = -1;
    let cachedScrollY = -1;
    let rafId = 0;
    let pendingX = 0;
    let pendingY = 0;
    let lastX = -1;
    let lastY = -1;

    const invalidateRect = () => {
      cachedRect = null;
    };

    const applySpotlight = () => {
      rafId = 0;
      if (!activeEl) return;
      const sx = window.scrollX;
      const sy = window.scrollY;
      if (!cachedRect || sx !== cachedScrollX || sy !== cachedScrollY) {
        cachedRect = activeEl.getBoundingClientRect();
        cachedScrollX = sx;
        cachedScrollY = sy;
      }
      if (cachedRect.width === 0 || cachedRect.height === 0) return;
      activeEl.style.setProperty('--mx', `${pendingX - cachedRect.left}px`);
      activeEl.style.setProperty('--my', `${pendingY - cachedRect.top}px`);
    };

    const handlePointerMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      if (e.clientX === lastX && e.clientY === lastY) return;
      lastX = e.clientX;
      lastY = e.clientY;

      const target = e.target as HTMLElement | null;
      const card = target?.closest(
        '.glass-panel, .interactive-box, .btn-gold-option'
      ) as HTMLElement | null;

      if (!card) {
        activeEl = null;
        cachedRect = null;
        return;
      }

      if (card !== activeEl) {
        activeEl = card;
        cachedRect = null;
      }
      pendingX = e.clientX;
      pendingY = e.clientY;
      if (!rafId) {
        rafId = requestAnimationFrame(applySpotlight);
      }
    };

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('resize', invalidateRect, { passive: true });
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('resize', invalidateRect);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);
}
