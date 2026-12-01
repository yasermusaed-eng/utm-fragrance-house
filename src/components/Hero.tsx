import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { DropCountdown } from './DropCountdown';

interface HeroProps {
  onOpenOrder: () => void;
}

export const Hero: React.FC<HeroProps> = ({ onOpenOrder }) => {
  return (
    <section className="relative pt-24 pb-10 sm:pt-32 sm:pb-14 md:pt-36 md:pb-16 overflow-x-clip overflow-hidden">
      {/* Background radial gradients constrained cleanly inside section bounds */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none -z-10" aria-hidden="true">
        <div className="absolute top-0 left-1/3 -translate-x-1/2 w-[100vw] max-w-[720px] h-[520px] bg-gradient-to-b from-[#6e1224]/35 via-[#2f0710]/20 to-transparent blur-3xl rounded-full" />
        <div className="absolute top-28 right-1/4 w-[280px] sm:w-[360px] h-[280px] sm:h-[360px] bg-[#D4AF37]/10 blur-[110px] rounded-full" />
      </div>

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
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
                className="w-full sm:w-auto min-h-[48px] px-8 py-4 rounded-xl font-bold text-sm tracking-wider uppercase btn-gold-primary gold-shimmer inline-flex items-center justify-center gap-3 cursor-pointer"
              >
                <Sparkles className="w-4 h-4" aria-hidden="true" />
                <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
              </button>

              <a
                href="#custom-blend"
                className="w-full sm:w-auto min-h-[48px] px-6 py-3.5 rounded-xl text-xs sm:text-sm tracking-wider uppercase btn-gold-outline inline-flex items-center justify-center"
              >
                Custom Budget Blend
              </a>
            </div>
          </div>

          {/* Right / Bottom: NUZA Brand Showcase Banner + Batch Allocation Ledger */}
          <div className="lg:col-span-5 space-y-4">
            <div className="rounded-2xl overflow-hidden border border-[#D4AF37]/35 shadow-2xl bg-[#120306] aspect-[16/9]">
              <img
                src="/images/nuza-banner.webp"
                alt="NUZA Fragrance House signature bottle and velvet pouch"
                width={1024}
                height={576}
                loading="eager"
                decoding="async"
                className="w-full h-full object-cover object-center"
              />
            </div>
            <DropCountdown />
          </div>
        </motion.div>
      </div>
    </section>
  );
};
