import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { CheckCircle2, ShoppingBag, X } from 'lucide-react';
import { useCart } from '../context/CartContext';

export const CartToast: React.FC = () => {
  const { toast, openDrawer, dismissToast } = useCart();

  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="fixed bottom-20 md:bottom-6 right-4 left-4 sm:left-auto sm:w-96 z-50 pointer-events-none"
    >
      <AnimatePresence>
        {toast && (
          <motion.div
            key={toast.id}
            role="status"
            initial={{ opacity: 0, y: 18, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            data-testid="cart-toast"
            className="pointer-events-auto glass-modal rounded-2xl border border-[#D4AF37]/50 p-3.5 shadow-[0_18px_45px_rgba(0,0,0,0.85)] flex items-center justify-between gap-2.5"
          >
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-full bg-emerald-500/20 border border-emerald-400/40 flex items-center justify-center text-emerald-300 shrink-0">
                <CheckCircle2 className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <p className="text-xs font-bold text-white truncate">
                  {toast.message}
                </p>
                {toast.subtext && (
                  <p className="text-[11px] text-[#F6E3B4] truncate lining-nums">
                    {toast.subtext}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={openDrawer}
                className="min-h-[44px] px-3 py-2 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/45 hover:bg-[#D4AF37] hover:text-[#140306] text-xs font-bold text-[#F6E3B4] transition-colors inline-flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
                <span>View Cart</span>
              </button>

              <button
                type="button"
                onClick={dismissToast}
                aria-label="Dismiss notification"
                className="w-11 h-11 rounded-full text-[#B8A79A] hover:text-white hover:bg-white/10 flex items-center justify-center transition-colors cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};
