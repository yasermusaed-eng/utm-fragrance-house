import React from 'react';
import { motion } from 'framer-motion';
import { PICKUP_STATIONS } from '../data/fragrances';
import { MapPin, Clock, ShieldCheck, Check } from 'lucide-react';
import { formatRM } from '../config/fragranceConfig';

export const PickupStations: React.FC = () => {
  return (
    <section id="pickup" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-3xl mx-auto mb-14"
      >
        <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-3 lining-nums">
          {formatRM(0)} Campus Logistics
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-4">
          Campus Pickup Hubs
        </h2>
        <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
          Skip courier fees and damaged parcels. Collect your hand-compounded bottle at convenient campus stations, spray a tester strip on the spot, and pay only once satisfied.
        </p>
      </motion.div>

      {/* Stations Grid with explicit Location & Hours */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 sm:gap-8 mb-10">
        {PICKUP_STATIONS.map((station, idx) => (
          <motion.div
            key={station.id}
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.15 }}
            transition={{ duration: 0.45, delay: idx * 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="glass-panel glass-panel-hover p-6 sm:p-7 rounded-2xl flex flex-col justify-between group text-left"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <span className="w-9 h-9 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center font-cinzel font-bold text-sm text-[#F6E3B4] lining-nums">
                  0{idx + 1}
                </span>
                <span className="text-[10px] uppercase tracking-wider px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-500/35 font-semibold">
                  Active Hub · {formatRM(0)}
                </span>
              </div>

              <h3 className="font-cinzel text-xl font-bold text-white mb-4 group-hover:text-[#F6E3B4] transition-colors">
                {station.name}
              </h3>

              {/* Location & Hours Structured Rows */}
              <div className="space-y-3 mb-4 text-xs">
                <div className="flex items-start gap-2.5">
                  <MapPin className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block font-semibold">
                      Location
                    </span>
                    <span className="text-[#E2D4C6] font-medium">{station.location}</span>
                  </div>
                </div>

                <div className="flex items-start gap-2.5">
                  <Clock className="w-4 h-4 text-[#D4AF37] flex-shrink-0 mt-0.5" aria-hidden="true" />
                  <div>
                    <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block font-semibold">
                      Pickup Hours
                    </span>
                    <span className="text-[#E2D4C6] font-medium lining-nums">{station.hours}</span>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#C9B7A7] leading-relaxed">
                {station.desc}
              </p>
            </div>

            <div className="pt-4 mt-5 border-t border-white/10 flex items-center gap-2 text-xs text-[#D8C7B8]">
              <Check className="w-4 h-4 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
              <span>Smell-test &amp; Cash / DuitNow QR on pickup</span>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Assurance banner */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row items-center justify-between gap-6 border border-[#D4AF37]/30">
        <div className="flex items-start sm:items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] flex-shrink-0">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-cinzel text-base sm:text-lg font-bold text-white">
              Campus Scent Confidence Guarantee
            </h3>
            <p className="text-xs sm:text-sm text-[#D8C7B8] mt-1">
              Not sure which scent suits your skin chemistry? Our founders carry official tester strips at every pickup hub. Test in person before taking your bottle home.
            </p>
          </div>
        </div>
      </div>

    </section>
  );
};
