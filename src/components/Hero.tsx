import React, { useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { DropCountdown } from './DropCountdown';

interface HeroProps {
  onOpenOrder: () => void;
  hasScrolled?: boolean;
}

const AmbientGoldMotes: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId = 0;
    let width = 0;
    let height = 0;
    let mx = -9999;
    let my = -9999;

    const motes = Array.from({ length: 28 }, (_, i) => ({
      x: ((i * 73) % 100) / 100,
      y: ((i * 41) % 100) / 100,
      r: 0.9 + (i % 3) * 0.55,
      vx: ((i % 5) - 2) * 0.00012,
      vy: -0.00018 - (i % 4) * 0.00008,
      alpha: 0.14 + (i % 4) * 0.07,
      phase: i * 0.9,
    }));

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      width = parent.clientWidth;
      height = parent.clientHeight;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    const handleMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      mx = e.clientX - rect.left;
      my = e.clientY - rect.top;
    };

    const handleLeave = () => {
      mx = -9999;
      my = -9999;
    };

    resize();
    window.addEventListener('resize', resize, { passive: true });
    window.addEventListener('pointermove', handleMove, { passive: true });
    window.addEventListener('pointerleave', handleLeave, { passive: true });

    const tick = (t: number) => {
      ctx.clearRect(0, 0, width, height);
      for (const m of motes) {
        m.x += m.vx;
        m.y += m.vy;
        if (m.y < -0.04) m.y = 1.04;
        if (m.x < -0.04) m.x = 1.04;
        if (m.x > 1.04) m.x = -0.04;

        let px = m.x * width + Math.sin(t * 0.0008 + m.phase) * 8;
        let py = m.y * height + Math.cos(t * 0.0007 + m.phase) * 6;

        const dx = px - mx;
        const dy = py - my;
        const distSq = dx * dx + dy * dy;
        if (distSq < 18000 && distSq > 1) {
          const push = (1 - distSq / 18000) * 14;
          const dist = Math.sqrt(distSq);
          px += (dx / dist) * push;
          py += (dy / dist) * push;
        }

        ctx.fillStyle = `rgba(246, 227, 180, ${m.alpha})`;
        ctx.beginPath();
        ctx.arc(px, py, m.r, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tick);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', handleMove);
      window.removeEventListener('pointerleave', handleLeave);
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

export const Hero: React.FC<HeroProps> = ({ onOpenOrder, hasScrolled = false }) => {
  return (
    <section
      id="hero"
      className="relative pt-24 pb-12 sm:pt-32 sm:pb-16 md:pt-36 md:pb-20 overflow-x-clip overflow-hidden"
    >
      {/* Background radial gradients & subtle interactive gold dust */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[100vw] max-w-[720px] h-[520px] bg-gradient-to-b from-[#6e1224]/35 via-[#2f0710]/20 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-28 right-1/4 w-[280px] sm:w-[360px] h-[280px] sm:h-[360px] bg-[#D4AF37]/10 blur-[110px] rounded-full" />
        <AmbientGoldMotes />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center"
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
            <div className="group relative rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-2xl bg-[#120306] aspect-[16/9]">
              <img
                src="/images/nuza-banner.webp"
                alt="NUZA Fragrance House signature bottle and velvet pouch"
                width={1024}
                height={576}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center transition-transform duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03]"
              />
              <div aria-hidden="true" className="media-veil" />
            </div>
            <DropCountdown />
          </div>
        </motion.div>

        {/* Subtle Architectural Scroll Cue (fades out cleanly once user starts scrolling) */}
        <div
          aria-hidden="true"
          className={`hidden md:flex flex-col items-center mt-8 transition-opacity duration-500 pointer-events-none ${
            hasScrolled ? 'opacity-0' : 'opacity-75'
          }`}
        >
          <span className="text-[10px] uppercase tracking-[0.26em] text-[#C5B3A3] mb-2">
            Scroll to explore
          </span>
          <span className="w-px h-7 bg-gradient-to-b from-[#D4AF37] to-transparent block animate-scroll-hairline" />
        </div>
      </div>
    </section>
  );
};
