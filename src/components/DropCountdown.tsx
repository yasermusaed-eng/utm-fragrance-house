import React, { useState, useEffect } from 'react';
import { Flame, CheckCircle2, Clock } from 'lucide-react';
import { DROP_DATE, DROP_CONFIG, DROP_CLAIMED_BOTTLES } from '../config/fragranceConfig';
import { getClaimedLocalBottlesCount, ORDERS_UPDATED_EVENT } from '../utils/orderSummaryLite';

const TARGET_TIMESTAMP = new Date(DROP_DATE).getTime();

function computeTimeLeft(targetMs: number) {
  const difference = targetMs - Date.now();
  if (difference <= 0 || Number.isNaN(difference)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isOpen: true };
  }
  return {
    days: Math.floor(difference / (1000 * 60 * 60 * 24)),
    hours: Math.floor((difference / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((difference / 1000 / 60) % 60),
    seconds: Math.floor((difference / 1000) % 60),
    isOpen: false,
  };
}

export const DropCountdown: React.FC = () => {
  const [timeLeft, setTimeLeft] = useState(() => computeTimeLeft(TARGET_TIMESTAMP));
  const [localSold, setLocalSold] = useState(() => getClaimedLocalBottlesCount());

  useEffect(() => {
    let interval: ReturnType<typeof setInterval> | null = null;

    if (TARGET_TIMESTAMP > Date.now()) {
      interval = setInterval(() => {
        const next = computeTimeLeft(TARGET_TIMESTAMP);
        setTimeLeft(next);
        if (next.isOpen && interval) {
          clearInterval(interval);
          interval = null;
        }
      }, 1000);
    }

    const handleOrdersUpdated = () => {
      setLocalSold(getClaimedLocalBottlesCount());
    };
    window.addEventListener(ORDERS_UPDATED_EVENT, handleOrdersUpdated);
    window.addEventListener('storage', handleOrdersUpdated);

    return () => {
      if (interval) clearInterval(interval);
      window.removeEventListener(ORDERS_UPDATED_EVENT, handleOrdersUpdated);
      window.removeEventListener('storage', handleOrdersUpdated);
    };
  }, []);

  const claimedCount = Math.min(DROP_CONFIG.maxBottles, DROP_CLAIMED_BOTTLES + localSold);
  const progressPercent = Math.round((claimedCount / DROP_CONFIG.maxBottles) * 100);

  return (
    <div className="w-full">
      <div className="relative overflow-hidden rounded-2xl glass-panel glass-panel-hover border border-[#D4AF37]/35 p-5 sm:p-6 shadow-2xl text-left">
        <div className="flex flex-col gap-5 relative z-10">
          
          {/* Top: Scarcity Progress Bar (X / 70 bottles claimed) */}
          <div className="space-y-2.5">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.14em] text-[#D4AF37]">
                <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                <span>{DROP_CONFIG.dropNumber} Batch Allocation</span>
              </span>
              <span className="text-xs font-bold text-[#F6E3B4] lining-nums">
                {claimedCount} / {DROP_CONFIG.maxBottles} bottles claimed
              </span>
            </div>

            {/* Scarcity Progress Bar */}
            <div
              className="w-full h-3 rounded-full bg-[#120306] border border-[#D4AF37]/30 p-0.5 overflow-hidden"
              role="progressbar"
              aria-valuenow={claimedCount}
              aria-valuemin={0}
              aria-valuemax={DROP_CONFIG.maxBottles}
              aria-label={`${claimedCount} of ${DROP_CONFIG.maxBottles} Drop 01 bottles claimed`}
            >
              <div
                className="w-full h-full rounded-full bg-gradient-to-r from-[#D4AF37] via-[#F6E3B4] to-[#D4AF37] origin-left transition-transform duration-700"
                style={{ transform: `scaleX(${progressPercent / 100})` }}
              />
            </div>

            <p className="text-[11px] sm:text-xs text-[#C9B7A7] lining-nums">
              Serial numbers <strong className="text-white">#01/{DROP_CONFIG.maxBottles}</strong> to{' '}
              <strong className="text-white">#{DROP_CONFIG.maxBottles}/{DROP_CONFIG.maxBottles}</strong> · Includes compounding certificate.
            </p>
          </div>

          {/* Bottom: Countdown or "Pre-orders open" Status */}
          <div className="border-t border-[#D4AF37]/20 pt-4 flex flex-col items-start justify-center">
            {timeLeft.isOpen ? (
              <div className="w-full flex flex-col items-center md:items-end text-center md:text-right">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-950/75 border border-emerald-500/45 text-xs font-bold uppercase tracking-[0.16em] text-emerald-300">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                  <span>{DROP_CONFIG.openStateLabel}</span>
                </div>
                <span className="text-[11px] text-[#C9B7A7] mt-2">
                  {DROP_CONFIG.liveSubtext}
                </span>
              </div>
            ) : (
              <div className="w-full flex flex-col items-center md:items-end">
                <div className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#F6E3B4] mb-2">
                  <Clock className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                  <span>Drop Countdown</span>
                </div>
                <div className="flex items-center gap-1.5">
                  {[
                    { val: timeLeft.days, label: 'Days' },
                    { val: timeLeft.hours, label: 'Hrs' },
                    { val: timeLeft.minutes, label: 'Mins' },
                    { val: timeLeft.seconds, label: 'Secs' },
                  ].map((unit, idx) => (
                    <React.Fragment key={unit.label}>
                      {idx > 0 && <span className="text-[#D4AF37] font-bold">:</span>}
                      <div className="interactive-box flex flex-col items-center border border-[#D4AF37]/30 rounded-lg px-2.5 py-1.5 min-w-[48px]">
                        <span className="font-cinzel text-base sm:text-lg font-bold text-[#F6E3B4] lining-nums leading-none">
                          {String(unit.val).padStart(2, '0')}
                        </span>
                        <span className="text-[9px] uppercase tracking-wider text-[#B8A79A] mt-0.5">
                          {unit.label}
                        </span>
                      </div>
                    </React.Fragment>
                  ))}
                </div>
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
};
