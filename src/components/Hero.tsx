import React, { useEffect, useState } from 'react';
import { Sparkle } from '@phosphor-icons/react';
import { DROP_CLAIMED_BOTTLES, DROP_CONFIG, OIL_CONCENTRATION_LABEL, formatRM } from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';
import { getClaimedLocalBottlesCount, ORDERS_UPDATED_EVENT } from '../utils/orderSummaryLite';

interface HeroProps {
  onOpenOrder: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({ onOpenOrder }) => {
  const [localSold, setLocalSold] = useState(() => getClaimedLocalBottlesCount());

  useEffect(() => {
    const sync = () => setLocalSold(getClaimedLocalBottlesCount());
    window.addEventListener(ORDERS_UPDATED_EVENT, sync);
    window.addEventListener('storage', sync);
    return () => {
      window.removeEventListener(ORDERS_UPDATED_EVENT, sync);
      window.removeEventListener('storage', sync);
    };
  }, []);

  const claimedCount = Math.min(DROP_CONFIG.maxBottles, DROP_CLAIMED_BOTTLES + localSold);
  const progressPercent = Math.round((claimedCount / DROP_CONFIG.maxBottles) * 100);

  return (
    <section
      id="hero"
      className="pt-20 pb-8 sm:pt-24 sm:pb-12 border-b border-[#D4AF37]/12"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10 items-center">
          {/* Left / Top: What NUZA Is, Single Offer Strip, One Primary CTA */}
          <div className="lg:col-span-7 text-left space-y-3.5 sm:space-y-4">
            <h1 className="font-cinzel text-fluid-display font-bold text-white">
              Signature Scents.{' '}
              <span className="text-[#D4AF37] block mt-1">
                Compounded By NUZA.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#E2D4C6] max-w-[52ch] leading-relaxed">
              Hand-compounded at{' '}
              <strong className="text-[#F6E3B4] font-semibold">{OIL_CONCENTRATION_LABEL}</strong>{' '}
              for strong all-day hold in Malaysian weather.
            </p>

            {/* Unified Drop 01 Status & Pricing Strip */}
            <div className="surface-panel rounded-lg p-3 space-y-2 max-w-lg">
              <div className="flex items-center justify-between gap-2 text-xs flex-wrap lining-nums">
                <span className="font-semibold text-[#F6E3B4]">
                  {DROP_CONFIG.dropNumber} · From {formatRM(MIN_BOTTLE_PRICE)} · {formatRM(0)} Pickup
                </span>
                <span className="text-[#B8A79A]">
                  {claimedCount} / {DROP_CONFIG.maxBottles} claimed
                </span>
              </div>
              <div
                className="w-full h-1.5 rounded bg-[#0e0205] border border-[#D4AF37]/20 overflow-hidden"
                role="progressbar"
                aria-valuenow={claimedCount}
                aria-valuemin={0}
                aria-valuemax={DROP_CONFIG.maxBottles}
                aria-label={`${claimedCount} of ${DROP_CONFIG.maxBottles} ${DROP_CONFIG.dropNumber} ${DROP_CONFIG.editionLabel} bottles claimed`}
              >
                <div
                  className="h-full w-full bg-[#D4AF37] origin-left transition-transform duration-500"
                  style={{ transform: `scaleX(${progressPercent / 100})` }}
                />
              </div>
            </div>

            <div className="pt-0.5">
              <button
                type="button"
                onClick={onOpenOrder}
                data-testid="hero-order-cta"
                className="w-full sm:w-auto min-h-[48px] px-7 py-3.5 rounded-lg font-bold text-xs sm:text-sm tracking-wider uppercase btn-gold-primary tactile-press inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <Sparkle className="w-4 h-4" aria-hidden="true" />
                <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
              </button>
            </div>
          </div>

          {/* Right / Bottom: NUZA Showcase Banner */}
          <div className="lg:col-span-5">
            <div className="surface-panel rounded-xl overflow-hidden border border-[#D4AF37]/25 aspect-[2/1] sm:aspect-[16/9]">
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
                  decoding="sync"
                  className="w-full h-full object-cover object-center"
                />
              </picture>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
