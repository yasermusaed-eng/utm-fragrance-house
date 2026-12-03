import React from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import {
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  MIN_BUDGET,
  SIGNATURE_OIL_PERCENT,
  formatRM,
} from '../config/fragranceConfig';
import {
  PRODUCTS,
  SIZE_OPTIONS,
  getMinPriceForSize,
  type BottleSize,
} from '../data/fragrances';
import { usePublicStock } from '../context/StockContext';

interface OptionsSectionProps {
  onOpenOrder: (preferredSize?: BottleSize) => void;
  onOpenCustomBlend: () => void;
  onOpenCollection: () => void;
}

export const OptionsSection: React.FC<OptionsSectionProps> = React.memo(({
  onOpenOrder,
  onOpenCustomBlend,
  onOpenCollection,
}) => {
  const { stockBySize, soldOut30ml, soldOut50ml, customBlendUnavailable } = usePublicStock();
  const tier30 = SIZE_OPTIONS[0];
  const tier50 = SIZE_OPTIONS[1];
  const min30 = getMinPriceForSize('30ml');
  const min50 = getMinPriceForSize('50ml');

  return (
    <section
      id="options"
      aria-labelledby="options-heading"
      className="surface-section py-8 sm:py-12 border-b border-[#D4AF37]/18"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-6 text-left">
        <h2 id="options-heading" className="font-cinzel text-fluid-h2 font-bold text-white">
          Choose Your Bottle Option
        </h2>

        <button
          type="button"
          onClick={onOpenCollection}
          className="btn-gold-outline tactile-press px-4 py-2.5 rounded-lg text-xs inline-flex items-center gap-2 self-start sm:self-auto cursor-pointer"
        >
          <span>Browse All {PRODUCTS.length} Scents</span>
          <ArrowRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
        </button>
      </div>

      {/* Strictly 3 Options — One Clearly Marked Recommended */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-stretch">
        {/* Option 1: 50ml Popular Bottle (Recommended) */}
        <div
          data-testid="option-card-50ml"
          className="surface-panel surface-panel-featured surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-4 text-left"
        >
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="font-cinzel text-lg sm:text-xl font-bold text-white lining-nums">
                {tier50.size} · {tier50.label}
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#D4AF37] text-[#140306] text-xs font-bold">
                Recommended
              </span>
            </div>

            <div className="text-xl sm:text-2xl font-cinzel font-bold text-[#F6E3B4] lining-nums">
              From {formatRM(min50)}
            </div>

            <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed">
              {tier50.sprayEstimate} in <strong className="text-[#F6E3B4] font-semibold">{LINEUP_TIERS_LABEL}</strong>{' '}
              <span className="text-xs text-[#B8A79A]">({SIGNATURE_OIL_PERCENT}% / {INTENSE_OIL_PERCENT}% oil)</span>.{' '}
              <span className="text-xs font-semibold text-[#F6E3B4] lining-nums">
                {soldOut50ml ? 'Sold out' : `${stockBySize['50ml'].left} of ${stockBySize['50ml'].total} left`}
              </span>
            </p>
          </div>

          <button
            type="button"
            disabled={soldOut50ml}
            onClick={() => onOpenOrder('50ml')}
            className="btn-gold-primary tactile-press w-full px-4 py-3 rounded-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {soldOut50ml ? '50ml Sold Out' : 'Order 50ml Bottle'}
          </button>
        </div>

        {/* Option 2: 30ml Pocket Edition */}
        <div
          data-testid="option-card-30ml"
          className="surface-panel surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-4 text-left"
        >
          <div className="space-y-2.5">
            <span className="font-cinzel text-lg sm:text-xl font-bold text-white lining-nums block">
              {tier30.size} · {tier30.label}
            </span>

            <div className="text-xl sm:text-2xl font-cinzel font-bold text-[#F6E3B4] lining-nums">
              From {formatRM(min30)}
            </div>

            <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed">
              {tier30.sprayEstimate} in <strong className="text-[#F6E3B4] font-semibold">{LINEUP_TIERS_LABEL}</strong>{' '}
              <span className="text-xs text-[#B8A79A]">({SIGNATURE_OIL_PERCENT}% / {INTENSE_OIL_PERCENT}% oil)</span>. Built for daily carry.{' '}
              <span className="text-xs font-semibold text-[#F6E3B4] lining-nums">
                {soldOut30ml ? 'Sold out' : `${stockBySize['30ml'].left} of ${stockBySize['30ml'].total} left`}
              </span>
            </p>
          </div>

          <button
            type="button"
            disabled={soldOut30ml}
            onClick={() => onOpenOrder('30ml')}
            className="btn-gold-outline tactile-press w-full px-4 py-3 rounded-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {soldOut30ml ? '30ml Sold Out' : 'Order 30ml Bottle'}
          </button>
        </div>

        {/* Option 3: Custom Budget Blend (Zero ml / % oil leak per custom-blend-rules) */}
        <div
          data-testid="option-card-custom"
          className="surface-panel surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-4 text-left"
        >
          <div className="space-y-2.5">
            <span className="font-cinzel text-lg sm:text-xl font-bold text-white block">
              Custom Budget Blend
            </span>

            <div className="text-xl sm:text-2xl font-cinzel font-bold text-[#F6E3B4] lining-nums">
              From {formatRM(MIN_BUDGET)}
            </div>

            <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed">
              Tell us your budget and we are here to help YOU. You will get the exact perfume that you&apos;ve picked.
            </p>
          </div>

          <button
            type="button"
            disabled={customBlendUnavailable}
            onClick={onOpenCustomBlend}
            className="btn-gold-outline tactile-press w-full px-4 py-3 rounded-lg text-xs uppercase tracking-wider cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
          >
            {customBlendUnavailable ? 'Currently Unavailable' : 'Open Custom Blend'}
          </button>
        </div>
      </div>
      </div>
    </section>
  );
});
