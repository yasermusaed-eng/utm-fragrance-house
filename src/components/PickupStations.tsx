import React from 'react';
import { PICKUP_STATIONS } from '../data/fragrances';
import { Check, Clock, MapPin, ShieldCheck } from '@phosphor-icons/react';
import { DROP_CONFIG, formatRM } from '../config/fragranceConfig';
import { DropCountdown } from './DropCountdown';

export const PickupStations: React.FC = React.memo(() => {
  return (
    <section id="pickup" className="py-10 sm:py-14 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto">
        <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2.5 lining-nums">
          {formatRM(0)} Campus Pickup
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-3">
          Campus Pickup Hubs &amp; Policies
        </h2>
        <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
          No shipping fees. Pick up at 3 UTM &amp; Taman U spots—we confirm the date and time with you on WhatsApp.
        </p>
      </div>

      {/* Stations Grid (Strictly 3 options, Arked Meranti highlighted as Recommended) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {PICKUP_STATIONS.map((station, idx) => {
          const isRecommended = station.id === 'meranti';
          return (
            <div
              key={station.id}
              className={`surface-panel surface-panel-hover p-5 sm:p-6 rounded-xl flex flex-col justify-between group text-left ${
                isRecommended ? 'border-2 border-[#D4AF37]' : ''
              }`}
            >
              <div>
                <div className="flex items-center justify-between gap-2 mb-4">
                  <span className="w-9 h-9 rounded-lg bg-[#240710] border border-[#D4AF37]/35 flex items-center justify-center font-cinzel font-bold text-sm text-[#F6E3B4] lining-nums">
                    0{idx + 1}
                  </span>
                  {isRecommended ? (
                    <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-lg bg-[#D4AF37] text-[#140306] font-bold">
                      Recommended · {formatRM(0)}
                    </span>
                  ) : (
                    <span className="text-xs uppercase tracking-wider px-2.5 py-1 rounded-lg bg-emerald-950/80 text-emerald-300 border border-emerald-500/35 font-semibold">
                      Active Hub · {formatRM(0)}
                    </span>
                  )}
                </div>

                <h3 className="font-cinzel text-xl font-bold text-white mb-4 group-hover:text-[#F6E3B4] transition-colors">
                  {station.name}
                </h3>

                <div className="space-y-3 mb-4 text-xs">
                  <div className="flex items-start gap-2.5">
                    <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#B8A79A] block font-semibold">
                        Location
                      </span>
                      <span className="text-[#E2D4C6] font-medium">{station.location}</span>
                    </div>
                  </div>

                  <div className="flex items-start gap-2.5">
                    <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                    <div>
                      <span className="text-xs uppercase tracking-wider text-[#B8A79A] block font-semibold">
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
                <Check className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>Smell-test &amp; Cash / DuitNow QR on pickup</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Assurance banner */}
      <div className="surface-panel rounded-xl p-6 sm:p-7 flex flex-col sm:flex-row items-center justify-between gap-6 border border-[#D4AF37]/30">
        <div className="flex items-start sm:items-center gap-4 text-left">
          <div className="w-12 h-12 rounded-lg bg-[#240710] border border-[#D4AF37]/40 flex items-center justify-center text-[#D4AF37] shrink-0">
            <ShieldCheck className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h3 className="font-cinzel text-base sm:text-lg font-bold text-white">
              Test Before You Pay
            </h3>
            <p className="text-xs sm:text-sm text-[#D8C7B8] mt-1">
              We bring official tester strips to every pickup hub so you can spray and evaluate the scent before paying.
            </p>
          </div>
        </div>
      </div>

      {/* Drop 01 Batch & Compounding Policy */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 items-start">
        <DropCountdown />
        <div className="surface-panel rounded-xl p-5 sm:p-6 text-left space-y-3">
          <h3 className="font-cinzel text-base font-bold text-[#F6E3B4]">
            {DROP_CONFIG.dropNumber} · {DROP_CONFIG.editionLabel} Policy
          </h3>
          <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed">
            {DROP_CONFIG.dropNumber} is our official campus debut, capped at exactly {DROP_CONFIG.maxBottles} numbered bottles (#01/{DROP_CONFIG.maxBottles} to #{DROP_CONFIG.maxBottles}/{DROP_CONFIG.maxBottles}). Every bottle in this drop includes physical compounding certification and access to future community refills.
          </p>
          <p className="text-xs text-[#B8A79A] leading-relaxed">
            Independent student compounders; not affiliated with designer trademark holders.
          </p>
        </div>
      </div>
    </section>
  );
});
