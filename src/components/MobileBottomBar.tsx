import React from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { formatRM } from '../config/fragranceConfig';
import { useCart } from '../context/CartContext';

interface MobileBottomBarProps {
  visible: boolean;
  suppress?: boolean;
  onOpenOrder: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = React.memo(({
  visible,
  suppress = false,
  onOpenOrder,
}) => {
  const { totalItems, subtotal } = useCart();

  if (suppress || (!visible && totalItems <= 0)) return null;

  return (
    <div
      data-testid="mobile-sticky-order-bar"
      className="editorial-scope md:hidden fixed bottom-0 left-0 right-0 z-40 bg-[var(--white)] border-t border-[var(--line)] px-4 pt-2.5 pb-safe"
      role="region"
      aria-label="Quick Order Bar"
    >
      <div className="max-w-lg mx-auto">
        <button
          type="button"
          onClick={onOpenOrder}
          data-testid="mobile-sticky-order-button"
          className="editorial-btn editorial-btn-primary w-full min-h-[48px] px-5 py-2.5 text-xs flex items-center justify-center gap-2 lining-nums"
        >
          <span>
            {totalItems > 0 ? `Order · ${formatRM(subtotal)}` : 'Order'}
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
});
