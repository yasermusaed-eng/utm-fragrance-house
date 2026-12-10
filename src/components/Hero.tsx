import React from 'react';
import { Check, Sparkle } from '@phosphor-icons/react';
import {
  DROP_CONFIG,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  SIGNATURE_OIL_PERCENT,
  formatRM,
} from '../config/fragranceConfig';
import { UTM_HOSTELS_DELIVERY_FEE } from '../config/pricing';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';

interface HeroProps {
  onOpenOrder: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({ onOpenOrder }) => {
  return (
    <section
      id="hero"
      className="surface-hero pt-18 pb-6 sm:pt-24 sm:pb-12 border-b border-[#D4AF37]/20"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-10 items-center">
          {/* Left / Top: What NUZA Is, Scannable Offer Strip, One Primary CTA */}
          <div className="lg:col-span-7 text-left space-y-3 sm:space-y-4">
            <h1 className="font-cinzel text-fluid-display font-bold text-white">
              Signature Scents.{' '}
              <span className="text-[#D4AF37] block mt-1">
                Compounded By NUZA.
              </span>
            </h1>

            <p className="text-sm sm:text-base text-[#E2D4C6] max-w-[52ch] leading-relaxed">
              Hand-compounded as{' '}
              <strong className="text-[#F6E3B4] font-semibold">{LINEUP_TIERS_LABEL}</strong>{' '}
              <span className="text-xs sm:text-sm text-[#B8A79A] lining-nums">
                ({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)
              </span>{' '}
              for strong all-day hold in Malaysian weather.
            </p>

            {/* Clean Mobile-First Offer & Fulfillment Strip (Zero counting clutter) */}
            <div className="surface-panel rounded-[10px] p-3 sm:p-3.5 max-w-lg border border-[#D4AF37]/35">
              <div className="grid grid-cols-3 gap-2 text-center sm:text-left lining-nums">
                <div className="rounded-lg bg-[#160408] border border-[#D4AF37]/20 px-2.5 py-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#B8A79A] block">
                    {DROP_CONFIG.dropNumber}
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-[#F6E3B4] block mt-0.5">
                    From {formatRM(MIN_BOTTLE_PRICE)}
                  </strong>
                </div>
                <div className="rounded-lg bg-[#160408] border border-[#D4AF37]/20 px-2.5 py-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#B8A79A] block">
                    Campus Hubs
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-emerald-300 block mt-0.5">
                    {formatRM(0)} Pickup
                  </strong>
                </div>
                <div className="rounded-lg bg-[#160408] border border-[#D4AF37]/20 px-2.5 py-2">
                  <span className="text-[11px] uppercase tracking-wider text-[#B8A79A] block">
                    UTM Hostels
                  </span>
                  <strong className="text-xs sm:text-sm font-bold text-white block mt-0.5">
                    {formatRM(UTM_HOSTELS_DELIVERY_FEE)} Delivery
                  </strong>
                </div>
              </div>
              <div className="mt-2.5 pt-2 border-t border-[#D4AF37]/15 flex items-center justify-between gap-2 text-xs text-[#D8C7B8]">
                <span className="inline-flex items-center gap-1.5">
                  <Check className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                  <span>30ml Pocket &amp; 50ml Popular Bottles</span>
                </span>
                <span className="text-[11px] text-[#F6E3B4] font-semibold shrink-0">
                  DuitNow QR
                </span>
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
            <div className="surface-panel surface-panel-hover rounded-[10px] overflow-hidden border border-[#D4AF37]/30 aspect-[2/1] sm:aspect-[16/9] group">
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
                  className="w-full h-full object-contain sm:object-cover object-center bg-[#100205] card-media-img"
                />
              </picture>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
