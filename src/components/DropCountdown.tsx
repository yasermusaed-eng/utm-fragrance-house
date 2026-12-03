import React from 'react';
import { CheckCircle, Package } from '@phosphor-icons/react';
import { DROP_CONFIG } from '../config/fragranceConfig';
import { usePublicStock } from '../context/StockContext';

export const DropCountdown: React.FC = () => {
  const { stockBySize } = usePublicStock();
  const stock30 = stockBySize['30ml'];
  const stock50 = stockBySize['50ml'];

  return (
    <div className="w-full">
      <div className="rounded-[10px] surface-panel border border-[#D4AF37]/35 p-5 sm:p-6 text-left">
        <div className="flex flex-col gap-4">
          <div className="flex items-center justify-between gap-2 flex-wrap">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-[0.14em] text-[#D4AF37]">
              <Package className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>{DROP_CONFIG.dropNumber} Bottle Availability</span>
            </span>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-emerald-950/80 border border-emerald-500/45 text-xs font-bold uppercase tracking-[0.12em] text-emerald-300">
              <CheckCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>{DROP_CONFIG.openStateLabel}</span>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 lining-nums">
            <div className="surface-box rounded-lg border border-[#D4AF37]/30 p-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-white">30ml Bottles</span>
                <span className={stock30.left <= 0 ? 'text-rose-300 font-bold' : 'text-[#F6E3B4] font-bold'}>
                  {stock30.left <= 0 ? 'Sold out' : `${stock30.left} of ${stock30.total} left`}
                </span>
              </div>
              <div className="w-full h-2 rounded bg-[#0e0205] border border-[#D4AF37]/20 overflow-hidden">
                <div
                  className="h-full w-full bg-[#D4AF37] origin-left transition-transform duration-200 ease-out"
                  style={{
                    transform: `scaleX(${stock30.total > 0 ? Math.min(1, stock30.left / stock30.total) : 0})`,
                  }}
                />
              </div>
            </div>

            <div className="surface-box rounded-lg border border-[#D4AF37]/30 p-3.5">
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="font-bold text-white">50ml Bottles</span>
                <span className={stock50.left <= 0 ? 'text-rose-300 font-bold' : 'text-[#F6E3B4] font-bold'}>
                  {stock50.left <= 0 ? 'Sold out' : `${stock50.left} of ${stock50.total} left`}
                </span>
              </div>
              <div className="w-full h-2 rounded bg-[#0e0205] border border-[#D4AF37]/20 overflow-hidden">
                <div
                  className="h-full w-full bg-[#D4AF37] origin-left transition-transform duration-200 ease-out"
                  style={{
                    transform: `scaleX(${stock50.total > 0 ? Math.min(1, stock50.left / stock50.total) : 0})`,
                  }}
                />
              </div>
            </div>
          </div>

          <p className="text-xs text-[#C9B7A7] lining-nums">
            {DROP_CONFIG.dropNumber} includes {stock30.total} × 30ml and {stock50.total} × 50ml bottles sealed with crimped silver atomizers · {DROP_CONFIG.liveSubtext}.
          </p>
        </div>
      </div>
    </div>
  );
};
