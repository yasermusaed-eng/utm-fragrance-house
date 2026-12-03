import React from 'react';
import {
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  LINEUP_TIERS_WITH_OIL,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  formatRM,
} from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE, SIZE_OPTIONS } from '../data/fragrances';

const SPEC_ITEMS = [
  {
    id: 'concentration',
    title: LINEUP_TIERS_LABEL,
    desc: `${TIER_NAMES.signature} (${SIGNATURE_OIL_PERCENT}% oil) and ${TIER_NAMES.intense} (${INTENSE_OIL_PERCENT}% oil) blends sealed with crimped metallic silver atomizers.`,
    featured: true,
  },
  {
    id: 'longevity',
    title: 'All-Day Hold',
    desc: 'Strong all-day projection that shifts naturally in humid or rainy weather.',
    featured: false,
  },
  {
    id: 'pricing',
    title: `From ${formatRM(MIN_BOTTLE_PRICE)} · ${formatRM(0)} Pickup`,
    desc: `${SIZE_OPTIONS.length} bottle sizes (30ml & 50ml) with free pickup at Arked Meranti, PSZ Library & Melawis Apartment.`,
    featured: false,
  },
];

export const ValueCards: React.FC = React.memo(() => {
  return (
    <section aria-label="Brand Highlights" className="surface-section py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="surface-panel rounded-[10px] p-6 text-left">
        <p className="text-sm text-[#E2D4C6] leading-relaxed">
          Independent fragrance compounders at Universiti Teknologi Malaysia offering {LINEUP_TIERS_WITH_OIL} at student prices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SPEC_ITEMS.map((item) => (
          <div
            key={item.id}
            className={`surface-panel surface-panel-hover rounded-[10px] p-5 sm:p-6 text-left flex flex-col justify-between gap-2 ${
              item.featured ? 'surface-panel-featured' : ''
            }`}
          >
            <h2 className="text-lg sm:text-xl font-bold text-[#F6E3B4] font-cinzel lining-nums leading-snug">
              {item.title}
            </h2>
            <p className="text-xs sm:text-sm text-[#C9B7A7] leading-relaxed">
              {item.desc}
            </p>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
});
