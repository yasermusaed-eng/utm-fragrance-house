import React from 'react';
import { CheckCircle, ShoppingBag, X } from '@phosphor-icons/react';
import { useCartActions, useCartToast } from '../context/CartContext';

export const CartToast: React.FC = React.memo(() => {
  const toast = useCartToast();
  const { openDrawer, dismissToast } = useCartActions();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 pointer-events-none"
    >
      {toast && (
        <div
          key={toast.id}
          role="status"
          data-testid="cart-toast"
          className="animate-toast-enter pointer-events-auto surface-modal rounded-[10px] border border-[#D4AF37]/50 p-3.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-emerald-950 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
              <CheckCircle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-white truncate">
                {toast.message}
              </p>
              {toast.subtext && (
                <p className="text-xs text-[#F6E3B4] truncate lining-nums">
                  {toast.subtext}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              className="btn-gold-outline min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>View Cart</span>
            </button>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="btn-ghost w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
