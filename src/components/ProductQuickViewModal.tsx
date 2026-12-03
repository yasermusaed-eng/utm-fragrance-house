import React, { useCallback, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  CaretLeft,
  CaretRight,
  Clock,
  Drop,
  ShoppingBag,
  Stack,
  Wind,
  X,
} from '@phosphor-icons/react';
import {
  SIZE_OPTIONS,
  type BottleSize,
  type Product,
} from '../data/fragrances';
import {
  INTENSE_OIL_PERCENT,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  formatRM,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
  type ValidConcentration,
} from '../config/fragranceConfig';
import { useCart } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { ProductMedia } from './ProductMedia';

interface ProductQuickViewModalProps {
  product: Product | null;
  products?: Product[];
  initialSize: BottleSize;
  onSelectProduct?: (product: Product) => void;
  onClose: () => void;
}

const QuickViewBody: React.FC<{
  product: Product;
  initialSize: BottleSize;
  hasSiblings: boolean;
  indexLabel: string;
  onPrev: () => void;
  onNext: () => void;
  onClose: () => void;
}> = ({ product, initialSize, hasSiblings, indexLabel, onPrev, onNext, onClose }) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>(initialSize);
  const [selectedOil, setSelectedOil] = useState<ValidConcentration>(30);
  const { addStandardItem, openCheckoutAt } = useCart();
  const { stockBySize, soldOut30ml, soldOut50ml } = usePublicStock();

  const effectiveSize: BottleSize =
    selectedSize === '30ml' && soldOut30ml && !soldOut50ml
      ? '50ml'
      : selectedSize === '50ml' && soldOut50ml && !soldOut30ml
        ? '30ml'
        : selectedSize;
  const isSelectedSoldOut = effectiveSize === '30ml' ? soldOut30ml : soldOut50ml;

  const currentPrice = getCatalogPrice(product.id, effectiveSize, selectedOil);
  const intenseDelta = getIntenseUpgradeDelta(product.id, effectiveSize);

  const handleAddToCart = () => {
    if (isSelectedSoldOut) return;
    addStandardItem(product, effectiveSize, 1, selectedOil);
    onClose();
  };

  const handleBuyNow = () => {
    if (isSelectedSoldOut) return;
    addStandardItem(product, effectiveSize, 1, selectedOil);
    onClose();
    openCheckoutAt(2);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
      {/* Left: Larger Showcase Image */}
      <div className="md:col-span-5 relative aspect-square md:aspect-auto md:min-h-[420px] bg-[#100205] border-b md:border-b-0 md:border-r border-[#D4AF37]/25 overflow-hidden">
        <ProductMedia
          src={product.image}
          alt={`${product.name} — ${getTierName(selectedOil)} (${selectedOil}% oil) larger preview`}
          name={product.name}
          family={product.family}
          oilPercent={selectedOil}
          loading="eager"
          sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 46vw, 382px"
        />

        <div className="absolute top-3.5 left-3.5 z-20 flex flex-wrap gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-[#160408] border border-[#D4AF37]/45 text-[#F6E3B4] font-semibold lining-nums">
            <Drop className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{getTierName(selectedOil)}</span>
            <span className="text-[11px] text-[#C5B3A3] normal-case">({selectedOil}% oil)</span>
          </span>
          <span className="text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-[#240710] border border-[#D4AF37]/40 text-[#F6E3B4] font-semibold">
            {product.family}
          </span>
        </div>
      </div>

      {/* Right: Product Details, Notes & Add to Cart */}
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-4 pr-8">
          <div className="space-y-2">
            {hasSiblings && (
              <div className="flex items-center gap-2 mb-1">
                <div className="inline-flex items-center gap-1 bg-[#1d050c] border border-[#D4AF37]/30 rounded-lg p-0.5">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous fragrance"
                    className="btn-ghost w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
                  >
                    <CaretLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="text-xs font-mono tracking-wider text-[#F6E3B4] px-2 lining-nums">
                    {indexLabel}
                  </span>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next fragrance"
                    className="btn-ghost w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
                  >
                    <CaretRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
            <div>
              <span className="text-xs font-bold tracking-[0.18em] uppercase text-[#D4AF37] block mb-1.5">
                {product.house}
              </span>
              <Dialog.Title className="font-cinzel text-2xl sm:text-3xl font-bold text-white leading-tight">
                {product.name}
              </Dialog.Title>
              <p className="text-xs text-[#E2D4C6] font-medium mt-1">
                {product.subtitle}
              </p>
            </div>
          </div>

          <Dialog.Description className="text-sm text-[#D8C7B8] leading-relaxed">
            {product.shortDescription}
          </Dialog.Description>

          {/* Longevity & Projection */}
          <div className="surface-box grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-lg border border-[#D4AF37]/20">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-xs text-[#B8A79A] uppercase tracking-wider">Longevity</div>
                <div className="text-xs font-semibold text-white">{product.longevity}</div>
                <div className="text-xs text-[#C5B3A3] mt-0.5 leading-snug">
                  Strong extract hold; softens or shifts naturally in humid or rainy weather.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Wind className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-xs text-[#B8A79A] uppercase tracking-wider">Projection</div>
                <div className="text-xs font-semibold text-white">{product.projection}</div>
              </div>
            </div>
          </div>

          {/* Notes Pyramid */}
          <div className="surface-box p-4 border border-[#D4AF37]/25 rounded-lg space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-1">
              <Stack className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Olfactive Pyramid</span>
            </div>
            <div>
              <span className="text-[#B8A79A] font-semibold">Top: </span>
              <span className="text-[#E2D4C6]">{product.notes.top.join(' • ')}</span>
            </div>
            <div>
              <span className="text-[#B8A79A] font-semibold">Heart: </span>
              <span className="text-[#E2D4C6]">{product.notes.heart.join(' • ')}</span>
            </div>
            <div>
              <span className="text-[#B8A79A] font-semibold">Base: </span>
              <span className="text-[#E2D4C6]">{product.notes.base.join(' • ')}</span>
            </div>
          </div>
        </div>

        {/* Bottom Size Toggle + Add to Cart */}
        <div className="pt-4 border-t border-[#D4AF37]/20 space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs uppercase tracking-wider text-[#B8A79A] font-semibold">
              Choose Bottle Size
            </span>
            <span
              className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums"
              data-testid="quickview-price"
            >
              {formatRM(currentPrice)}
            </span>
          </div>

          <div
            role="group"
            aria-label={`Select size for ${product.name}`}
            className="grid grid-cols-2 gap-3"
          >
            {SIZE_OPTIONS.map((opt) => {
              const sizeStock = stockBySize[opt.size];
              const isSizeSoldOut = opt.size === '30ml' ? soldOut30ml : soldOut50ml;
              const isSelected = effectiveSize === opt.size && !isSizeSoldOut;
              const optTotal = getCatalogPrice(product.id, opt.size, selectedOil);
              return (
                <button
                  key={opt.size}
                  type="button"
                  disabled={isSizeSoldOut}
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSize(opt.size)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-lg text-left cursor-pointer tactile-press disabled:opacity-40 disabled:cursor-not-allowed ${
                    isSelected ? 'btn-gold-active' : 'btn-gold-option hover:text-white'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold lining-nums">
                    <span>{opt.size}{opt.badge && !isSizeSoldOut ? ' *' : ''}</span>
                    <span className={isSizeSoldOut ? 'text-rose-300' : ''}>
                      {isSizeSoldOut ? 'Sold out' : formatRM(optTotal)}
                    </span>
                  </div>
                  <div className={`flex items-center justify-between gap-2 text-xs mt-0.5 lining-nums ${isSelected ? 'text-[#140306] font-medium' : 'text-[#B8A79A]'}`}>
                    <span>{opt.label}</span>
                    {!isSizeSoldOut && (
                      <span className={`font-semibold whitespace-nowrap ${isSelected ? 'text-[#140306]/80' : 'text-[#D4AF37]'}`}>
                        {sizeStock.left}/{sizeStock.total} left
                      </span>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-[#B8A79A] font-semibold">
                Blend Tier
              </span>
              {selectedOil === INTENSE_OIL_PERCENT && (
                <span className="text-xs font-bold text-[#F6E3B4]">
                  {TIER_NAMES.intense} (+RM {intenseDelta})
                </span>
              )}
            </div>
            <div
              role="group"
              aria-label={`Blend tier for ${product.name}`}
              className="grid grid-cols-2 gap-3"
            >
              <button
                type="button"
                aria-pressed={selectedOil === SIGNATURE_OIL_PERCENT}
                onClick={() => setSelectedOil(SIGNATURE_OIL_PERCENT)}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer flex flex-col items-center justify-center leading-tight tactile-press ${
                  selectedOil === SIGNATURE_OIL_PERCENT ? 'btn-gold-active' : 'btn-gold-option hover:text-white'
                }`}
              >
                <span>{TIER_NAMES.signature}</span>
                <span className={`text-[11px] font-medium ${selectedOil === SIGNATURE_OIL_PERCENT ? 'text-[#140306]/80' : 'text-[#B8A79A]'}`}>
                  {SIGNATURE_OIL_PERCENT}% oil
                </span>
              </button>
              <button
                type="button"
                aria-pressed={selectedOil === INTENSE_OIL_PERCENT}
                onClick={() => setSelectedOil(INTENSE_OIL_PERCENT)}
                className={`min-h-[44px] px-4 py-2.5 rounded-lg text-xs font-bold cursor-pointer flex flex-col items-center justify-center leading-tight lining-nums tactile-press ${
                  selectedOil === INTENSE_OIL_PERCENT ? 'btn-gold-active' : 'btn-gold-option hover:text-white'
                }`}
              >
                <span>{TIER_NAMES.intense} (+RM {intenseDelta})</span>
                <span className={`text-[11px] font-medium ${selectedOil === INTENSE_OIL_PERCENT ? 'text-[#140306]/80' : 'text-[#B8A79A]'}`}>
                  {INTENSE_OIL_PERCENT}% oil
                </span>
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              disabled={isSelectedSoldOut}
              onClick={handleAddToCart}
              className="flex-1 min-h-[48px] py-3.5 px-5 rounded-lg btn-gold-primary tactile-press text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer lining-nums disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>{isSelectedSoldOut ? 'Sold Out' : `Add to Cart · ${formatRM(currentPrice)}`}</span>
            </button>
            <button
              type="button"
              disabled={isSelectedSoldOut}
              onClick={handleBuyNow}
              className="sm:w-auto min-h-[48px] py-3.5 px-5 rounded-lg btn-gold-outline tactile-press text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0 disabled:opacity-45 disabled:cursor-not-allowed"
            >
              <span>{isSelectedSoldOut ? 'Unavailable' : 'Order Now'}</span>
              <ArrowRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  products = [],
  initialSize,
  onSelectProduct,
  onClose,
}) => {
  const isOpen = Boolean(product);
  const currentIdx = product ? products.findIndex((p) => p.id === product.id) : -1;
  const hasSiblings = Boolean(product && onSelectProduct && products.length > 1 && currentIdx >= 0);

  const handlePrev = useCallback(() => {
    if (!hasSiblings || !onSelectProduct) return;
    const prevIdx = (currentIdx - 1 + products.length) % products.length;
    onSelectProduct(products[prevIdx]);
  }, [currentIdx, hasSiblings, onSelectProduct, products]);

  const handleNext = useCallback(() => {
    if (!hasSiblings || !onSelectProduct) return;
    const nextIdx = (currentIdx + 1) % products.length;
    onSelectProduct(products[nextIdx]);
  }, [currentIdx, hasSiblings, onSelectProduct, products]);

  useEffect(() => {
    if (!isOpen || !hasSiblings) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault();
        handlePrev();
      } else if (e.key === 'ArrowRight') {
        e.preventDefault();
        handleNext();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [handleNext, handlePrev, hasSiblings, isOpen]);

  const indexLabel =
    hasSiblings
      ? `${String(currentIdx + 1).padStart(2, '0')} / ${String(products.length).padStart(2, '0')}`
      : '01 / 01';

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root
        open={isOpen}
        onOpenChange={(open) => {
          if (!open) onClose();
        }}
      >
        <AnimatePresence>
          {product && (
            <Dialog.Portal forceMount>
              <Dialog.Overlay asChild>
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="fixed inset-0 z-50 bg-black/82"
                />
              </Dialog.Overlay>

              <Dialog.Content asChild>
                <motion.div
                  initial={{ opacity: 0, scale: 1.02, y: 6 }}
                  animate={{ opacity: 1, scale: 1, y: 0 }}
                  exit={{ opacity: 0, scale: 0.98, y: 8 }}
                  transition={{ duration: 0.2, ease: 'easeOut' }}
                  className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 surface-modal rounded-[10px] border border-[#D4AF37]/40 overflow-hidden focus:outline-none"
                >
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      aria-label="Close product quick view"
                      className="btn-gold-outline absolute top-3.5 right-3.5 z-30 w-11 h-11 rounded-lg flex items-center justify-center cursor-pointer"
                    >
                      <X className="w-5 h-5" aria-hidden="true" />
                    </button>
                  </Dialog.Close>

                  <AnimatePresence mode="wait">
                    <motion.div
                      key={product.id}
                      initial={{ opacity: 0, x: 10 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={{ opacity: 0, x: -10 }}
                      transition={{ duration: 0.2, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <QuickViewBody
                        product={product}
                        initialSize={initialSize}
                        hasSiblings={hasSiblings}
                        indexLabel={indexLabel}
                        onPrev={handlePrev}
                        onNext={handleNext}
                        onClose={onClose}
                      />
                    </motion.div>
                  </AnimatePresence>
                </motion.div>
              </Dialog.Content>
            </Dialog.Portal>
          )}
        </AnimatePresence>
      </Dialog.Root>
    </MotionConfig>
  );
};
