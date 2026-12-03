import React from 'react';
import { DROP_CONFIG, MIN_BUDGET, formatRM } from '../config/fragranceConfig';
import { PRODUCTS } from '../data/fragrances';

const HOW_IT_WORKS_STEPS = [
  {
    step: '01',
    title: 'Choose Scent or Budget',
    desc: `Pick any of ${PRODUCTS.length} scents in 30ml or 50ml, or set a Custom Budget Blend from ${formatRM(MIN_BUDGET)}.`,
  },
  {
    step: '02',
    title: 'Compounded to Order',
    desc: `Hand-compounded for ${DROP_CONFIG.dropNumber} with a numbered certificate (#01/${DROP_CONFIG.maxBottles}–#${DROP_CONFIG.maxBottles}/${DROP_CONFIG.maxBottles}).`,
  },
  {
    step: '03',
    title: 'Collect & Pay on Campus',
    desc: `Align timing on WhatsApp at Arked Meranti, PSZ Library, or Melawis Apartment (${formatRM(0)} pickup fee).`,
  },
];

export const HowItWorksSection: React.FC = React.memo(() => {
  return (
    <section
      id="how-it-works"
      aria-labelledby="how-it-works-heading"
      className="surface-section-deep py-8 sm:py-12 border-b border-[#D4AF37]/18"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-left mb-5">
        <h2 id="how-it-works-heading" className="font-cinzel text-fluid-h2 font-bold text-white">
          How It Works
        </h2>
      </div>

      <ol className="surface-panel rounded-[10px] grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D4AF37]/18">
        {HOW_IT_WORKS_STEPS.map((item) => (
          <li
            key={item.step}
            className="p-5 flex items-start gap-3.5 text-left"
          >
            <span className="surface-box w-8 h-8 rounded-lg text-[#D4AF37] font-cinzel text-xs font-bold flex items-center justify-center shrink-0 lining-nums">
              {item.step}
            </span>
            <div className="min-w-0">
              <h3 className="font-cinzel text-base font-bold text-white">
                {item.title}
              </h3>
              <p className="text-xs sm:text-sm text-[#D8C7B8] mt-1 leading-relaxed">
                {item.desc}
              </p>
            </div>
          </li>
        ))}
      </ol>
      </div>
    </section>
  );
});
