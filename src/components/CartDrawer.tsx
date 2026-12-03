import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sparkle,
  Trash,
  X,
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import { formatRM, getTierName } from '../config/fragranceConfig';
import { PRODUCTS } from '../data/fragrances';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  onBrowseCollection?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({ onBrowseCollection }) => {
  const {
    items,
    totalItems,
    subtotal,
    isDrawerOpen,
    setDrawerOpen,
    openCheckout,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();

  const handleBrowseCollection = () => {
    setDrawerOpen(false);
    if (onBrowseCollection) {
      onBrowseCollection();
      return;
    }
    window.location.hash = 'collection';
  };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={isDrawerOpen} onOpenChange={setDrawerOpen}>
        <AnimatePresence>
          {isDrawerOpen && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-50 bg-black/80"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <motion.div
                  initial={{ x: '100%' }}
                  animate={{ x: 0 }}
                  exit={{ x: '100%' }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  data-testid="cart-drawer"
                  className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-md surface-modal border-l border-[#D4AF37]/35 flex flex-col focus:outline-none"
                >
                  {/* Header */}
                  <div className="p-5 sm:p-6 bg-[#1d050c] border-b border-[#D4AF37]/25 flex items-center justify-between gap-3">
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="w-10 h-10 rounded-lg bg-[#240710] border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4] shrink-0">
                        <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      </div>
                      <div className="min-w-0">
                        <Dialog.Title className="font-cinzel text-lg sm:text-xl font-bold text-white leading-tight">
                          Your Scent Bag
                        </Dialog.Title>
                        <Dialog.Description className="text-xs text-[#C5B3A3] mt-0.5 lining-nums">
                          {totalItems} item{totalItems === 1 ? '' : 's'} saved locally
                        </Dialog.Description>
                      </div>
                    </div>

                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close shopping cart"
                        className="btn-gold-outline w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer shrink-0"
                      >
                        <X className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  {/* Body */}
                  <div className="flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6">
                    {items.length === 0 ? (
                      <div
                        data-testid="cart-empty-state"
                        className="h-full min-h-[260px] flex flex-col items-center justify-center text-center px-4 py-8"
                      >
                        <div className="surface-box w-14 h-14 rounded-[10px] border border-[#D4AF37]/30 flex items-center justify-center text-[#D4AF37] mb-4">
                          <ShoppingBag className="w-6 h-6" aria-hidden="true" />
                        </div>
                        <h3 className="font-cinzel text-lg font-bold text-white mb-2">
                          Your Cart Is Empty
                        </h3>
                        <p className="text-xs sm:text-sm text-[#C5B3A3] max-w-xs leading-relaxed mb-6">
                          Pick from our {PRODUCTS.length} fragrances or create a Custom Budget Blend.
                        </p>
                        <button
                          type="button"
                          onClick={handleBrowseCollection}
                          className="min-h-[44px] px-6 py-3 rounded-lg btn-gold-primary text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                        >
                          <Sparkle className="w-4 h-4" aria-hidden="true" />
                          <span>Browse Collection</span>
                        </button>
                      </div>
                    ) : (
                      <ul className="space-y-3" aria-label="Cart line items">
                        <AnimatePresence initial={false}>
                          {items.map((item) => {
                            const lineTotal = item.unitPrice * item.quantity;
                            const isCustom = item.type === 'custom';

                            return (
                              <motion.li
                                layout="position"
                                initial={{ opacity: 0, x: 16 }}
                                animate={{ opacity: 1, x: 0 }}
                                exit={{ opacity: 0, x: -18 }}
                                transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                                key={item.id}
                                data-testid={`cart-item-${item.id}`}
                                data-item-type={item.type}
                                className="surface-box surface-panel-hover p-3.5 rounded-[10px] flex gap-3.5 items-start"
                              >
                                {/* Thumbnail */}
                                <div className="w-16 h-16 rounded-lg overflow-hidden bg-[#100205] border border-[#D4AF37]/25 shrink-0 flex items-center justify-center">
                                  {isCustom ? (
                                    <div
                                      className="w-full h-full bg-[#240710] flex items-center justify-center text-[#D4AF37]"
                                      aria-hidden="true"
                                    >
                                      <SlidersHorizontal className="w-6 h-6" />
                                    </div>
                                  ) : (
                                    <ProductMedia
                                      src={item.image}
                                      alt={item.name}
                                      name={item.name}
                                      family={item.family}
                                      oilPercent={item.oilPercent}
                                      loading="eager"
                                      compact
                                    />
                                  )}
                                </div>

                                {/* Info + Controls */}
                                <div className="flex-1 min-w-0">
                                  <div className="flex items-start justify-between gap-2">
                                    <div className="min-w-0">
                                      <div className="flex items-center gap-1.5 flex-wrap mb-0.5">
                                        {isCustom ? (
                                          <span className="text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-lg bg-[#240710] border border-[#D4AF37]/40 text-[#F6E3B4]">
                                            Custom Blend
                                          </span>
                                        ) : (
                                          <span className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                                            {item.family}
                                          </span>
                                        )}
                                      </div>

                                      <h3 className="font-cinzel text-sm font-bold text-white leading-snug break-words [overflow-wrap:anywhere]">
                                        {item.name}
                                      </h3>

                                      {isCustom ? (
                                        <p className="text-xs text-[#C5B3A3] mt-0.5">
                                          Hand-crafted to your budget
                                        </p>
                                      ) : (
                                        <p className="text-xs text-[#C5B3A3] mt-0.5 lining-nums">
                                          <span className="text-[#F6E3B4] font-semibold">
                                            {item.tierName || getTierName(item.oilPercent === 50 ? 50 : 30)}
                                          </span>{' '}
                                          · {item.size}{' '}
                                          <span className="text-[#B8A79A]">({item.oilPercent}% oil)</span> ·{' '}
                                          {formatRM(item.unitPrice)} each
                                        </p>
                                      )}
                                    </div>

                                    <span className="font-cinzel text-sm font-bold text-[#F6E3B4] shrink-0 lining-nums">
                                      {formatRM(lineTotal)}
                                    </span>
                                  </div>

                                  {isCustom && item.notes && (
                                    <p className="text-xs text-[#B8A79A] mt-1.5 italic break-words [overflow-wrap:anywhere]">
                                      Note: &ldquo;{item.notes}&rdquo;
                                    </p>
                                  )}

                                  <div className="mt-3 flex items-center justify-between gap-2">
                                    <div className="inline-flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        aria-label={
                                          isCustom
                                            ? `Decrease quantity for ${item.name}`
                                            : `Decrease quantity for ${item.name} ${item.size}`
                                        }
                                        disabled={item.quantity <= 1}
                                        onClick={() => updateQuantity(item.id, -1)}
                                        className="w-11 h-11 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-white flex items-center justify-center hover:bg-[#3d0b17] disabled:opacity-40 disabled:cursor-not-allowed cursor-pointer"
                                      >
                                        <Minus className="w-4 h-4" aria-hidden="true" />
                                      </button>

                                      <span
                                        aria-label="Item quantity"
                                        className="font-cinzel text-sm font-bold text-white w-7 text-center lining-nums"
                                      >
                                        {item.quantity}
                                      </span>

                                      <button
                                        type="button"
                                        aria-label={
                                          isCustom
                                            ? `Increase quantity for ${item.name}`
                                            : `Increase quantity for ${item.name} ${item.size}`
                                        }
                                        onClick={() => updateQuantity(item.id, 1)}
                                        className="w-11 h-11 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-white flex items-center justify-center hover:bg-[#3d0b17] cursor-pointer"
                                      >
                                        <Plus className="w-4 h-4" aria-hidden="true" />
                                      </button>
                                    </div>

                                    <button
                                      type="button"
                                      onClick={() => removeItem(item.id)}
                                      aria-label={
                                        isCustom
                                          ? `Remove ${item.name} from cart`
                                          : `Remove ${item.name} ${item.size} from cart`
                                      }
                                      className="tactile-press min-h-[44px] px-3 rounded-lg text-xs text-rose-300 hover:text-rose-200 hover:bg-rose-950/35 inline-flex items-center gap-1.5 cursor-pointer"
                                    >
                                      <Trash className="w-4 h-4" aria-hidden="true" />
                                      <span>Remove</span>
                                    </button>
                                  </div>
                                </div>
                              </motion.li>
                            );
                          })}
                        </AnimatePresence>
                      </ul>
                    )}
                  </div>

                  {/* Footer */}
                  {items.length > 0 && (
                    <div className="px-4 pt-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:p-6 bg-[#1d050c] border-t border-[#D4AF37]/25 space-y-4">
                      <div className="flex items-baseline justify-between gap-4">
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-white block">
                            Subtotal
                          </span>
                          <span className="text-xs text-[#B8A79A]">
                            RM 0 campus pickup at designated hubs
                          </span>
                        </div>
                        <span
                          data-testid="cart-subtotal"
                          className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums"
                        >
                          {formatRM(subtotal)}
                        </span>
                      </div>

                      <button
                        type="button"
                        onClick={openCheckout}
                        data-testid="proceed-to-checkout"
                        className="btn-gold-primary tactile-press w-full min-h-[48px] px-5 py-3 rounded-lg text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer"
                      >
                        <span>Proceed to Checkout</span>
                        <ArrowRight className="w-4 h-4" aria-hidden="true" />
                      </button>

                      <div className="flex items-center gap-2.5">
                        <button
                          type="button"
                          onClick={clearCart}
                          className="tactile-press min-h-[44px] px-4 py-2.5 rounded-lg border border-rose-500/35 text-rose-300 hover:bg-rose-950/40 text-xs font-semibold cursor-pointer"
                        >
                          Clear Cart
                        </button>

                        <Dialog.Close asChild>
                          <button
                            type="button"
                            className="min-h-[44px] flex-1 px-4 py-2.5 rounded-lg btn-gold-outline text-xs uppercase tracking-wider cursor-pointer"
                          >
                            Continue Shopping
                          </button>
                        </Dialog.Close>
                      </div>
                    </div>
                  )}
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </MotionConfig>
  );
};
