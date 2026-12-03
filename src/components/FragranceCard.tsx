import React, { useEffect, useRef, useState } from 'react';
import { Check, Drop, Eye, ShoppingBag } from '@phosphor-icons/react';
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
import { useCartActions } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { ProductMedia } from './ProductMedia';

interface FragranceCardProps {
  fragrance: Product;
  index?: number;
  isRecommended?: boolean;
  onQuickView: (fragrance: Product, size: BottleSize) => void;
}

export const FragranceCard: React.FC<FragranceCardProps> = React.memo(({
  fragrance,
  isRecommended = false,
  onQuickView,
}) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>('50ml');
  const [selectedOil, setSelectedOil] = useState<ValidConcentration>(30);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addStandardItem } = useCartActions();
  const { stockBySize, soldOut30ml, soldOut50ml } = usePublicStock();
  const effectiveSize: BottleSize =
    selectedSize === '30ml' && soldOut30ml && !soldOut50ml
      ? '50ml'
      : selectedSize === '50ml' && soldOut50ml && !soldOut30ml
        ? '30ml'
        : selectedSize;
  const isSelectedSizeSoldOut = effectiveSize === '30ml' ? soldOut30ml : soldOut50ml;

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleAdd = () => {
    if (isSelectedSizeSoldOut) return;
    addStandardItem(fragrance, effectiveSize, 1, selectedOil);
    setJustAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setJustAdded(false), 1200);
  };

  const currentPrice = getCatalogPrice(fragrance.id, effectiveSize, selectedOil);
  const intenseDelta = getIntenseUpgradeDelta(fragrance.id, effectiveSize);

  return (
    <article
      data-testid={`product-card-${fragrance.slug}`}
      className={`product-card-cv surface-panel surface-panel-hover rounded-[10px] overflow-hidden flex flex-col h-full relative group ${
        isRecommended ? 'surface-panel-featured' : ''
      }`}
    >
      <div className="h-1 w-full bg-gradient-to-r from-[#4A0E18] via-[#D4AF37]/70 to-[#4A0E18]" />

      {/* Product Image Showcase (shorter 16:10 crop on mobile, square on desktop) */}
      <div className="relative w-full aspect-[16/10] md:aspect-square bg-[#100205] overflow-hidden border-b border-[#D4AF37]/25">
        <button
          type="button"
          onClick={() => onQuickView(fragrance, selectedSize)}
          aria-label={`Quick view ${fragrance.name}`}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-offset-[-3px]"
        >
          <ProductMedia
            src={fragrance.image}
            alt={`${fragrance.name} — ${getTierName(selectedOil)} (${selectedOil}% oil) bottle`}
            name={fragrance.name}
            family={fragrance.family}
            oilPercent={selectedOil}
            loading="lazy"
          />

          <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-lg bg-[#160408] border border-[#D4AF37]/45 text-xs font-semibold uppercase tracking-wider text-[#F6E3B4] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-200 ease-out pointer-events-none">
            <Eye className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Inspect Notes</span>
          </span>
        </button>

        {/* Top-Left Oil Badge */}
        <div className="absolute top-3 left-3 z-20 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-[#160408] border border-[#D4AF37]/45 text-[#F6E3B4] font-semibold lining-nums">
            <Drop className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>{selectedOil}% oil</span>
          </span>
        </div>

        {/* Top-Right Family / Recommended Tag */}
        <div className="absolute top-3 right-3 z-20 flex items-center gap-1.5 pointer-events-none">
          {isRecommended && (
            <span className="text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-[#D4AF37] text-[#140306] font-bold">
              Top Pick
            </span>
          )}
          <span className="text-xs tracking-wider uppercase px-2.5 py-1 rounded-lg bg-[#240710] border border-[#D4AF37]/40 text-[#F6E3B4] font-semibold">
            {fragrance.family}
          </span>
        </div>
      </div>

      {/* Concise Card Body */}
      <div className="p-3.5 sm:p-5 flex flex-col flex-1 justify-between gap-3 sm:gap-4">
        <div>
          <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D4AF37] block mb-1">
            {fragrance.house}
          </span>
          <h3 className="font-cinzel text-fluid-h3 font-bold text-white group-hover:text-[#F6E3B4] leading-snug">
            {fragrance.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed mt-1.5 sm:mt-2 line-clamp-2">
            {fragrance.shortDescription}
          </p>
        </div>

        <div className="space-y-2.5 sm:space-y-3">
          {/* Size & Concentration */}
          <div className="surface-box p-2.5 sm:p-3 rounded-lg border border-[#D4AF37]/25 space-y-2 sm:space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs uppercase tracking-wider text-[#B8A79A] font-medium">
                Size &amp; Concentration
              </span>
              <span
                className="font-cinzel text-xl font-bold text-[#F6E3B4] lining-nums"
                data-testid={`card-price-${fragrance.slug}`}
              >
                {formatRM(currentPrice)}
              </span>
            </div>

            <div
              role="group"
              aria-label={`Bottle size for ${fragrance.name}`}
              className="grid grid-cols-2 gap-2"
            >
              {SIZE_OPTIONS.map((opt) => {
                const sizeStock = stockBySize[opt.size];
                const isSizeSoldOut = opt.size === '30ml' ? soldOut30ml : soldOut50ml;
                const isSelected = effectiveSize === opt.size && !isSizeSoldOut;
                const optTotal = getCatalogPrice(fragrance.id, opt.size, selectedOil);
                return (
                  <button
                    key={opt.size}
                    type="button"
                    disabled={isSizeSoldOut}
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSize(opt.size)}
                    className={`min-h-[48px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-between gap-1.5 lining-nums tactile-press disabled:opacity-40 disabled:cursor-not-allowed ${
                      isSelected
                        ? 'btn-gold-active'
                        : 'btn-gold-option hover:text-white'
                    }`}
                  >
                    <span className="flex flex-col items-start text-left leading-tight">
                      <span>{opt.size}</span>
                      <span
                        className={`text-[11px] font-medium ${
                          isSizeSoldOut
                            ? 'opacity-70'
                            : isSelected
                              ? 'text-[#140306]/80'
                              : 'text-[#B8A79A]'
                        }`}
                      >
                        {opt.sprayEstimate}
                      </span>
                    </span>
                    <span className="flex flex-col items-end text-right leading-tight shrink-0">
                      <span className={`whitespace-nowrap ${isSizeSoldOut ? 'text-rose-300' : isSelected ? 'text-[#140306]' : 'text-[#F6E3B4]'}`}>
                        {isSizeSoldOut ? 'Sold out' : formatRM(optTotal)}
                      </span>
                      {!isSizeSoldOut && (
                        <span className={`text-[11px] font-semibold whitespace-nowrap ${isSelected ? 'text-[#140306]/80' : 'text-[#D4AF37]'}`}>
                          {sizeStock.left}/{sizeStock.total} left
                        </span>
                      )}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={`Blend tier for ${fragrance.name}`}
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedOil === SIGNATURE_OIL_PERCENT}
                onClick={() => setSelectedOil(SIGNATURE_OIL_PERCENT)}
                className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer flex flex-col items-center justify-center leading-tight tactile-press ${
                  selectedOil === SIGNATURE_OIL_PERCENT
                    ? 'btn-gold-active'
                    : 'btn-gold-option hover:text-white'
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
                className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer flex flex-col items-center justify-center leading-tight lining-nums tactile-press ${
                  selectedOil === INTENSE_OIL_PERCENT
                    ? 'btn-gold-active'
                    : 'btn-gold-option hover:text-white'
                }`}
              >
                <span>{TIER_NAMES.intense} (+RM {intenseDelta})</span>
                <span className={`text-[11px] font-medium ${selectedOil === INTENSE_OIL_PERCENT ? 'text-[#140306]/80' : 'text-[#B8A79A]'}`}>
                  {INTENSE_OIL_PERCENT}% oil
                </span>
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onQuickView(fragrance, selectedSize)}
              aria-label={`Quick view details for ${fragrance.name}`}
              className="min-h-[44px] px-3.5 py-2.5 rounded-lg btn-gold-outline tactile-press text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Eye className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Quick View</span>
            </button>

            <button
              type="button"
              disabled={isSelectedSizeSoldOut}
              onClick={handleAdd}
              className={`min-h-[44px] flex-1 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer tactile-press disabled:opacity-45 disabled:cursor-not-allowed ${
                justAdded
                  ? 'bg-emerald-950/90 border border-emerald-400/60 text-emerald-200 font-bold'
                  : 'btn-gold-primary'
              }`}
            >
              {isSelectedSizeSoldOut ? (
                <span>Sold Out</span>
              ) : justAdded ? (
                <>
                  <Check className="w-4 h-4 text-emerald-300" aria-hidden="true" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
});
