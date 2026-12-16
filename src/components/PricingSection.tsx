import React from 'react';
import {
  SIZE_OPTIONS,
  getMinPriceForSize,
  getMaxPriceForSize,
  getPriceTiersSummary,
  type BottleSize
} from '../data/fragrances';
import { Check } from '@phosphor-icons/react';
import {
  INTENSE_OIL_PERCENT,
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
    <section id="pricing" className="editorial-scope editorial-section bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]">
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
        <div className="text-center max-w-3xl mx-auto mb-12">
          <h2 className="editorial-h2 uppercase font-semibold text-[var(--obsidian)] mb-4">
            {SIZE_OPTIONS.length} Bottle Sizes
          </h2>
          <p className="editorial-body text-[var(--muted)] leading-relaxed mx-auto">
            Choose 30ml Pocket or 50ml Popular in{' '}
            <strong className="text-[var(--obsidian)]">{TIER_NAMES.signature}</strong> ({SIGNATURE_OIL_PERCENT}% oil) or{' '}
            <strong className="text-[var(--obsidian)]">{TIER_NAMES.intense}</strong> ({INTENSE_OIL_PERCENT}% oil).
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
                className={`bg-[var(--cream)] p-6 sm:p-8 flex flex-col justify-between border ${
                  isHero ? 'border-[var(--gold)]' : 'border-[var(--line)]'
                }`}
              >
                <div>
                  {tier.badge && (
                    <div className="inline-flex mb-4 px-2.5 py-1 bg-[var(--burgundy)] text-[var(--white)] editorial-label text-xs">
                      {tier.badge}
                    </div>
                  )}

                  <div className="flex items-center justify-between mb-2">
                    <span className="editorial-heading text-2xl font-bold text-[var(--obsidian)] lining-nums">{tier.size}</span>
                    <span className="editorial-label text-xs text-[var(--muted)]">{tier.label}</span>
                  </div>

                  <div className="flex items-baseline gap-2 my-4 lining-nums">
                    <span
                      className={`editorial-heading text-3xl font-bold ${
                        isHero ? 'text-[var(--gold-ink)]' : 'text-[var(--burgundy)]'
                      }`}
                    >
                      {minPrice === maxPrice ? formatRM(minPrice) : `${formatRM(minPrice)}–${maxPrice}`}
                    </span>
                    <span className="text-sm text-[var(--muted)]">/ {TIER_NAMES.signature}</span>
                  </div>

                  <p className="editorial-small text-[var(--muted)] leading-relaxed mb-6">
                    {tier.description}
                  </p>

                  <div className="py-4 border-t border-b border-[var(--line)] mb-6 space-y-2 text-sm">
                    <span className="editorial-label text-xs text-[var(--burgundy)] block">
                      Pricing By Scent ({tier.size})
                    </span>
                    {priceTiers.map((group) => {
                      const sigPrice = tier.size === '30ml' ? group.price30 : group.price50;
                      const intPrice = tier.size === '30ml' ? group.intense30 : group.intense50;
                      return (
                        <div key={`${group.price30}-${group.price50}`} className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1 sm:gap-3 text-sm">
                          <span className="text-[var(--muted)] min-w-0">
                            {group.productNames.length > 2
                              ? `${group.count} Scents (${group.productNames[0]}, ...)`
                              : group.productNames.join(', ')}
                          </span>
                          <span className="font-semibold text-[var(--obsidian)] shrink-0 lining-nums">
                            {TIER_NAMES.signature} {formatRM(sigPrice)} · {TIER_NAMES.intense} {formatRM(intPrice)}
                          </span>
                        </div>
                      );
                    })}
                  </div>

                  <div className="space-y-2 pt-2 mb-6 text-sm text-[var(--obsidian)]">
                    <div className="flex items-center gap-2.5">
                      <Check className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                      <span className="lining-nums">{tier.sprayEstimate}</span>
                    </div>
                  </div>
                </div>

                {isHero ? (
                  <button
                    type="button"
                    onClick={() => onOpenOrder(tier.size)}
                    className="editorial-btn editorial-btn-primary w-full mt-auto lining-nums"
                  >
                    <span>Order {tier.size}</span>
                  </button>
                ) : (
                  <div className="mt-auto text-center">
                    <button
                      type="button"
                      onClick={() => onOpenOrder(tier.size)}
                      className="editorial-text-link lining-nums"
                    >
                      <span>Order {tier.size}</span>
                    </button>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
