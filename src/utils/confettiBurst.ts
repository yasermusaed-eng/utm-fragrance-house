import type { CreateTypes } from 'canvas-confetti';

function getTokenConfettiColors(): string[] {
  if (typeof window === 'undefined') return [];
  const cs = getComputedStyle(document.documentElement);
  return ['--gold', '--cream', '--burgundy']
    .map((v) => cs.getPropertyValue(v).trim())
    .filter(Boolean);
}
const MAX_CONFETTI_VIEWPORT_W = 1920;
const MAX_CONFETTI_VIEWPORT_H = 1200;

let pooledCanvas: HTMLCanvasElement | null = null;
let pooledInstance: CreateTypes | null = null;
let visibilityAttached = false;
let burstGeneration = 0;

function getOrCreateConfettiCanvas(): HTMLCanvasElement {
  if (!pooledCanvas) {
    const canvas = document.createElement('canvas');
    canvas.setAttribute('aria-hidden', 'true');
    canvas.dataset.nuzaConfetti = 'true';
    canvas.style.position = 'fixed';
    canvas.style.inset = '0';
    canvas.style.width = '100%';
    canvas.style.height = '100%';
    canvas.style.pointerEvents = 'none';
    canvas.style.zIndex = '60';
    pooledCanvas = canvas;
  }

  // Cap canvas backing buffer at 1x CSS pixels (and sane viewport bounds)
  const w = Math.min(window.innerWidth || document.documentElement.clientWidth, MAX_CONFETTI_VIEWPORT_W);
  const h = Math.min(window.innerHeight || document.documentElement.clientHeight, MAX_CONFETTI_VIEWPORT_H);
  if (pooledCanvas.width !== w) pooledCanvas.width = w;
  if (pooledCanvas.height !== h) pooledCanvas.height = h;

  return pooledCanvas;
}

function handleVisibilityPause(): void {
  if (document.hidden) {
    disposeConfettiBurst();
  }
}

function attachVisibilityGuard(): void {
  if (visibilityAttached) return;
  document.addEventListener('visibilitychange', handleVisibilityPause);
  visibilityAttached = true;
}

function detachVisibilityGuard(): void {
  if (!visibilityAttached) return;
  document.removeEventListener('visibilitychange', handleVisibilityPause);
  visibilityAttached = false;
}

/**
 * Fires a gold-maroon celebration confetti burst on a pooled 1x-capped canvas
 * without creating an un-disposable background Web Worker or leaking DOM/GPU buffers.
 */
export async function fireManagedConfetti(): Promise<void> {
  if (typeof window === 'undefined' || document.hidden) return;
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

  const myGen = ++burstGeneration;

  try {
    const { default: confetti } = await import('canvas-confetti');
    if (myGen !== burstGeneration || document.hidden) return;

    const canvas = getOrCreateConfettiCanvas();
    if (!canvas.isConnected) {
      document.body.appendChild(canvas);
    }

    if (!pooledInstance) {
      // useWorker: false avoids canvas-confetti's permanent un-terminated Worker + un-revoked Blob URL
      pooledInstance = confetti.create(canvas, {
        resize: true,
        useWorker: false,
        disableForReducedMotion: true,
      });
    }

    attachVisibilityGuard();

    await pooledInstance({
      particleCount: 80,
      spread: 65,
      origin: { y: 0.6 },
      colors: getTokenConfettiColors(),
      disableForReducedMotion: true,
    });

    if (myGen === burstGeneration) {
      releaseConfettiSurface();
    }
  } catch {
    if (myGen === burstGeneration) {
      releaseConfettiSurface();
    }
  }
}

function releaseConfettiSurface(): void {
  detachVisibilityGuard();
  if (pooledCanvas) {
    const ctx = pooledCanvas.getContext('2d');
    ctx?.clearRect(0, 0, pooledCanvas.width, pooledCanvas.height);
    pooledCanvas.width = 0;
    pooledCanvas.height = 0;
    if (pooledCanvas.isConnected) {
      pooledCanvas.remove();
    }
  }
}

/**
 * Immediately stops any active confetti animation frame loop, cancels pending async loads,
 * detaches listeners, and releases the backing canvas texture memory.
 */
export function disposeConfettiBurst(): void {
  burstGeneration++;
  if (pooledInstance) {
    try {
      pooledInstance.reset();
    } catch {
      // Ignore reset errors if canvas already detached
    }
  }
  releaseConfettiSurface();
}
