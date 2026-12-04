import { useEffect } from 'react';

const activeLocks = new Set<string>();
let savedOverflow: string | null = null;

export function acquireOverlayLock(id: string): void {
  if (typeof document === 'undefined') return;
  if (activeLocks.has(id)) return;
  if (activeLocks.size === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeLocks.add(id);
}

export function releaseOverlayLock(id: string): void {
  if (typeof document === 'undefined') return;
  if (!activeLocks.has(id)) return;
  activeLocks.delete(id);
  if (activeLocks.size === 0) {
    document.body.style.overflow = savedOverflow ?? '';
    savedOverflow = null;
  }
}

export function getActiveOverlayLockCount(): number {
  return activeLocks.size;
}

/**
 * Reference-counted scroll lock so multiple overlays never overwrite or lose
 * the original body overflow state, and always restore on unmount.
 */
export function useOverlayLock(isOpen: boolean, id: string): void {
  useEffect(() => {
    if (!isOpen) return;
    acquireOverlayLock(id);
    return () => {
      releaseOverlayLock(id);
    };
  }, [isOpen, id]);
}
