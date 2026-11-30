import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Sliders } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { DropCountdown } from './DropCountdown';

interface HeroProps {
  onOpenOrder: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenOrder }) => {
  return (
    <section className="relative pt-20 pb-8 sm:pt-32 sm:pb-14 md:pt-40 md:pb-16 overflow-x-clip overflow-hidden">
      {/* Background radial gradients constrained cleanly inside section bounds */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[100vw] max-w-[720px] h-[520px] bg-gradient-to-b from-[#6e1224]/35 via-[#2f0710]/20 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-32 left-1/4 w-[280px] sm:w-[360px] h-[280px] sm:h-[360px] bg-[#D4AF37]/10 blur-[110px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
        
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
        >
          {/* Founders Drop Pill */}
          <div className="inline-flex items-center gap-2 px-3 sm:px-4 py-1.5 rounded-full bg-[#20060c] border border-[#D4AF37]/45 shadow-inner mb-4 sm:mb-6 max-w-full">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse shadow-[0_0_8px_#34d399] shrink-0" aria-hidden="true" />
            <span className="text-[10px] sm:text-xs font-semibold tracking-[0.12em] sm:tracking-[0.2em] text-[#F6E3B4] uppercase lining-nums">
              {DROP_CONFIG.dropNumber} · {DROP_CONFIG.editionLabel} · Limited {DROP_CONFIG.maxBottles} Bottles
            </span>
          </div>

          {/* Brand Main Title (Fluid clamp typography) */}
          <h1 className="font-cinzel text-fluid-display font-bold tracking-tight text-white max-w-4xl mx-auto mb-4 sm:mb-6">
            Fine European Perfumes.{' '}
            <span className="gold-gradient-text block mt-1.5 sm:mt-2">
              Compounded By NUZA.
            </span>
          </h1>

          {/* Value Proposition Description */}
          <p className="text-fluid-lead text-[#E2D4C6] max-w-2xl mx-auto font-light mb-6 sm:mb-9">
            Pure grade-A fine fragrance oils compounded at{' '}
            <strong className="text-[#F6E3B4] font-semibold">{OIL_CONCENTRATION_LABEL}</strong>.{' '}
            No water-down shortcuts—built to last from morning lectures through evening campus life.
          </p>

          {/* 1 Primary CTA + 1 Secondary CTA */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4 mb-7 sm:mb-10">
            <button
              type="button"
              onClick={onOpenOrder}
              className="w-full sm:w-auto px-8 py-4 rounded-xl font-bold text-sm tracking-wider uppercase btn-gold-primary gold-shimmer flex items-center justify-center gap-3 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
            </button>

            <a
              href="#custom-blend"
              className="w-full sm:w-auto px-8 py-4 rounded-xl text-sm tracking-wider uppercase btn-gold-outline flex items-center justify-center gap-2.5"
            >
              <Sliders className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Custom Budget Blend</span>
            </a>
          </div>
        </motion.div>

        {/* Scarcity Indicator + Countdown */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3, delay: 0.05 }}
        >
          <DropCountdown />
        </motion.div>

      </div>
    </section>
  );
};
