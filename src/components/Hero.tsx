import React from 'react';
import { Sparkle } from '@phosphor-icons/react';
import {
  DROP_CONFIG,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  SIGNATURE_OIL_PERCENT,
  formatRM,
} from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';
import { usePublicStock } from '../context/StockContext';

interface HeroProps {
  onOpenOrder: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({ onOpenOrder }) => {
  const { stockBySize } = usePublicStock();
  const stock30 = stockBySize['30ml'];
  const stock50 = stockBySize['50ml'];

  return (
    <section
      id="hero"
      className="surface-hero pt-20 pb-8 sm:pt-24 sm:pb-12 border-b border-[#D4AF37]/20"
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
              Hand-compounded as{' '}
              <strong className="text-[#F6E3B4] font-semibold">{LINEUP_TIERS_LABEL}</strong>{' '}
              <span className="text-xs sm:text-sm text-[#B8A79A] lining-nums">
                ({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)
              </span>{' '}
              for strong all-day hold in Malaysian weather.
            </p>

            {/* Live Per-Size Bottle Availability Strip (real-time Drop 01 allocation) */}
            <div
              data-testid="hero-stock-strip"
              className="surface-panel rounded-[10px] p-3.5 space-y-2.5 max-w-lg border border-[#D4AF37]/40"
            >
              <div className="flex items-center justify-between gap-2 text-xs flex-wrap lining-nums">
                <span className="font-semibold text-[#F6E3B4]">
                  {DROP_CONFIG.dropNumber} · From {formatRM(MIN_BOTTLE_PRICE)} · {formatRM(0)} Pickup
                </span>
                <span className="text-[11px] font-bold uppercase tracking-wider px-2 py-0.5 rounded bg-[#D4AF37]/15 border border-[#D4AF37]/40 text-[#F6E3B4]">
                  Limited Batch
                </span>
              </div>
              <div className="grid grid-cols-2 gap-2.5 lining-nums">
                {([
                  { label: '30ml', stock: stock30 },
                  { label: '50ml', stock: stock50 },
                ] as const).map(({ label, stock }) => {
                  const pct = stock.total > 0 ? Math.max(0, Math.min(100, Math.round((stock.left / stock.total) * 100))) : 0;
                  const isOut = stock.left <= 0;
                  const isLow = stock.left > 0 && stock.left <= 15;
                  return (
                    <div
                      key={label}
                      className="rounded-lg bg-[#160408] border border-[#D4AF37]/25 px-3 py-2 space-y-1.5"
                    >
                      <div className="flex items-baseline justify-between gap-1.5">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#D8C7B8]">
                          {label}
                        </span>
                        <strong
                          className={`text-sm sm:text-base font-bold ${
                            isOut ? 'text-rose-300' : isLow ? 'text-amber-300' : 'text-[#F6E3B4]'
                          }`}
                        >
                          {isOut ? 'Sold out' : `${stock.left}/${stock.total} left`}
                        </strong>
                      </div>
                      <div className="h-1.5 w-full rounded-full bg-[#2b0812] overflow-hidden">
                        <div
                          className={`h-full rounded-full ${
                            isOut ? 'bg-rose-400/70' : isLow ? 'bg-amber-400' : 'bg-[#D4AF37]'
                          }`}
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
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
