import React, { useEffect, useRef } from 'react';
import { Sparkles } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { DropCountdown } from './DropCountdown';

interface HeroProps {
  onOpenOrder: () => void;
  hasScrolled?: boolean;
}

const MOTE_COUNT = 28;
const MAX_CANVAS_DPR = 1.5;
const MOTE_RADII = [0.9, 1.45, 2.0] as const;
const MOTE_ALPHAS = [0.14, 0.21, 0.28, 0.35] as const;
const MOTE_FILL_COLOR = '#F6E3B4';
const SPRITE_PAD_CSS = 1;

interface MoteSpec {
  sizeIdx: 0 | 1 | 2;
  alphaIdx: 0 | 1 | 2 | 3;
  x0: number;
  y0: number;
  vx: number;
  vy: number;
  phase: number;
}

interface GlyphSlice {
  sx: number;
  sw: number;
  sh: number;
  cssSize: number;
  halfCss: number;
}

// Shared immutable particle specs & pre-grouped opacity buckets across mounts (0 runtime allocations)
const MOTE_SPECS: MoteSpec[] = Array.from({ length: MOTE_COUNT }, (_, i) => ({
  sizeIdx: (i % 3) as 0 | 1 | 2,
  alphaIdx: (i % 4) as 0 | 1 | 2 | 3,
  x0: ((i * 73) % 100) / 100,
  y0: ((i * 41) % 100) / 100,
  vx: ((i % 5) - 2) * 0.00012,
  vy: -0.00018 - (i % 4) * 0.00008,
  phase: i * 0.9,
}));

const MOTE_ALPHA_GROUPS: number[][] = Array.from({ length: MOTE_ALPHAS.length }, () => []);
for (let i = 0; i < MOTE_SPECS.length; i++) {
  MOTE_ALPHA_GROUPS[MOTE_SPECS[i].alphaIdx].push(i);
}

function buildMoteSpriteAtlas(dpr: number): {
  atlas: HTMLCanvasElement;
  slices: GlyphSlice[];
} | null {
  const atlas = document.createElement('canvas');
  const atlasCtx = atlas.getContext('2d');
  if (!atlasCtx) return null;

  const slices: GlyphSlice[] = [];
  let totalDevW = 0;
  let maxDevH = 0;

  for (const r of MOTE_RADII) {
    const cssSize = r * 2 + SPRITE_PAD_CSS * 2;
    const devSize = Math.ceil(cssSize * dpr);
    slices.push({
      sx: totalDevW,
      sw: devSize,
      sh: devSize,
      cssSize: devSize / dpr,
      halfCss: devSize / (2 * dpr),
    });
    totalDevW += devSize;
    if (devSize > maxDevH) maxDevH = devSize;
  }

  atlas.width = totalDevW;
  atlas.height = maxDevH;
  atlasCtx.fillStyle = MOTE_FILL_COLOR;

  for (let i = 0; i < MOTE_RADII.length; i++) {
    const r = MOTE_RADII[i];
    const s = slices[i];
    const cx = s.sx + s.sw / 2;
    const cy = s.sh / 2;
    atlasCtx.beginPath();
    atlasCtx.arc(cx, cy, r * dpr, 0, Math.PI * 2);
    atlasCtx.fill();
  }

  return { atlas, slices };
}

const AmbientGoldMotes: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const motionQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    let isReducedMotion = motionQuery.matches;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let activeDpr = 0;
    let canvasLeft = 0;
    let canvasTop = 0;
    let lastScrollY = -1;
    let boundsDirty = true;
    let isCanvasVisible = false;
    let isPageVisible = !document.hidden;
    let pointerActive = false;
    let lastTime = 0;
    let mx = -9999;
    let my = -9999;

    // Reusable flat coordinate buffers + pooled sprite atlas (rebuilt only on DPR change)
    const posX = new Float32Array(MOTE_COUNT);
    const posY = new Float32Array(MOTE_COUNT);
    for (let i = 0; i < MOTE_COUNT; i++) {
      posX[i] = MOTE_SPECS[i].x0;
      posY[i] = MOTE_SPECS[i].y0;
    }

    let atlasCanvas: HTMLCanvasElement | null = null;
    let atlasSlices: GlyphSlice[] = [];

    const releaseAtlas = () => {
      if (atlasCanvas) {
        atlasCanvas.width = 0;
        atlasCanvas.height = 0;
        atlasCanvas = null;
      }
      atlasSlices = [];
    };

    const disposeRenderBuffers = () => {
      ctx.clearRect(0, 0, width, height);
      canvas.width = 0;
      canvas.height = 0;
      width = 0;
      height = 0;
      activeDpr = 0;
      releaseAtlas();
    };

    const ensureSpriteAtlas = (dpr: number) => {
      if (atlasCanvas && dpr === activeDpr) return;
      releaseAtlas();
      const built = buildMoteSpriteAtlas(dpr);
      if (built) {
        atlasCanvas = built.atlas;
        atlasSlices = built.slices;
      }
    };

    const updateBounds = () => {
      const rect = canvas.getBoundingClientRect();
      canvasLeft = rect.left;
      canvasTop = rect.top;
      lastScrollY = window.scrollY;
      boundsDirty = false;
    };

    const applyDimensions = (nextW: number, nextH: number) => {
      if (nextW <= 0 || nextH <= 0) return;
      const dpr = Math.min(window.devicePixelRatio || 1, MAX_CANVAS_DPR);
      if (nextW === width && nextH === height && dpr === activeDpr && canvas.width > 0) return;
      width = nextW;
      height = nextH;
      ensureSpriteAtlas(dpr);
      activeDpr = dpr;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      boundsDirty = true;
    };

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      applyDimensions(parent.clientWidth, parent.clientHeight);
    };

    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse' || !isCanvasVisible || !isPageVisible) return;
      if (boundsDirty || window.scrollY !== lastScrollY) updateBounds();
      mx = e.clientX - canvasLeft;
      my = e.clientY - canvasTop;
    };

    const handleLeave = () => {
      mx = -9999;
      my = -9999;
    };

    const attachPointerListeners = () => {
      if (pointerActive) return;
      window.addEventListener('pointermove', handleMove, { passive: true });
      window.addEventListener('pointerleave', handleLeave, { passive: true });
      pointerActive = true;
    };

    const detachPointerListeners = () => {
      if (!pointerActive) return;
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
      pointerActive = false;
      mx = -9999;
      my = -9999;
    };

    const tick = (t: number) => {
      if (!isCanvasVisible || !isPageVisible || isReducedMotion) {
        rafId = 0;
        lastTime = 0;
        return;
      }

      if (width === 0 || height === 0 || !atlasCanvas) {
        resize();
        if (width === 0 || height === 0 || !atlasCanvas) {
          rafId = requestAnimationFrame(tick);
          return;
        }
      }

      // Normalize to 60Hz baseline and clamp frame delta after pause/tab switch
      const dt = lastTime > 0 ? Math.min((t - lastTime) * 0.06, 2.5) : 1;
      lastTime = t;

      ctx.clearRect(0, 0, width, height);

      const waveXTime = t * 0.0008;
      const waveYTime = t * 0.0007;

      for (let g = 0; g < MOTE_ALPHAS.length; g++) {
        const indices = MOTE_ALPHA_GROUPS[g];
        ctx.globalAlpha = MOTE_ALPHAS[g];

        for (let k = 0; k < indices.length; k++) {
          const i = indices[k];
          const spec = MOTE_SPECS[i];

          let nx = posX[i] + spec.vx * dt;
          let ny = posY[i] + spec.vy * dt;
          if (ny < -0.04) ny = 1.04;
          if (nx < -0.04) nx = 1.04;
          else if (nx > 1.04) nx = -0.04;
          posX[i] = nx;
          posY[i] = ny;

          let px = nx * width + Math.sin(waveXTime + spec.phase) * 8;
          let py = ny * height + Math.cos(waveYTime + spec.phase) * 6;

          const dx = px - mx;
          const dy = py - my;
          const distSq = dx * dx + dy * dy;
          if (distSq < 18000 && distSq > 1) {
            const push = (1 - distSq / 18000) * 14;
            const invDist = 1 / Math.sqrt(distSq);
            px += dx * invDist * push;
            py += dy * invDist * push;
          }

          const slice = atlasSlices[spec.sizeIdx];
          ctx.drawImage(
            atlasCanvas,
            slice.sx,
            0,
            slice.sw,
            slice.sh,
            px - slice.halfCss,
            py - slice.halfCss,
            slice.cssSize,
            slice.cssSize
          );
        }
      }

      ctx.globalAlpha = 1;
      rafId = requestAnimationFrame(tick);
    };

    const syncLoopState = () => {
      if (isCanvasVisible && isPageVisible && !isReducedMotion) {
        attachPointerListeners();
        if (!rafId) {
          lastTime = 0;
          rafId = requestAnimationFrame(tick);
        }
      } else {
        detachPointerListeners();
        if (rafId) {
          cancelAnimationFrame(rafId);
          rafId = 0;
        }
        lastTime = 0;
        if (isReducedMotion) {
          disposeRenderBuffers();
        }
      }
    };

    // Determine initial intersection immediately for deep-linked visits (#scents, #faq, etc.)
    const initRect = canvas.getBoundingClientRect();
    isCanvasVisible =
      initRect.bottom > 0 &&
      initRect.top < window.innerHeight &&
      initRect.right > 0 &&
      initRect.left < window.innerWidth;

    let sizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined' && canvas.parentElement) {
      sizeObserver = new ResizeObserver((entries) => {
        if (isReducedMotion) return;
        const entry = entries[0];
        if (entry) {
          applyDimensions(entry.contentRect.width, entry.contentRect.height);
        }
      });
      sizeObserver.observe(canvas.parentElement);
    }

    let intersectionObserver: IntersectionObserver | null = null;
    if (typeof IntersectionObserver !== 'undefined') {
      intersectionObserver = new IntersectionObserver(
        (entries) => {
          isCanvasVisible = entries[0]?.isIntersecting ?? false;
          boundsDirty = true;
          syncLoopState();
        },
        { threshold: 0 }
      );
      intersectionObserver.observe(canvas);
    }

    const handleVisibilityChange = () => {
      isPageVisible = !document.hidden;
      syncLoopState();
    };

    const handleMotionChange = (e: MediaQueryListEvent) => {
      isReducedMotion = e.matches;
      syncLoopState();
    };

    window.addEventListener('resize', resize, { passive: true });
    document.addEventListener('visibilitychange', handleVisibilityChange);
    motionQuery.addEventListener('change', handleMotionChange);

    if (!isReducedMotion && isCanvasVisible) {
      resize();
    }
    syncLoopState();

    return () => {
      if (rafId) cancelAnimationFrame(rafId);
      detachPointerListeners();
      sizeObserver?.disconnect();
      intersectionObserver?.disconnect();
      window.removeEventListener('resize', resize);
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      motionQuery.removeEventListener('change', handleMotionChange);
      disposeRenderBuffers();
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="absolute inset-0 w-full h-full pointer-events-none opacity-85"
    />
  );
};

export const Hero: React.FC<HeroProps> = React.memo(({ onOpenOrder, hasScrolled = false }) => {
  return (
    <section
      id="hero"
      className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 md:pt-36 md:pb-20 overflow-x-clip overflow-hidden"
    >
      {/* Background radial gradients & subtle interactive gold dust */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10 [contain:layout_paint_style]" aria-hidden="true">
        <div className="absolute -top-12 left-1/3 -translate-x-1/2 w-[120vw] max-w-[900px] h-[640px] rounded-full bg-[radial-gradient(ellipse_at_50%_38%,rgba(110,18,36,0.34)_0%,rgba(47,7,16,0.16)_46%,transparent_74%)]" />
        <div className="absolute -top-4 sm:-top-10 right-[calc(25%-120px)] w-[520px] sm:w-[680px] h-[520px] sm:h-[680px] rounded-full bg-[radial-gradient(circle,rgba(212,175,55,0.09)_0%,rgba(212,175,55,0.04)_38%,transparent_72%)]" />
        <AmbientGoldMotes />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div
          className="animate-hero-enter grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
        >
          {/* Left / Top: Editorial Headline + Single Primary CTA */}
          <div className="lg:col-span-7 text-left space-y-5">
            <p className="text-xs sm:text-sm font-medium tracking-[0.08em] text-[#D4AF37] lining-nums">
              {DROP_CONFIG.dropNumber} · {DROP_CONFIG.editionLabel} · Limited {DROP_CONFIG.maxBottles} Bottles
            </p>

            <h1 className="font-cinzel text-fluid-display font-bold tracking-tight text-white">
              Fine European Perfumes.{' '}
              <span className="gold-gradient-text block mt-1.5 sm:mt-2">
                Compounded By NUZA.
              </span>
            </h1>

            <p className="text-fluid-lead text-[#E2D4C6] max-w-[54ch] font-light">
              Pure grade-A fine fragrance oils compounded at{' '}
              <strong className="text-[#F6E3B4] font-semibold">{OIL_CONCENTRATION_LABEL}</strong>.{' '}
              No water-down shortcuts—built to last from morning lectures through evening campus life.
            </p>

            <div className="pt-1 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={onOpenOrder}
                className="w-full sm:w-auto min-h-[48px] px-8 py-4 rounded-xl font-bold text-sm tracking-wider uppercase btn-gold-primary gold-shimmer tactile-press inline-flex items-center justify-center gap-3 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
              </button>

              <a
                href="#custom-blend"
                className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-xl text-xs sm:text-sm tracking-wider uppercase btn-gold-outline tactile-press inline-flex items-center justify-center"
              >
                Custom Budget Blend
              </a>
            </div>
          </div>

          {/* Right / Bottom: NUZA Brand Showcase Banner + Batch Allocation Ledger */}
          <div className="lg:col-span-5 space-y-4">
            <div className="group interactive-box rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-2xl aspect-[16/9]">
              <picture className="block w-full h-full">
                <source
                  type="image/avif"
                  srcSet="/images/nuza-banner-480w.avif 480w, /images/nuza-banner-720w.avif 720w, /images/nuza-banner.avif 1024w"
                  sizes="(max-width: 1023px) calc(100vw - 32px), 428px"
                />
                <source
                  type="image/webp"
                  srcSet="/images/nuza-banner-480w.webp 480w, /images/nuza-banner-720w.webp 720w, /images/nuza-banner.webp 1024w"
                  sizes="(max-width: 1023px) calc(100vw - 32px), 428px"
                />
                <img
                  src="/images/nuza-banner.webp"
                  alt="NUZA Fragrance House signature bottle and velvet pouch"
                  width={1024}
                  height={576}
                  loading="eager"
                  fetchPriority="high"
                  decoding="async"
                  className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
                />
              </picture>
              <div aria-hidden="true" className="media-veil" />
            </div>
            <DropCountdown />
          </div>
        </div>

        {/* Subtle Architectural Scroll Cue (fades out cleanly once user starts scrolling) */}
        <div
          aria-hidden="true"
          className={`hidden md:flex flex-col items-center mt-8 transition-opacity duration-500 pointer-events-none ${hasScrolled ? 'opacity-0' : 'opacity-75'
            }`}
        >
          <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5B3A3] mb-2">
            Scroll to explore
          </span>
          <span
            className={`w-px h-7 bg-gradient-to-b from-[#D4AF37] to-transparent block ${hasScrolled ? '' : 'animate-scroll-hairline'
              }`}
          />
        </div>
      </div>
    </section>
  );
});
