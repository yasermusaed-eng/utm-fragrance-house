import React from 'react';
import { ArrowRight, ShoppingBag, Sparkle } from '@phosphor-icons/react';
import { formatRM } from '../config/fragranceConfig';
import { useCart, useCartActions } from '../context/CartContext';

interface MobileBottomBarProps {
  visible: boolean;
  onOpenOrder: () => void;
}

export const MobileBottomBar: React.FC<MobileBottomBarProps> = React.memo(({
  visible,
  onOpenOrder,
}) => {
  const { totalItems, subtotal } = useCart();
  const { openDrawer } = useCartActions();

  if (!visible && totalItems <= 0) return null;

  return (
    <div
      data-testid="mobile-sticky-order-bar"
      className="md:hidden fixed bottom-0 left-0 right-0 z-40 surface-header border-t border-[#D4AF37]/30 px-3.5 pt-2.5 pb-safe"
      role="region"
      aria-label="Quick Mobile Checkout Dock"
    >
      <div className="max-w-lg mx-auto flex items-center gap-2.5">
        <button
          type="button"
          onClick={openDrawer}
          data-testid="mobile-dock-cart-button"
          aria-label={`View bag, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
          className="btn-gold-outline tactile-press min-h-[48px] px-3.5 py-2.5 rounded-lg inline-flex items-center justify-center gap-2 text-xs font-semibold cursor-pointer shrink-0 lining-nums"
        >
          <ShoppingBag className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
          <span className="whitespace-nowrap">
            {totalItems > 0 ? `${totalItems} · ${formatRM(subtotal)}` : 'Bag (0)'}
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenOrder}
          data-testid="mobile-sticky-order-button"
          className="btn-gold-primary tactile-press flex-1 min-w-0 min-h-[48px] px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer lining-nums"
        >
          {totalItems > 0 ? (
            <>
              <span className="truncate">Checkout · {formatRM(subtotal)}</span>
              <ArrowRight className="w-4 h-4 shrink-0" aria-hidden="true" />
            </>
          ) : (
            <>
              <Sparkle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Quick Order</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
});
