import { lazy, type ComponentType } from 'react';

const RELOAD_STORAGE_PREFIX = 'nuza_chunk_reload_';

function isChunkLoadError(err: unknown): boolean {
  const msg = err instanceof Error ? err.message : String(err ?? '');
  return (
    /chunk|dynamically imported module|preload css|loading css|failed to fetch/i.test(msg)
  );
}

/**
 * Wraps React.lazy with 1 automatic retry and 1 guarded page reload if a deployed
 * chunk or CSS preload fails on slow networks or after a fresh deployment.
 */
export function lazyWithRetry<T extends ComponentType<any>>(
  importer: () => Promise<{ default: T }>,
  key: string
) {
  return lazy(async () => {
    const reloadFlag = `${RELOAD_STORAGE_PREFIX}${key}`;
    try {
      const mod = await importer();
      try {
        sessionStorage.removeItem(reloadFlag);
      } catch {
        // ignore storage restrictions
      }
      return mod;
    } catch (firstError) {
      await new Promise((resolve) => setTimeout(resolve, 250));
      try {
        const mod = await importer();
        try {
          sessionStorage.removeItem(reloadFlag);
        } catch {
          // ignore
        }
        return mod;
      } catch (secondError) {
        if (typeof window !== 'undefined' && isChunkLoadError(secondError ?? firstError)) {
          try {
            if (!sessionStorage.getItem(reloadFlag)) {
              sessionStorage.setItem(reloadFlag, '1');
              window.location.reload();
              return new Promise<{ default: T }>(() => {});
            }
          } catch {
            // fall through to ErrorBoundary if sessionStorage is blocked
          }
        }
        throw secondError;
      }
    }
  });
}

let preloaded = false;
export function preloadCriticalOverlays(): void {
  if (preloaded || typeof window === 'undefined') return;
  preloaded = true;
  void import('../components/ProductQuickViewModal').catch(() => {});
  void import('../components/CartDrawer').catch(() => {});
  void import('../components/CheckoutModal').catch(() => {});
}

export function scheduleOverlayPreload(): () => void {
  if (typeof window === 'undefined') return () => {};
  const w = window as Window & {
    requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
    cancelIdleCallback?: (id: number) => void;
  };
  if (typeof w.requestIdleCallback === 'function') {
    const id = w.requestIdleCallback(() => preloadCriticalOverlays(), { timeout: 2500 });
    return () => w.cancelIdleCallback?.(id);
  }
  const timer = window.setTimeout(() => preloadCriticalOverlays(), 1200);
  return () => window.clearTimeout(timer);
}
