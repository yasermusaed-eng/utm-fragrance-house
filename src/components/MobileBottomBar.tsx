import React from 'react';
import { Sparkles, Sliders } from 'lucide-react';
import { DROP_CONFIG } from '../config/fragranceConfig';

interface MobileBottomBarProps {
  onOpenOrder: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = React.memo(({ onOpenOrder }) => {
  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-floating border-t border-[#D4AF37]/30 px-4 pt-2.5 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.75)]"
      role="region"
      aria-label="Quick Mobile Actions"
    >
      <div className="grid grid-cols-2 gap-2.5 max-w-lg mx-auto">
          <button
            type="button"
            onClick={onOpenOrder}
            className="btn-gold-primary gold-shimmer tactile-press rounded-xl px-4 py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4" aria-hidden="true" />
            <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
          </button>

          <a
            href="#custom-blend"
            className="btn-gold-outline tactile-press rounded-xl px-4 py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2"
          >
          <Sliders className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Custom Blend</span>
        </a>
      </div>
    </div>
  );
});
