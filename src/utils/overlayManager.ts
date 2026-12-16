import { useEffect, useSyncExternalStore } from 'react';

const activeLocks = new Set<string>();
let savedOverflow: string | null = null;
const listeners = new Set<() => void>();

function emitChange(): void {
  for (const listener of listeners) {
    listener();
  }
}

export function acquireOverlayLock(id: string): void {
  if (typeof document === 'undefined') return;
  if (activeLocks.has(id)) return;
  if (activeLocks.size === 0) {
    savedOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
  }
  activeLocks.add(id);
  emitChange();
}

export function releaseOverlayLock(id: string): void {
  if (typeof document === 'undefined') return;
  if (!activeLocks.has(id)) return;
  activeLocks.delete(id);
  if (activeLocks.size === 0) {
    document.body.style.overflow = savedOverflow ?? '';
    savedOverflow = null;
  }
  emitChange();
}

export function getActiveOverlayLockCount(): number {
  return activeLocks.size;
}

function subscribeOverlayLocks(callback: () => void): () => void {
  listeners.add(callback);
  return () => {
    listeners.delete(callback);
  };
}

function getSnapshot(): number {
  return activeLocks.size;
}

/** Reactive hook returning true whenever any drawer, quick view, or modal holds a lock. */
export function useHasActiveOverlay(): boolean {
  const count = useSyncExternalStore(subscribeOverlayLocks, getSnapshot, () => 0);
  return count > 0;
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
