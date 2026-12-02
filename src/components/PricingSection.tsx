import React from 'react';
import {
  SIZE_OPTIONS,
  getMinPriceForSize,
  getMaxPriceForSize,
  getPriceTiersSummary,
  type BottleSize
} from '../data/fragrances';
import { Check, Sparkles } from 'lucide-react';
import {
  EXTRA_50_OIL_SURCHARGE,
  OIL_CONCENTRATION_LABEL,
  formatRM,
} from '../config/fragranceConfig';
import { useInViewReveal } from '../hooks/useInViewReveal';

interface PricingSectionProps {
  onOpenOrder: (preselectedSize?: BottleSize) => void;
}

export const PricingSection: React.FC<PricingSectionProps> = React.memo(({ onOpenOrder }) => {
  const priceTiers = getPriceTiersSummary();
  const { ref: gridRevealRef, isVisible: isGridVisible } = useInViewReveal<HTMLDivElement>({
    amount: 0.15,
  });

  return (
    <section id="pricing" className="py-16 sm:py-20 bg-gradient-to-b from-transparent via-[#140307] to-transparent">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="text-center max-w-3xl mx-auto mb-14">
          <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-3">
            Transparent Campus Pricing
          </span>
          <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-4">
            {SIZE_OPTIONS.length} Engineered Bottle Sizes
          </h2>
          <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
            Every bottle is hand-compounded at <strong className="text-[#F6E3B4]">{OIL_CONCENTRATION_LABEL}</strong> and sealed with an airtight gold atomizer to prevent evaporation.
          </p>
        </div>

        {/* 2 Size Cards Grid */}
        <div ref={gridRevealRef} className="grid grid-cols-1 md:grid-cols-2 gap-6 sm:gap-8 items-stretch max-w-4xl mx-auto">
          
          {SIZE_OPTIONS.map((tier, index) => {
            const isHero = tier.size === '50ml';
            const minPrice = getMinPriceForSize(tier.size);
            const maxPrice = getMaxPriceForSize(tier.size);

            return (
              <div
                key={tier.size}
                style={{ transitionDelay: `${index * 80}ms` }}
                className={`relative rounded-2xl p-6 sm:p-8 flex flex-col justify-between glass-panel glass-panel-hover transition-[opacity,transform] duration-[450ms] ease-[cubic-bezier(0.16,1,0.3,1)] ${
                  isGridVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
                } ${
                  isHero
                    ? 'border-2 border-[#D4AF37] shadow-2xl shadow-[#D4AF37]/20 md:-translate-y-1.5'
                    : 'border border-[#D4AF37]/30'
                }`}
              >
                {tier.badge && (
                  <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full bg-gradient-to-r from-[#F6E3B4] to-[#D4AF37] text-[#140306] text-[10px] font-extrabold uppercase tracking-widest shadow-md whitespace-nowrap">
                    {tier.badge}
                  </div>
                )}

                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="font-cinzel text-2xl font-bold text-white lining-nums">{tier.size}</span>
                    <span className="text-xs text-[#C9B7A7] font-semibold">{tier.label}</span>
                  </div>

                  {/* Computed Price Range from products.json */}
                  <div className="flex items-baseline gap-1.5 my-5 lining-nums">
                    <span className="font-cinzel text-3xl sm:text-4xl font-extrabold text-white">
                      {minPrice === maxPrice ? formatRM(minPrice) : `${formatRM(minPrice)}–${maxPrice}`}
                    </span>
                    <span className="text-xs text-[#B8A79A] ml-1">/ bottle</span>
                  </div>

                  <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed mb-5">
                    {tier.description}
                  </p>

                  {/* Dynamic Per-Tier Scent Breakdown from Catalog */}
                  <div className="interactive-box p-4 rounded-xl border border-[#D4AF37]/25 mb-5 space-y-2 text-xs">
                    <span className="text-[10px] uppercase tracking-wider text-[#D4AF37] font-bold block">
                      Pricing By Fragrance Lineup ({tier.size})
                    </span>
                    {priceTiers.map(group => {
                      const price = tier.size === '30ml' ? group.price30 : group.price50;
                      return (
                        <div key={`${group.price30}-${group.price50}`} className="flex items-center justify-between gap-2 text-xs">
                          <span className="text-[#D8C7B8] truncate">
                            {group.productNames.length > 2
                              ? `${group.count} Scents (${group.productNames[0]}, ...)`
                              : group.productNames.join(', ')}
                          </span>
                          <span className="font-semibold text-[#F6E3B4] flex-shrink-0 lining-nums">
                            {formatRM(price)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  {/* Feature Breakdown */}
                  <div className="space-y-3 pt-4 border-t border-white/10 mb-8 text-xs text-[#E2D4C6]">
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                      <span className="lining-nums">{tier.sprayEstimate}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                      <span className="lining-nums">Verified {OIL_CONCENTRATION_LABEL}</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                      <span className="lining-nums">
                        Optional 50% Oil upgrade (+{formatRM(EXTRA_50_OIL_SURCHARGE[tier.size])})
                      </span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                      <span>Crimped metallic gold atomizer</span>
                    </div>
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                      <span>Free pickup at Arked Meranti, PSZ &amp; Melawis Apartment (Taman U)</span>
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onOpenOrder(tier.size)}
                  className={`w-full py-3.5 px-4 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer lining-nums ${
                    isHero ? 'btn-gold-primary gold-shimmer' : 'btn-gold-outline'
                  }`}
                >
                  <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Choose {tier.size} (From {formatRM(minPrice)})</span>
                </button>
              </div>
            );
          })}

        </div>

      </div>
    </section>
  );
});
