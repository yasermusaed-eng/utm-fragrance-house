import React from 'react';
import { Sparkle } from '@phosphor-icons/react';
import { useCartBadge } from '../context/CartContext';

interface MobileBottomBarProps {
  visible: boolean;
  onOpenOrder: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = React.memo(({
  visible,
  onOpenOrder,
}) => {
  const totalItems = useCartBadge();

  if (!visible) return null;

  return (
    <div
      data-testid="mobile-sticky-order-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 surface-header border-t border-[#D4AF37]/30 px-4 pt-2.5 pb-safe"
      role="region"
      aria-label="Quick Mobile Order"
    >
      <div className="max-w-lg mx-auto">
        <button
          type="button"
          onClick={onOpenOrder}
          data-testid="mobile-sticky-order-button"
          className="btn-gold-primary tactile-press rounded-lg w-full min-h-[48px] px-4 py-3 text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer lining-nums"
        >
          <Sparkle className="w-4 h-4" aria-hidden="true" />
          <span>{totalItems > 0 ? `Order (${totalItems} in Cart)` : 'Order'}</span>
        </button>
      </div>
    </div>
  );
});
