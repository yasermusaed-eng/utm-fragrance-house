import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowRight,
  Minus,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Trash,
} from '@phosphor-icons/react';
import { useCart } from '../context/CartContext';
import {
  FULFILLMENT_SUMMARY_SHORT,
} from '../config/pricing';
import { formatRM, getTierName } from '../config/fragranceConfig';
import { PRODUCTS } from '../data/fragrances';
import { EditorialDrawer } from './editorial/EditorialDrawer';
import { EmptyState } from './editorial/EmptyState';
import { EDITORIAL_EASE } from './editorial/motion';
import { ProductMedia } from './ProductMedia';

interface CartDrawerProps {
  onBrowseCollection?: () => void;
  onCheckout?: () => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  onBrowseCollection,
  onCheckout,
}) => {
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
    <EditorialDrawer
      open={isDrawerOpen}
      onOpenChange={setDrawerOpen}
      lockId="cart-drawer"
      side="right"
      mobileBottomSheet
      testId="cart-drawer"
      widthClass="w-full md:w-[480px]"
      title="Your Scent Bag"
      description={`${totalItems} item${totalItems === 1 ? '' : 's'} saved locally`}
      closeLabel="Close shopping cart"
      headerLeft={
        <div className="w-10 h-10 bg-[var(--cream)] border border-[var(--line)] flex items-center justify-center text-[var(--burgundy)] shrink-0">
          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
        </div>
      }
      footer={
        items.length > 0 ? (
          <div className="px-5 pt-4 pb-[max(1.25rem,env(safe-area-inset-bottom))] sm:p-6 space-y-4">
            <div className="flex items-baseline justify-between gap-4">
              <div className="min-w-0 flex-1">
                <span className="editorial-label text-xs font-semibold text-[var(--obsidian)] block">
                  Subtotal
                </span>
                <span className="text-xs font-normal text-[var(--muted)] block">
                  {FULFILLMENT_SUMMARY_SHORT}
                </span>
              </div>
              <span
                data-testid="cart-subtotal"
                className="editorial-heading text-2xl font-semibold text-[var(--burgundy)] lining-nums whitespace-nowrap shrink-0"
              >
                {formatRM(subtotal)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => {
                if (onCheckout) {
                  setDrawerOpen(false);
                  onCheckout();
                } else {
                  openCheckout();
                }
              }}
              data-testid="proceed-to-checkout"
              className="editorial-btn editorial-btn-primary w-full"
            >
              <span>ORDER</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </button>

            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={clearCart}
                className="editorial-text-link !text-[var(--burgundy)]"
              >
                Clear
              </button>

              <Dialog.Close asChild>
                <button
                  type="button"
                  data-testid="continue-browsing-button"
                  className="editorial-text-link"
                >
                  Continue Browsing
                </button>
              </Dialog.Close>
            </div>
          </div>
        ) : undefined
      }
    >
      <div className="p-5 sm:p-6">
        {items.length === 0 ? (
          <EmptyState
            testId="cart-empty-state"
            icon={<ShoppingBag className="w-5 h-5" />}
            title="Your Cart Is Empty"
            description={`Pick from our ${PRODUCTS.length} fragrances or set a Custom Budget.`}
            primaryAction={{
              label: 'Browse Collection',
              onClick: handleBrowseCollection,
            }}
          />
        ) : (
          <ul className="space-y-4" aria-label="Cart line items">
            <AnimatePresence initial={false}>
              {items.map((item) => {
                const lineTotal = item.unitPrice * item.quantity;
                const isCustom = item.type === 'custom';

                return (
                  <motion.li
                    layout="position"
                    initial={{ opacity: 0, x: 14 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -16 }}
                    transition={{ duration: 0.2, ease: EDITORIAL_EASE }}
                    key={item.id}
                    data-testid={`cart-item-${item.id}`}
                    data-item-type={item.type}
                    className="bg-[var(--white)] border border-[var(--line)] p-4 flex gap-3.5 items-start"
                  >
                    {/* Thumbnail */}
                    <div className="w-16 h-20 bg-[var(--tile)] border border-[var(--line)] overflow-hidden shrink-0 flex items-center justify-center">
                      {isCustom ? (
                        <div
                          className="w-full h-full bg-[var(--cream)] flex items-center justify-center text-[var(--burgundy)]"
                          aria-hidden="true"
                        >
                          <SlidersHorizontal className="w-5 h-5" />
                        </div>
                      ) : (
                        <ProductMedia
                          src={item.image}
                          alt={item.name}
                          name={item.name}
                          family={item.family}
                          oilPercent={item.oilPercent}
                          loading="lazy"
                          sizes="80px"
                          fit="cover"
                        />
                      )}
                    </div>

                    {/* Info + Controls */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block mb-0.5">
                            {isCustom ? 'Custom Budget' : item.family}
                          </span>

                          <h3 className="editorial-heading text-sm font-semibold text-[var(--obsidian)] leading-snug break-words [overflow-wrap:anywhere]">
                            {item.name}
                          </h3>

                          {isCustom ? (
                            <p className="text-xs font-normal text-[var(--muted)] mt-0.5">
                              Hand-crafted to your budget
                            </p>
                          ) : (
                            <p className="text-xs font-normal text-[var(--muted)] mt-0.5 lining-nums">
                              {item.tierName || getTierName(item.oilPercent === 50 ? 50 : 30)} · {item.size} · {formatRM(item.unitPrice)} each
                            </p>
                          )}
                        </div>

                        <span className="editorial-heading text-sm font-semibold text-[var(--burgundy)] shrink-0 lining-nums">
                          {formatRM(lineTotal)}
                        </span>
                      </div>

                      {isCustom && item.notes && (
                        <p className="text-xs font-normal text-[var(--muted)] mt-1.5 italic break-words [overflow-wrap:anywhere]">
                          Note: &ldquo;{item.notes}&rdquo;
                        </p>
                      )}

                      <div className="mt-3 flex items-center justify-between gap-2">
                        <div className="inline-flex items-center border border-[var(--line)] bg-[var(--white)]">
                          <button
                            type="button"
                            aria-label={
                              isCustom
                                ? `Decrease quantity for ${item.name}`
                                : `Decrease quantity for ${item.name} ${item.size}`
                            }
                            disabled={item.quantity <= 1}
                            onClick={() => updateQuantity(item.id, -1)}
                            className="w-10 h-10 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          <span
                            aria-label="Item quantity"
                            className="text-xs font-semibold text-[var(--obsidian)] w-8 text-center lining-nums"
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
                            className="w-10 h-10 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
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
                          className="min-h-[40px] px-2.5 text-xs font-normal text-[var(--muted)] hover:text-[var(--burgundy)] inline-flex items-center gap-1 cursor-pointer transition-colors"
                        >
                          <Trash className="w-3.5 h-3.5" aria-hidden="true" />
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
    </EditorialDrawer>
  );
};
