import React from 'react';
import {
  SIZE_OPTIONS,
  getMinPriceForSize,
  getMaxPriceForSize,
  getPriceTiersSummary,
  type BottleSize
} from '../data/fragrances';
import { Check, Sparkle } from '@phosphor-icons/react';
import {
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  formatRM,
} from '../config/fragranceConfig';

interface PricingSectionProps {
  onOpenOrder: (preselectedSize?: BottleSize) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = React.memo(({ onOpenOrder }) => {
  const priceTiers = getPriceTiersSummary();

  return (
    <section id="pricing" className="surface-section-deep py-12 sm:py-16 border-t border-[#D4AF37]/20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2.5">
            Campus Pricing
          </span>
          <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-3">
            {SIZE_OPTIONS.length} Bottle Sizes
          </h2>
          <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
            Available in <strong className="text-[#F6E3B4]">{LINEUP_TIERS_LABEL}</strong>{' '}
            <span className="text-xs sm:text-sm text-[#B8A79A]">
              ({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)
            </span>{' '}
            and sealed with crimped silver atomizers.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch max-w-4xl mx-auto">
          {SIZE_OPTIONS.map((tier) => {
            const isHero = tier.size === '50ml';
            const minPrice = getMinPriceForSize(tier.size);
            const maxPrice = getMaxPriceForSize(tier.size);

            return (
              <div
                key={tier.size}
                className={`relative rounded-[10px] p-6 sm:p-8 flex flex-col justify-between surface-panel surface-panel-hover ${
                  isHero ? 'surface-panel-featured' : ''
                }`}
              >
                {tier.badge && (
                  <div className="inline-flex self-start mb-3 px-3 py-1 rounded-lg bg-[#D4AF37] text-[#140306] text-xs font-extrabold uppercase tracking-wider">
                    {tier.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-cinzel text-2xl font-bold text-white lining-nums">{tier.size}</span>
                    <span className="text-xs text-[#C9B7A7] font-semibold">{tier.label}</span>
                  </div>

                  <div className="flex items-baseline gap-1.5 my-4 lining-nums">
                    <span className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
                      {minPrice === maxPrice ? formatRM(minPrice) : `${formatRM(minPrice)}–${maxPrice}`}
                    </span>
                    <span className="text-xs text-[#B8A79A] ml-1">/ {TIER_NAMES.signature}</span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed mb-5">
                    {tier.description}
                  </p>

                  <div className="surface-box p-4 rounded-lg border border-[#D4AF37]/25 mb-5 space-y-2.5 text-xs">
                    <span className="text-xs uppercase tracking-wider text-[#D4AF37] font-bold block">
                      Pricing By Scent ({tier.size})
                    </span>
                    {priceTiers.map((group) => {
                      const sigPrice = tier.size === '30ml' ? group.price30 : group.price50;
                      const intPrice = tier.size === '30ml' ? group.intense30 : group.intense50;
                      return (
                        <div key={`${group.price30}-${group.price50}`} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#D8C7B8] truncate">
                            {group.productNames.length > 2
                              ? `${group.count} Scents (${group.productNames[0]}, ...)`
                              : group.productNames.join(', ')}
                          </span>
                          <span className="font-semibold text-[#F6E3B4] shrink-0 lining-nums">
                            {TIER_NAMES.signature} {formatRM(sigPrice)} · {TIER_NAMES.intense} {formatRM(intPrice)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-3 pt-4 border-t border-white/10 mb-7 text-xs text-[#E2D4C6]">
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span className="lining-nums">{tier.sprayEstimate}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span className="lining-nums">
                        {TIER_NAMES.signature}{' '}
                        <span className="text-[#B8A79A]">({SIGNATURE_OIL_PERCENT}% oil)</span> ·{' '}
                        {TIER_NAMES.intense}{' '}
                        <span className="text-[#B8A79A]">({INTENSE_OIL_PERCENT}% oil)</span>
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span>Crimped metallic silver atomizer</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                      <span>Free delivery to Melawis Apartments &amp; Desa Skudai, RM 3 to all UTM Hostels, or RM 0 campus pickup</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOrder(tier.size)}
                  className={`w-full py-3.5 px-4 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer lining-nums tactile-press ${
                    isHero ? 'btn-gold-primary' : 'btn-gold-outline'
                  }`}
                >
                  <Sparkle className="w-4 h-4" aria-hidden="true" />
                  <span>Select {tier.size} in Checkout</span>
                </button>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
