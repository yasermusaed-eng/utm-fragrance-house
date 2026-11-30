import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Beaker, Award, Sliders } from 'lucide-react';
import { OIL_CONCENTRATION, OIL_CONCENTRATION_LABEL, DEFAULT_BOTTLE_SIZE } from '../config/fragranceConfig';
import { SIZE_OPTIONS, type BottleSize } from '../data/fragrances';

const CRAFT_STEPS = [
  {
    step: '01',
    title: 'Pure Fine Fragrance Extracts',
    desc: 'We source grade-A European and Arabian aromatic oils matched to iconic designer and niche profiles—never watered-down filler mixes.',
  },
  {
    step: '02',
    title: `Precision ${OIL_CONCENTRATION}% Volumetric Blending`,
    desc: `Every flacon is graduated-pipetted to an exact ${OIL_CONCENTRATION_LABEL} using odorless cosmetic perfumer's carrier.`,
  },
  {
    step: '03',
    title: 'Hermetic Gold Atomizer Crimp',
    desc: 'Bottles are hermetically crimped with heavy-mist metallic gold atomizers so delicate top notes never evaporate in transit.',
  },
];

export const CompoundingCraft: React.FC = () => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>(DEFAULT_BOTTLE_SIZE);

  const activeSizeOption = SIZE_OPTIONS.find(s => s.size === selectedSize) || SIZE_OPTIONS[1];
  const volumeMl = activeSizeOption.ml;
  const oilMl = ((volumeMl * OIL_CONCENTRATION) / 100).toFixed(1);
  const alcoholMl = ((volumeMl * (100 - OIL_CONCENTRATION)) / 100).toFixed(1);

  return (
    <section id="craft" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center">
        
        {/* Left: Editorial Narrative + 3-Step Craft Process */}
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          className="text-left"
        >
          <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-3">
            3-Step Laboratory Craft Process
          </span>
          <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-5">
            Built Pure at {OIL_CONCENTRATION_LABEL}
          </h2>
          
          <p className="text-sm sm:text-base text-[#D8C7B8] leading-relaxed mb-7">
            Commercial clone sprays dilute down to 5%–10% to cut costs, vanishing within 90 minutes in Johor’s humidity. Every NUZA Fragrance House bottle follows a strict three-step lab standard:
          </p>

          {/* Numbered 3 Steps */}
          <div className="space-y-4">
            {CRAFT_STEPS.map(item => (
              <div
                key={item.step}
                className="p-4 rounded-2xl bg-[#160409] border border-[#D4AF37]/25 flex items-start gap-4 hover:border-[#D4AF37]/50 transition-colors"
              >
                <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#F6E3B4] to-[#D4AF37] text-[#140306] font-cinzel text-sm font-extrabold flex items-center justify-center flex-shrink-0 lining-nums shadow-md">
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
        </motion.div>

        {/* Right: Interactive Volumetric Laboratory Card */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.15 }}
          transition={{ duration: 0.5, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
          className="relative"
        >
          <div className="glass-panel p-6 sm:p-8 rounded-3xl border border-[#D4AF37]/35 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" aria-hidden="true" />

            {/* Formulation Header */}
            <div className="flex items-center justify-between gap-2 pb-5 border-b border-white/10 mb-5 flex-wrap">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#F6E3B4]">
                  <Beaker className="w-5 h-5" aria-hidden="true" />
                </div>
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white lining-nums">
                    {selectedSize} Compounding Spec
                  </h3>
                  <span className="text-[11px] text-[#B8A79A] uppercase tracking-wider">
                    {OIL_CONCENTRATION_LABEL}
                  </span>
                </div>
              </div>
              <span className="px-2.5 py-1 rounded-full bg-emerald-950/70 border border-emerald-500/35 text-emerald-300 text-[10px] font-bold uppercase tracking-wider">
                Laboratory Grade
              </span>
            </div>

            {/* Interactive Bottle Size Switcher (44px+ targets) */}
            <div className="mb-5">
              <div className="flex items-center justify-between text-xs mb-2">
                <span className="text-[#F6E3B4] font-semibold flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Select Flacon Size</span>
                </span>
                <span className="text-[11px] text-[#D4AF37] font-mono lining-nums">{OIL_CONCENTRATION}% Fine Oil</span>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                {SIZE_OPTIONS.map(opt => {
                  const isSelected = opt.size === selectedSize;
                  return (
                    <button
                      key={opt.size}
                      type="button"
                      onClick={() => setSelectedSize(opt.size)}
                      aria-pressed={isSelected}
                      className={`min-h-[48px] py-2.5 px-3 rounded-xl text-center border text-xs font-bold transition-all cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-[#F6E3B4] to-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/30'
                          : 'bg-[#150408] text-[#E0D0C2] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                      }`}
                    >
                      <div className="lining-nums text-sm font-extrabold">{opt.size}</div>
                      <div className="text-[10px] font-medium opacity-90 leading-none mt-1">
                        {opt.label}
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Visual Ratio Bar */}
            <div className="mb-6 bg-[#140306] p-4 rounded-2xl border border-white/10">
              <div className="flex justify-between text-xs font-semibold mb-2 gap-2 flex-wrap">
                <span className="text-[#F6E3B4] lining-nums">{OIL_CONCENTRATION}% Pure Oil ({oilMl} ml)</span>
                <span className="text-[#C9B7A7] lining-nums">{100 - OIL_CONCENTRATION}% Carrier ({alcoholMl} ml)</span>
              </div>
              <div className="w-full h-4 rounded-full bg-[#0e0205] p-0.5 border border-[#D4AF37]/35 flex overflow-hidden">
                <div
                  className="h-full rounded-l-full bg-gradient-to-r from-[#F6E3B4] to-[#D4AF37] shadow-[0_0_10px_#D4AF37] transition-all duration-500"
                  style={{ width: `${OIL_CONCENTRATION}%` }}
                />
                <div
                  className="h-full rounded-r-full bg-[#340b15] transition-all duration-500"
                  style={{ width: `${100 - OIL_CONCENTRATION}%` }}
                />
              </div>
              <div className="flex justify-between text-[11px] text-[#B8A79A] mt-2">
                <span>Concentrated Projection Core</span>
                <span>Odorless Cosmetic Carrier</span>
              </div>
            </div>

            {/* Technical Metric Cards */}
            <div className="grid grid-cols-2 gap-3 mb-6">
              <div className="p-3.5 bg-[#140306] rounded-xl border border-white/10">
                <span className="text-[10px] text-[#B8A79A] uppercase block font-semibold">Longevity Test</span>
                <span className="font-cinzel text-base font-bold text-white block mt-0.5 lining-nums">8–12+ Hours</span>
                <span className="text-[11px] text-emerald-300">Tested in 32°C lecture halls</span>
              </div>

              <div className="p-3.5 bg-[#140306] rounded-xl border border-white/10">
                <span className="text-[10px] text-[#B8A79A] uppercase block font-semibold">Spray Longevity</span>
                <span className="font-cinzel text-base font-bold text-white block mt-0.5 lining-nums">
                  {activeSizeOption.sprayEstimate.split(' ')[0]} Sprays
                </span>
                <span className="text-[11px] text-[#F6E3B4]">{activeSizeOption.label}</span>
              </div>
            </div>

            {/* Bottom Formulator Note */}
            <div className="p-3.5 bg-[#18040b] rounded-xl border border-[#D4AF37]/25 flex items-center gap-3">
              <Award className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
              <p className="text-xs text-[#D8C7B8] leading-snug">
                <strong className="text-[#F6E3B4]">Compounder Standard:</strong>{' '}
                Every bottle contains a full {oilMl} ml of pure un-cut aromatic oil extract at {OIL_CONCENTRATION_LABEL}.
              </p>
            </div>

          </div>
        </motion.div>

      </div>

    </section>
  );
};
