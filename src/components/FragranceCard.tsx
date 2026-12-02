import React, { useEffect, useRef, useState } from 'react';
import { Check, Drop, Eye, ShoppingBag } from '@phosphor-icons/react';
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
import { useCartActions } from '../context/CartContext';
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

  useEffect(() => {
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  const handleAdd = () => {
    addStandardItem(fragrance, selectedSize, 1, selectedOil);
    setJustAdded(true);
    if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    addedTimerRef.current = setTimeout(() => setJustAdded(false), 1200);
  };

  const basePrice = getProductPrice(fragrance, selectedSize);
  const currentPrice = getProductPriceWithConcentration(basePrice, selectedSize, selectedOil);

  return (
    <article
      data-testid={`product-card-${fragrance.slug}`}
      className={`surface-panel surface-panel-hover rounded-xl overflow-hidden flex flex-col h-full relative group ${
        isRecommended ? 'border-2 border-[#D4AF37]' : ''
      }`}
    >
      <div className="h-1 w-full bg-[#4A0E18]" />

      {/* Square Image Showcase (triggers Quick View) */}
      <div className="relative w-full aspect-square bg-[#100205] overflow-hidden border-b border-[#D4AF37]/25">
        <button
          type="button"
          onClick={() => onQuickView(fragrance, selectedSize)}
          aria-label={`Quick view ${fragrance.name}`}
          className="w-full h-full block text-left cursor-pointer focus-visible:outline-offset-[-3px]"
        >
          <ProductMedia
            src={fragrance.image}
            alt={`${fragrance.name} — ${fragrance.oilPercent}% oil concentration bottle`}
            name={fragrance.name}
            family={fragrance.family}
            oilPercent={fragrance.oilPercent}
            loading="lazy"
          />

          <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-lg bg-[#160408] border border-[#D4AF37]/45 text-xs font-semibold uppercase tracking-wider text-[#F6E3B4] opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-[opacity,transform] duration-200 pointer-events-none">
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
      <div className="p-5 flex flex-col flex-1 justify-between gap-4">
        <div>
          <span className="text-xs font-semibold tracking-[0.16em] uppercase text-[#D4AF37] block mb-1">
            {fragrance.house}
          </span>
          <h3 className="font-cinzel text-fluid-h3 font-bold text-white group-hover:text-[#F6E3B4] transition-colors leading-snug">
            {fragrance.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed mt-2 line-clamp-2">
            {fragrance.shortDescription}
          </p>
        </div>

        <div className="space-y-3">
          {/* Size & Concentration */}
          <div className="surface-box p-3 rounded-lg border border-[#D4AF37]/25 space-y-2.5">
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
                const isSelected = selectedSize === opt.size;
                const optBase = getProductPrice(fragrance, opt.size);
                const optTotal = getProductPriceWithConcentration(optBase, opt.size, selectedOil);
                return (
                  <button
                    key={opt.size}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setSelectedSize(opt.size)}
                    className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-bold cursor-pointer flex items-center justify-between lining-nums tactile-press ${
                      isSelected
                        ? 'btn-gold-active'
                        : 'btn-gold-option hover:text-white'
                    }`}
                  >
                    <span>
                      {opt.size}
                      {opt.badge ? ' *' : ''}
                    </span>
                    <span className={isSelected ? 'text-[#140306]' : 'text-[#F6E3B4]'}>
                      {formatRM(optTotal)}
                    </span>
                  </button>
                );
              })}
            </div>

            <div
              role="group"
              aria-label={`Oil concentration for ${fragrance.name}`}
              className="grid grid-cols-2 gap-2"
            >
              <button
                type="button"
                aria-pressed={selectedOil === 30}
                onClick={() => setSelectedOil(30)}
                className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer tactile-press ${
                  selectedOil === 30
                    ? 'btn-gold-active'
                    : 'btn-gold-option hover:text-white'
                }`}
              >
                30% Oil
              </button>
              <button
                type="button"
                aria-pressed={selectedOil === 50}
                onClick={() => setSelectedOil(50)}
                className={`min-h-[44px] px-2.5 py-2 rounded-lg text-xs font-bold cursor-pointer tactile-press ${
                  selectedOil === 50
                    ? 'btn-gold-active'
                    : 'btn-gold-option hover:text-white'
                }`}
              >
                50% Oil (+RM {EXTRA_50_OIL_SURCHARGE[selectedSize]})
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
              onClick={handleAdd}
              className={`min-h-[44px] flex-1 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer tactile-press ${
                justAdded
                  ? 'bg-emerald-950/90 border border-emerald-400/60 text-emerald-200 font-bold'
                  : 'btn-gold-primary'
              }`}
            >
              {justAdded ? (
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
