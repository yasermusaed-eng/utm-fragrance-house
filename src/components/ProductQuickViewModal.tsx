import React, { useCallback, useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Clock,
  Droplets,
  Layers,
  ShoppingBag,
  Wind,
  X,
} from 'lucide-react';
import {
  SIZE_OPTIONS,
  getProductPrice,
  type BottleSize,
  type Product,
} from '../data/fragrances';
import {
  formatRM,
  getProductPriceWithConcentration,
  EXTRA_50_OIL_SURCHARGE,
  type ValidConcentration,
} from '../config/fragranceConfig';
import { useCart } from '../context/CartContext';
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

  const basePrice = getProductPrice(product, selectedSize);
  const currentPrice = getProductPriceWithConcentration(basePrice, selectedSize, selectedOil);

  const handleAddToCart = () => {
    addStandardItem(product, selectedSize, 1, selectedOil);
    onClose();
  };

  const handleBuyNow = () => {
    addStandardItem(product, selectedSize, 1, selectedOil);
    onClose();
    openCheckoutAt(2);
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-12 max-h-[90vh] overflow-y-auto">
      {/* Left: Larger Showcase Image */}
      <div className="md:col-span-5 relative aspect-square md:aspect-auto md:min-h-[420px] bg-[#100205] border-b md:border-b-0 md:border-r border-[#D4AF37]/25 overflow-hidden">
        <ProductMedia
          src={product.image}
          alt={`${product.name} — ${product.oilPercent}% oil concentration larger preview`}
          name={product.name}
          family={product.family}
          oilPercent={product.oilPercent}
          loading="eager"
          sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 46vw, 382px"
        />

        <div className="absolute top-4 left-4 z-20 flex flex-wrap gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-[11px] tracking-wider uppercase px-3 py-1 rounded-full bg-[#120306]/92 border border-[#D4AF37]/45 text-[#F6E3B4] font-semibold lining-nums">
            <Droplets className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{selectedOil}% oil</span>
          </span>
          <span className="text-[11px] tracking-wider uppercase px-3 py-1 rounded-full bg-[#24070f]/92 border border-[#D4AF37]/40 text-[#F6E3B4] font-semibold">
            {product.family}
          </span>
        </div>
      </div>

      {/* Right: Product Details, Notes & Add to Cart */}
      <div className="md:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
        <div className="space-y-5 pr-8">
          <div className="space-y-2">
            {hasSiblings && (
              <div className="flex items-center gap-2 mb-1">
                <div className="inline-flex items-center gap-1 bg-[#140307] border border-[#D4AF37]/30 rounded-full p-0.5">
                  <button
                    type="button"
                    onClick={onPrev}
                    aria-label="Previous fragrance"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#E2D4C6] hover:text-[#140306] hover:bg-[#D4AF37] transition-colors cursor-pointer"
                  >
                    <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <span className="text-[10px] font-mono tracking-wider text-[#F6E3B4] px-2 lining-nums">
                    {indexLabel}
                  </span>
                  <button
                    type="button"
                    onClick={onNext}
                    aria-label="Next fragrance"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-[#E2D4C6] hover:text-[#140306] hover:bg-[#D4AF37] transition-colors cursor-pointer"
                  >
                    <ChevronRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>
            )}
            <div>
              <span className="text-[11px] font-bold tracking-[0.22em] uppercase text-[#D4AF37] block mb-1.5">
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
          <div className="interactive-box grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl border border-[#D4AF37]/20">
            <div className="flex items-start gap-2.5">
              <Clock className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-[10px] text-[#B8A79A] uppercase tracking-wider">Longevity</div>
                <div className="text-xs font-semibold text-white">{product.longevity}</div>
                <div className="text-[10px] text-[#C5B3A3] mt-0.5 leading-snug">
                  Strong extract hold; softens or shifts naturally in humid or rainy weather.
                </div>
              </div>
            </div>
            <div className="flex items-start gap-2.5">
              <Wind className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
              <div>
                <div className="text-[10px] text-[#B8A79A] uppercase tracking-wider">Projection</div>
                <div className="text-xs font-semibold text-white">{product.projection}</div>
              </div>
            </div>
          </div>

          {/* Notes Pyramid */}
          <div className="interactive-box p-4 border border-[#D4AF37]/25 rounded-xl space-y-2 text-xs">
            <div className="flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#F6E3B4] mb-1">
              <Layers className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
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
              const isSelected = selectedSize === opt.size;
              const optBase = getProductPrice(product, opt.size);
              const optTotal = getProductPriceWithConcentration(optBase, opt.size, selectedOil);
              return (
                <button
                  key={opt.size}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => setSelectedSize(opt.size)}
                  className={`min-h-[48px] px-4 py-2.5 rounded-xl text-left transition-[transform,opacity,border-color,color] cursor-pointer tactile-press ${isSelected
                    ? 'btn-gold-active gold-shimmer'
                    : 'btn-gold-option hover:text-white'
                    }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold lining-nums">
                    <span>{opt.size}</span>
                    <span>{formatRM(optTotal)}</span>
                  </div>
                  <div className={`text-[10px] mt-0.5 ${isSelected ? 'text-[#140306]/80 font-medium' : 'text-[#B8A79A]'}`}>
                    {opt.label}
                  </div>
                </button>
              );
            })}
          </div>

          {/* Oil Concentration Selector: 30% Standard vs 50% Extrait */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs">
              <span className="uppercase tracking-wider text-[#B8A79A] font-semibold">
                Oil Concentration
              </span>
              {selectedOil === 50 && (
                <span className="text-[11px] font-bold text-[#F6E3B4]">
                  +RM {EXTRA_50_OIL_SURCHARGE[selectedSize]} Extrait Upgrade
                </span>
              )}
            </div>
            <div
              role="group"
              aria-label={`Oil concentration for ${product.name}`}
              className="grid grid-cols-2 gap-3"
            >
              <button
                type="button"
                aria-pressed={selectedOil === 30}
                onClick={() => setSelectedOil(30)}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold transition-[transform,opacity,border-color,color] cursor-pointer tactile-press ${selectedOil === 30
                  ? 'btn-gold-active gold-shimmer'
                  : 'btn-gold-option hover:text-white'
                  }`}
              >
                30% Standard
              </button>
              <button
                type="button"
                aria-pressed={selectedOil === 50}
                onClick={() => setSelectedOil(50)}
                className={`min-h-[44px] px-4 py-2.5 rounded-xl text-xs font-bold transition-[transform,opacity,border-color,color] cursor-pointer tactile-press ${selectedOil === 50
                  ? 'btn-gold-active gold-shimmer'
                  : 'btn-gold-option hover:text-white'
                  }`}
              >
                50% Extrait (+RM {EXTRA_50_OIL_SURCHARGE[selectedSize]})
              </button>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row gap-2.5">
            <button
              type="button"
              onClick={handleAddToCart}
              className="flex-1 min-h-[48px] py-3.5 px-5 rounded-xl btn-gold-primary gold-shimmer tactile-press text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer lining-nums"
            >
              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
              <span>Add to Cart · {formatRM(currentPrice)}</span>
            </button>
            <button
              type="button"
              onClick={handleBuyNow}
              className="sm:w-auto min-h-[48px] py-3.5 px-5 rounded-xl btn-gold-outline tactile-press text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer shrink-0"
            >
              <span>Order Now</span>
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
                transition={{ duration: 0.22 }}
                className="fixed inset-0 z-50 bg-[#070103]/85 backdrop-blur-[4px]"
              />
            </Dialog.Overlay>

            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, scale: 1.028, y: 6 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.98, y: 8 }}
                transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-4xl -translate-x-1/2 -translate-y-1/2 glass-modal rounded-3xl border border-[#D4AF37]/40 shadow-[0_28px_80px_rgba(0,0,0,0.9)] overflow-hidden focus:outline-none"
              >
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close product quick view"
                    className="tactile-press absolute top-3.5 right-3.5 z-30 w-11 h-11 rounded-full bg-[#1a040a]/90 border border-[#D4AF37]/35 text-[#B8A79A] hover:text-white hover:border-[#F6E3B4] flex items-center justify-center transition-colors cursor-pointer"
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
