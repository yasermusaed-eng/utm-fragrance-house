import React, { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Check, Minus, Plus } from '@phosphor-icons/react';
import {
  SIZE_OPTIONS,
  type BottleSize,
  type Product,
} from '../../data/fragrances';
import {
  INTENSE_OIL_PERCENT,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  formatRM,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
  type ValidConcentration,
} from '../../config/fragranceConfig';
import { ProductMedia } from '../ProductMedia';
import { EDITORIAL_FADE_TRANSITION } from './motion';

interface ProductImageGalleryProps {
  product: Product;
  selectedOil: ValidConcentration;
  eager?: boolean;
  sizes?: string;
}

/**
 * Shared 4:5 --tile product media viewer with optional 2-3 thumbnail switchers
 * when multiple product images exist. Zero border radius across all elements.
 */
export const ProductImageGallery: React.FC<ProductImageGalleryProps> = ({
  product,
  selectedOil,
  eager: _eager = false,
  sizes = '(max-width: 767px) 100vw, 440px',
}) => {
  const galleryImages =
    product.images && product.images.length > 0 ? product.images : [product.image];
  const [activeIndex, setActiveIndex] = useState(0);
  const clampedIndex = Math.min(activeIndex, galleryImages.length - 1);
  const activeSrc = galleryImages[clampedIndex] ?? product.image;

  return (
    <div className="w-full space-y-3">
      <div className="relative w-full aspect-[4/5] bg-[var(--tile)] border border-[var(--line)] overflow-hidden">
        <ProductMedia
          src={activeSrc}
          alt={`${product.name} — ${getTierName(selectedOil)} (${selectedOil}% oil)`}
          name={product.name}
          family={product.family}
          oilPercent={selectedOil}
          loading="lazy"
          fit="cover"
          sizes={sizes}
        />
      </div>

      {galleryImages.length > 1 && (
        <div
          role="group"
          aria-label={`Gallery images for ${product.name}`}
          className="grid grid-cols-3 gap-2.5"
        >
          {galleryImages.slice(0, 3).map((src, idx) => {
            const isSelected = idx === clampedIndex;
            return (
              <button
                key={`${src}-${idx}`}
                type="button"
                aria-label={`View image ${idx + 1} of ${Math.min(galleryImages.length, 3)}`}
                aria-pressed={isSelected}
                onClick={() => setActiveIndex(idx)}
                className={`relative aspect-[4/5] bg-[var(--tile)] border overflow-hidden cursor-pointer transition-colors ${
                  isSelected
                    ? 'border-[var(--obsidian)]'
                    : 'border-[var(--line)] hover:border-[var(--obsidian)]'
                }`}
              >
                <ProductMedia
                  src={src}
                  alt={`${product.name} angle ${idx + 1}`}
                  name={product.name}
                  family={product.family}
                  loading="lazy"
                  sizes="110px"
                  fit="cover"
                />
                {isSelected && (
                  <span
                    aria-hidden="true"
                    className="absolute top-1.5 right-1.5 w-4 h-4 bg-[var(--obsidian)] text-[var(--white)] flex items-center justify-center"
                  >
                    <Check className="w-2.5 h-2.5" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
};

interface ProductNotesListProps {
  product: Product;
}

/**
 * Shared Top / Heart / Base scent notes block rendered from existing product metadata.
 */
export const ProductNotesList: React.FC<ProductNotesListProps> = ({ product }) => (
  <dl
    aria-label={`Scent notes for ${product.name}`}
    className="border-t border-b border-[var(--line)] py-4 space-y-2.5"
  >
    <div className="grid grid-cols-[64px_1fr] gap-3 items-baseline">
      <dt className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
        Top
      </dt>
      <dd className="editorial-small font-normal text-[var(--muted)] leading-relaxed">
        {product.notes.top.join(' · ')}
      </dd>
    </div>
    <div className="grid grid-cols-[64px_1fr] gap-3 items-baseline">
      <dt className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
        Heart
      </dt>
      <dd className="editorial-small font-normal text-[var(--muted)] leading-relaxed">
        {product.notes.heart.join(' · ')}
      </dd>
    </div>
    <div className="grid grid-cols-[64px_1fr] gap-3 items-baseline">
      <dt className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
        Base
      </dt>
      <dd className="editorial-small font-normal text-[var(--muted)] leading-relaxed">
        {product.notes.base.join(' · ')}
      </dd>
    </div>
  </dl>
);

interface ProductPurchaseControlsProps {
  product: Product;
  effectiveSize: BottleSize;
  selectedOil: ValidConcentration;
  quantity: number;
  soldOut30ml: boolean;
  soldOut50ml: boolean;
  isSelectedSoldOut: boolean;
  isAdded: boolean;
  onSelectSize: (size: BottleSize) => void;
  onSelectOil: (oil: ValidConcentration) => void;
  onChangeQuantity: (nextQty: number) => void;
  onAddToCart: () => void;
  addTestId?: string;
}

/**
 * Shared sitewide Size, Concentration, Quantity stepper, and Add-to-Cart purchase controls
 * used identically in the Quick View Drawer and Product Detail Page.
 */
export const ProductPurchaseControls: React.FC<ProductPurchaseControlsProps> = ({
  product,
  effectiveSize,
  selectedOil,
  quantity,
  soldOut30ml,
  soldOut50ml,
  isSelectedSoldOut,
  isAdded,
  onSelectSize,
  onSelectOil,
  onChangeQuantity,
  onAddToCart,
  addTestId = 'quickview-add-to-cart',
}) => {
  const unitPrice = getCatalogPrice(product.id, effectiveSize, selectedOil);
  const totalPrice = unitPrice * quantity;
  const price30 = getCatalogPrice(product.id, '30ml', selectedOil);
  const price50 = getCatalogPrice(product.id, '50ml', selectedOil);
  const sizeUpgradeDelta = price50 - price30;
  const intenseDelta = getIntenseUpgradeDelta(product.id, effectiveSize);

  return (
    <div className="space-y-5">
      {/* 1. SIZE Selector (square segmented, non-color checkmark + inverted obsidian) */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
            Size
          </span>
          <span className="text-xs font-normal text-[var(--muted)] lining-nums">
            {effectiveSize === '30ml' ? SIZE_OPTIONS[0].sprayEstimate : SIZE_OPTIONS[1].sprayEstimate}
          </span>
        </div>

        <div
          role="group"
          aria-label={`Select size for ${product.name}`}
          className="grid grid-cols-2 gap-2.5"
        >
          {SIZE_OPTIONS.map((opt) => {
            const isSizeSoldOut = opt.size === '30ml' ? soldOut30ml : soldOut50ml;
            const isSelected = effectiveSize === opt.size && !isSizeSoldOut;
            const optPrice = opt.size === '30ml' ? price30 : price50;
            const subline = isSizeSoldOut
              ? 'Sold out'
              : opt.size === '50ml'
                ? `+RM ${sizeUpgradeDelta} (${formatRM(optPrice)})`
                : formatRM(optPrice);

            return (
              <button
                key={opt.size}
                type="button"
                disabled={isSizeSoldOut}
                aria-pressed={isSelected}
                data-testid={`size-option-${opt.size}`}
                onClick={() => onSelectSize(opt.size)}
                className={`min-h-[54px] px-3.5 py-2.5 border text-left cursor-pointer active:translate-y-[1px] disabled:opacity-40 disabled:cursor-not-allowed flex flex-col justify-center ${
                  isSelected
                    ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                    : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                }`}
              >
                <span className="flex items-center justify-between gap-1.5 text-xs font-semibold uppercase tracking-[0.12em] lining-nums">
                  <span className="inline-flex items-center gap-1.5 min-w-0">
                    <span>{opt.size}</span>
                    {opt.badge && !isSizeSoldOut && (
                      <span
                        className={`text-xs font-semibold tracking-[0.06em] ${
                          isSelected ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'
                        }`}
                      >
                        · {opt.badge}
                      </span>
                    )}
                  </span>
                  {isSelected && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                </span>
                <span
                  className={`text-xs font-normal mt-0.5 lining-nums ${
                    isSelected ? 'text-[var(--white)]/80' : 'text-[var(--muted)]'
                  }`}
                >
                  {subline}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* 2. CONCENTRATION Selector */}
      <div>
        <div className="flex items-center justify-between mb-2">
          <span className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
            Concentration
          </span>
          <span className="text-xs font-normal text-[var(--muted)]">
            Hand-compounded extract
          </span>
        </div>

        <div
          role="group"
          aria-label={`Select concentration for ${product.name}`}
          className="grid grid-cols-2 gap-2.5"
        >
          {/* Nuza Signature (30% oil) — Best Pick */}
          <button
            type="button"
            aria-pressed={selectedOil === SIGNATURE_OIL_PERCENT}
            data-testid="concentration-option-30"
            onClick={() => onSelectOil(SIGNATURE_OIL_PERCENT)}
            className={`min-h-[54px] px-3.5 py-2.5 border text-left cursor-pointer active:translate-y-[1px] flex flex-col justify-center ${
              selectedOil === SIGNATURE_OIL_PERCENT
                ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
            }`}
          >
            <span className="flex items-center justify-between gap-1.5 text-xs font-semibold tracking-[0.04em]">
              <span>{TIER_NAMES.signature}</span>
              {selectedOil === SIGNATURE_OIL_PERCENT && (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </span>
            <span
              className={`flex items-center justify-between gap-1.5 text-xs font-normal mt-0.5 ${
                selectedOil === SIGNATURE_OIL_PERCENT
                  ? 'text-[var(--white)]/80'
                  : 'text-[var(--muted)]'
              }`}
            >
              <span>{SIGNATURE_OIL_PERCENT}% oil · Brighter projection</span>
              <span
                className={`text-xs font-semibold uppercase tracking-[0.06em] ${
                  selectedOil === SIGNATURE_OIL_PERCENT
                    ? 'text-[var(--gold)]'
                    : 'text-[var(--burgundy)]'
                }`}
              >
                Best Pick
              </span>
            </span>
          </button>

          {/* Nuza Intense (50% oil) */}
          <button
            type="button"
            aria-pressed={selectedOil === INTENSE_OIL_PERCENT}
            data-testid="concentration-option-50"
            onClick={() => onSelectOil(INTENSE_OIL_PERCENT)}
            className={`min-h-[54px] px-3.5 py-2.5 border text-left cursor-pointer active:translate-y-[1px] flex flex-col justify-center ${
              selectedOil === INTENSE_OIL_PERCENT
                ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
            }`}
          >
            <span className="flex items-center justify-between gap-1.5 text-xs font-semibold tracking-[0.04em] lining-nums">
              <span>
                {TIER_NAMES.intense} +RM {intenseDelta}
              </span>
              {selectedOil === INTENSE_OIL_PERCENT && (
                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
              )}
            </span>
            <span
              className={`text-xs font-normal mt-0.5 ${
                selectedOil === INTENSE_OIL_PERCENT
                  ? 'text-[var(--white)]/80'
                  : 'text-[var(--muted)]'
              }`}
            >
              {INTENSE_OIL_PERCENT}% oil · Softer projection, longer wear
            </span>
          </button>
        </div>
      </div>

      {/* 3. Quantity Stepper */}
      <div className="flex items-center justify-between gap-4">
        <span className="editorial-label text-xs font-semibold uppercase tracking-[0.14em] text-[var(--obsidian)]">
          Quantity
        </span>

        <div className="inline-flex items-center border border-[var(--line)] bg-[var(--white)]">
          <button
            type="button"
            aria-label={`Decrease quantity of ${product.name}`}
            data-testid="qty-decrease"
            disabled={quantity <= 1 || isSelectedSoldOut}
            onClick={() => onChangeQuantity(Math.max(1, quantity - 1))}
            className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>

          <span
            data-testid="qty-value"
            aria-live="polite"
            aria-label="Selected quantity"
            className="w-10 text-center text-xs font-semibold text-[var(--obsidian)] lining-nums"
          >
            {quantity}
          </span>

          <button
            type="button"
            aria-label={`Increase quantity of ${product.name}`}
            data-testid="qty-increase"
            disabled={isSelectedSoldOut}
            onClick={() => onChangeQuantity(quantity + 1)}
            className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* 4. Full-Width Obsidian ADD TO CART · RM [total] with 1.2s Cross-Fade to ADDED */}
      <button
        type="button"
        disabled={isSelectedSoldOut || isAdded}
        onClick={onAddToCart}
        data-testid={addTestId}
        className="editorial-btn editorial-btn-primary w-full lining-nums"
      >
        <AnimatePresence mode="wait" initial={false}>
          {isAdded ? (
            <motion.span
              key="added"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={EDITORIAL_FADE_TRANSITION}
              className="inline-flex items-center gap-2"
            >
              <span>ADDED</span>
              <Check className="w-4 h-4" aria-hidden="true" />
            </motion.span>
          ) : (
            <motion.span
              key="idle"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={EDITORIAL_FADE_TRANSITION}
              className="inline-flex items-center gap-2"
            >
              <span>
                {isSelectedSoldOut ? 'SOLD OUT' : `ADD TO CART · ${formatRM(totalPrice)}`}
              </span>
            </motion.span>
          )}
        </AnimatePresence>
      </button>
    </div>
  );
};
