import React from 'react';
import { OIL_CONCENTRATION, OIL_CONCENTRATION_LABEL, formatRM } from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE, SIZE_OPTIONS } from '../data/fragrances';

const SPEC_ITEMS = [
  {
    id: 'concentration',
    title: `${OIL_CONCENTRATION}% Oil`,
    desc: 'High-oil concentrate sealed with crimped metallic gold atomizers.',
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
    <section aria-label="Brand Highlights" className="py-8 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      <div className="surface-panel rounded-xl p-6 text-left">
        <p className="text-sm text-[#E2D4C6] leading-relaxed">
          Independent fragrance compounders at Universiti Teknologi Malaysia offering {OIL_CONCENTRATION_LABEL} at student prices.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {SPEC_ITEMS.map((item) => (
          <div
            key={item.id}
            className={`surface-panel surface-panel-hover rounded-xl p-5 sm:p-6 text-left flex flex-col justify-between gap-2 ${
              item.featured ? 'border-[#D4AF37]' : ''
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
    </section>
  );
});
