import React from 'react';
import { OIL_CONCENTRATION, formatRM } from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE, SIZE_OPTIONS } from '../data/fragrances';

const SPEC_ITEMS = [
  {
    id: 'concentration',
    title: `${OIL_CONCENTRATION}% Oil`,
    desc: 'High-potency European concentrate sealed with crimped metallic gold atomizers.',
  },
  {
    id: 'longevity',
    title: 'All-Day Longevity',
    desc: 'Strong all-day projection from high oil purity—naturally softens or adapts depending on humid or rainy weather.',
  },
  {
    id: 'pricing',
    title: `From ${formatRM(MIN_BOTTLE_PRICE)}`,
    desc: `Student-conscious pricing across ${SIZE_OPTIONS.length} bottle sizes (30ml & 50ml).`,
  },
  {
    id: 'pickup',
    title: `${formatRM(0)} Pickup`,
    desc: 'Zero delivery fees at Arked Meranti, PSZ Library & Melawis Apartment (Taman U).',
  },
];

export const ValueCards: React.FC = React.memo(() => {
  return (
    <section aria-label="Brand Highlights" className="py-8 sm:py-10 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {SPEC_ITEMS.map((item) => (
          <div
            key={item.id}
            className="glass-panel glass-panel-hover rounded-2xl p-5 sm:p-6 text-left flex flex-col justify-between gap-2"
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
