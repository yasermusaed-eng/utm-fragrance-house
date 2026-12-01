import React from 'react';
import { Sparkles } from 'lucide-react';
import { DROP_CONFIG } from '../config/fragranceConfig';

interface MobileBottomBarProps {
  onOpenOrder: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = ({ onOpenOrder }) => {
  return (
    <div
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 glass-floating border-t border-[#D4AF37]/30 px-4 pt-2.5 pb-safe shadow-[0_-10px_30px_rgba(0,0,0,0.75)]"
      role="region"
      aria-label="Quick Mobile Actions"
    >
      <div className="max-w-lg mx-auto">
        <button
          type="button"
          onClick={onOpenOrder}
          className="w-full btn-gold-primary gold-shimmer rounded-xl px-4 py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Sparkles className="w-4 h-4" aria-hidden="true" />
          <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
        </button>
      </div>
    </div>
  );
};
