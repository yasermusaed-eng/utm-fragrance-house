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
      className="fixed bottom-[calc(5.25rem+env(safe-area-inset-bottom))] md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 max-w-[calc(100vw-32px)] z-50 pointer-events-none"
    >
      {toast && (
        <div
          key={toast.id}
          role="status"
          data-testid="cart-toast"
          className="editorial-scope animate-toast-enter pointer-events-auto bg-[var(--obsidian)] text-[var(--white)] border border-[var(--gold)] p-3.5 flex items-center justify-between gap-2.5"
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div className="w-9 h-9 bg-[var(--burgundy)] border border-[var(--gold)]/45 flex items-center justify-center text-[var(--gold)] shrink-0">
              <CheckCircle className="w-4 h-4" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-bold text-[var(--white)] truncate">
                {toast.message}
              </p>
              {toast.subtext && (
                <p className="text-xs text-[var(--cream)] truncate lining-nums">
                  {toast.subtext}
                </p>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 shrink-0">
            <button
              type="button"
              onClick={openDrawer}
              className="editorial-btn editorial-btn-on-dark !min-h-[40px] !px-3 !py-1.5 whitespace-nowrap"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>View Cart</span>
            </button>

            <button
              type="button"
              onClick={dismissToast}
              aria-label="Dismiss notification"
              className="w-11 h-11 text-[var(--cream)] hover:text-[var(--gold)] flex items-center justify-center cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
            >
              <X className="w-4 h-4" aria-hidden="true" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
});
