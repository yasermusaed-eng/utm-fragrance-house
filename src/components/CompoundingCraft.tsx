import React, { useState } from 'react';
import { Flask, Medal, SlidersHorizontal } from '@phosphor-icons/react';
import {
  DEFAULT_BOTTLE_SIZE,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  OIL_CONCENTRATION,
  TIER_NAMES,
} from '../config/fragranceConfig';
import { SIZE_OPTIONS, type BottleSize } from '../data/fragrances';

const CRAFT_STEPS = [
  {
    step: '01',
    title: 'Pure Fragrance Oils',
    desc: 'European and Arabian aromatic oils matched to each scent profile—no fillers.',
  },
  {
    step: '02',
    title: 'Graduated Pipette Blending',
    desc: `Measured for ${LINEUP_TIERS_LABEL} (${OIL_CONCENTRATION}% & ${INTENSE_OIL_PERCENT}% oil) using an odorless cosmetic carrier.`,
  },
  {
    step: '03',
    title: 'Crimped Silver Atomizers',
    desc: 'Sealed with metallic silver fine-mist sprayers to slow evaporation.',
  },
];

export const CompoundingCraft: React.FC = React.memo(() => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>(DEFAULT_BOTTLE_SIZE);

  const activeSizeOption = SIZE_OPTIONS.find((s) => s.size === selectedSize) || SIZE_OPTIONS[1];
  const volumeMl = activeSizeOption.ml;
  const oilMl = ((volumeMl * OIL_CONCENTRATION) / 100).toFixed(1);
  const alcoholMl = ((volumeMl * (100 - OIL_CONCENTRATION)) / 100).toFixed(1);

  return (
    <section id="craft" className="surface-section-deep border-t border-[#D4AF37]/15 py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-10 items-center">
        {/* Left: Editorial Narrative + 3-Step Craft Process */}
        <div className="text-left">
          <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2.5">
            3-Step Compounding Process
          </span>
          <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-4">
            Built Pure as {LINEUP_TIERS_LABEL}
          </h2>

          <p className="text-sm sm:text-base text-[#D8C7B8] leading-relaxed mb-6">
            Every NUZA bottle is hand-compounded to keep projection and longevity strong throughout the day, adjusting naturally in humid or rainy weather:
          </p>

          <div className="space-y-3.5">
            {CRAFT_STEPS.map((item) => (
              <div
                key={item.step}
                className="surface-panel surface-panel-hover p-4 rounded-[10px] flex items-start gap-4"
              >
                <span className="w-10 h-10 rounded-lg bg-[#D4AF37] text-[#140306] font-cinzel text-sm font-extrabold flex items-center justify-center shrink-0 lining-nums">
                  {item.step}
                </span>
                <div>
                  <h3 className="text-white text-sm sm:text-base font-bold font-cinzel">
                    {item.title}
                  </h3>
                  <p className="text-xs text-[#C9B7A7] mt-1 leading-relaxed">
                    {item.desc}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Right: Interactive Volumetric Laboratory Card */}
        <div>
          <div className="surface-panel p-6 sm:p-7 rounded-[10px] border border-[#D4AF37]/35">
            {/* Formulation Header */}
            <div className="flex items-center justify-between gap-2 pb-4 border-b border-white/10 mb-5 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-lg bg-[#240710] border border-[#D4AF37]/35 flex items-center justify-center text-[#F6E3B4]">
                  <Flask className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white lining-nums">
                    {selectedSize} Compounding Spec
                  </h3>
                  <span className="text-xs text-[#B8A79A] uppercase tracking-wider">
                    {LINEUP_TIERS_LABEL} ({OIL_CONCENTRATION}% &amp; {INTENSE_OIL_PERCENT}% oil)
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/35 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                Drop 01 Spec
              </span>
            </div>

            {/* Interactive Bottle Size Switcher */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#F6E3B4] font-semibold flex items-center gap-1.5">
                  <SlidersHorizontal className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                  <span>Select Bottle Size</span>
                </span>
                <span className="text-xs text-[#D4AF37] font-mono lining-nums">{TIER_NAMES.signature} · {OIL_CONCENTRATION}% oil</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SIZE_OPTIONS.map((opt) => {
                  const isSelected = opt.size === selectedSize;
                  return (
                    <button
                      key={opt.size}
                      type="button"
                      onClick={() => setSelectedSize(opt.size)}
                      aria-pressed={isSelected}
                      className={`min-h-[48px] py-2.5 px-3 rounded-lg text-center text-xs font-bold cursor-pointer tactile-press ${
                        isSelected
                          ? 'btn-gold-active'
                          : 'btn-gold-option hover:text-white'
                      }`}
                    >
                      <div className="lining-nums text-sm font-extrabold">{opt.size}</div>
                      <div className="text-xs font-medium opacity-90 leading-none mt-1">
                        {opt.label}{opt.badge ? ' · Recommended' : ''}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Ratio Bar */}
            <div className="surface-box mb-5 p-4 rounded-[10px] border border-white/10">
              <div className="flex justify-between text-xs font-semibold mb-2 gap-2 flex-wrap">
                <span className="text-[#F6E3B4] lining-nums">{TIER_NAMES.signature} · {OIL_CONCENTRATION}% oil ({oilMl} ml)</span>
                <span className="text-[#C9B7A7] lining-nums">{100 - OIL_CONCENTRATION}% Carrier ({alcoholMl} ml)</span>
              </div>
              <div className="w-full h-3.5 rounded-lg bg-[#0e0205] p-0.5 border border-[#D4AF37]/35 overflow-hidden">
                <div className="w-full h-full rounded-lg bg-[#340b15] overflow-hidden">
                  <div
                    className="w-full h-full rounded-lg bg-[#D4AF37] origin-left transition-transform duration-200 ease-out"
                    style={{ transform: `scaleX(${OIL_CONCENTRATION / 100})` }}
                  />
                </div>
              </div>
              <div className="flex justify-between text-xs text-[#B8A79A] mt-2">
                <span>Concentrated Projection Core</span>
                <span>Odorless Cosmetic Carrier</span>
              </div>
            </div>

            {/* Technical Metric Cards */}
            <div className="grid grid-cols-2 gap-3 mb-5">
              <div className="surface-box p-3.5 rounded-lg border border-white/10">
                <span className="text-xs text-[#B8A79A] uppercase block font-semibold">Longevity &amp; Climate</span>
                <span className="font-cinzel text-base font-bold text-white block mt-0.5">Strong All-Day Hold</span>
                <span className="text-xs text-[#E2D4C6] block mt-0.5 leading-snug">
                  Varies naturally in humid or rainy weather
                </span>
              </div>

              <div className="surface-box p-3.5 rounded-lg border border-white/10">
                <span className="text-xs text-[#B8A79A] uppercase block font-semibold">Spray Count</span>
                <span className="font-cinzel text-base font-bold text-white block mt-0.5 lining-nums">
                  {activeSizeOption.sprayEstimate.split(' ')[0]} Sprays
                </span>
                <span className="text-xs text-[#F6E3B4]">{activeSizeOption.label}</span>
              </div>
            </div>

            {/* Bottom Formulator Note */}
            <div className="surface-box p-3.5 rounded-lg border border-[#D4AF37]/25 flex items-center gap-3">
              <Medal className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <p className="text-xs text-[#D8C7B8] leading-snug">
                <strong className="text-[#F6E3B4]">{TIER_NAMES.signature}:</strong>{' '}
                Each {selectedSize} bottle holds {oilMl} ml of fragrance oil ({OIL_CONCENTRATION}% oil), upgradable to {TIER_NAMES.intense} ({INTENSE_OIL_PERCENT}% oil).
              </p>
            </div>
          </div>
        </div>
      </div>
      </div>
    </section>
  );
});
