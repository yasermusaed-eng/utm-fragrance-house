import React, { useEffect, useRef, useState } from 'react';
import { Check, Droplets, Eye, ShoppingBag } from 'lucide-react';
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

interface FragranceCardProps {
  fragrance: Product;
  index?: number;
  onQuickView: (fragrance: Product, size: BottleSize) => void;
}

export const FragranceCard: React.FC<FragranceCardProps> = ({
  fragrance,
  onQuickView,
}) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>('30ml');
  const [selectedOil, setSelectedOil] = useState<ValidConcentration>(30);
  const [justAdded, setJustAdded] = useState(false);
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addStandardItem } = useCart();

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
      className="glass-panel glass-panel-hover rounded-2xl overflow-hidden flex flex-col h-full relative group"
    >
      {/* Top Banner Gradient Accent */}
      <div className={`h-1.5 w-full bg-gradient-to-r ${fragrance.colorGradient}`} />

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

          {/* Hover Inspect Notes Hint Pill */}
          <span className="hidden sm:inline-flex items-center gap-1.5 absolute bottom-3 right-3 z-20 px-2.5 py-1 rounded-full bg-[#120306]/90 border border-[#D4AF37]/45 text-[10px] font-semibold uppercase tracking-wider text-[#F6E3B4] backdrop-blur-md opacity-0 translate-y-1.5 group-hover:opacity-100 group-hover:translate-y-0 transition-all duration-300 pointer-events-none">
            <Eye className="w-3 h-3 text-[#D4AF37]" aria-hidden="true" />
            <span>Inspect Notes</span>
          </span>
        </button>

        {/* Top-Left Oil Badge */}
        <div className="absolute top-3.5 left-3.5 z-20 pointer-events-none">
          <span className="inline-flex items-center gap-1 text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#120306]/92 border border-[#D4AF37]/45 text-[#F6E3B4] font-semibold shadow-xl lining-nums">
            <Droplets className="w-3 h-3 text-[#D4AF37]" aria-hidden="true" />
            <span>{selectedOil}% oil</span>
          </span>
        </div>

        {/* Top-Right Family Tag */}
        <div className="absolute top-3.5 right-3.5 z-20 pointer-events-none">
          <span className="text-[10px] tracking-wider uppercase px-2.5 py-1 rounded-full bg-[#24070f]/92 border border-[#D4AF37]/40 text-[#F6E3B4] font-semibold shadow-xl">
            {fragrance.family}
          </span>
        </div>
      </div>

      {/* Concise Card Body (Hick's Law) */}
      <div className="p-5 sm:p-6 flex flex-col flex-1 justify-between gap-5">
        <div>
          {/* Name & House */}
          <span className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#D4AF37] block mb-1">
            {fragrance.house}
          </span>
          <h3 className="font-cinzel text-fluid-h3 font-bold text-white group-hover:text-[#F6E3B4] transition-colors leading-snug">
            {fragrance.name}
          </h3>
          <p className="text-xs sm:text-sm text-[#D8C7B8] leading-relaxed mt-2 line-clamp-2">
            {fragrance.shortDescription}
          </p>
        </div>

        <div className="space-y-3.5">
          {/* Live 30ml / 50ml Size Toggle + Dynamic RM Price */}
          <div className="interactive-box p-3 rounded-xl border border-[#D4AF37]/25 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <span className="text-[11px] uppercase tracking-wider text-[#B8A79A] font-medium">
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
                    className={`min-h-[44px] px-3 py-2 rounded-lg border text-xs font-bold transition-all cursor-pointer flex items-center justify-between lining-nums ${
                      isSelected
                        ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-sm shadow-[#D4AF37]/25'
                        : 'bg-[#1c050b] text-[#D8C7B8] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-white'
                    }`}
                  >
                    <span>{opt.size}</span>
                    <span className={isSelected ? 'text-[#140306]/85' : 'text-[#F6E3B4]'}>
                      {formatRM(optTotal)}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Concentration Selector: 30% Standard vs 50% High-Oil Extrait */}
            <div className="pt-1">
              <div
                role="group"
                aria-label={`Oil concentration for ${fragrance.name}`}
                className="grid grid-cols-2 gap-2"
              >
                <button
                  type="button"
                  aria-pressed={selectedOil === 30}
                  onClick={() => setSelectedOil(30)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                    selectedOil === 30
                      ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-sm shadow-[#D4AF37]/25'
                      : 'bg-[#1c050b] text-[#D8C7B8] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-white'
                  }`}
                >
                  30% Oil
                </button>
                <button
                  type="button"
                  aria-pressed={selectedOil === 50}
                  onClick={() => setSelectedOil(50)}
                  className={`min-h-[38px] px-2 py-1.5 rounded-lg border text-[11px] font-bold transition-all cursor-pointer ${
                    selectedOil === 50
                      ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-sm shadow-[#D4AF37]/25'
                      : 'bg-[#1c050b] text-[#D8C7B8] border-[#D4AF37]/30 hover:border-[#D4AF37]/60 hover:text-white'
                  }`}
                >
                  50% Oil (+RM {EXTRA_50_OIL_SURCHARGE[selectedSize]})
                </button>
              </div>
            </div>
          </div>

          {/* Minimal Action Row: Quick View + Add to Cart */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onQuickView(fragrance, selectedSize)}
              aria-label={`Quick view details for ${fragrance.name}`}
              className="min-h-[44px] px-3.5 py-2.5 rounded-xl btn-gold-outline tactile-press text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer shrink-0"
            >
              <Eye className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Quick View</span>
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className={`min-h-[44px] flex-1 px-4 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer tactile-press transition-all ${
                justAdded
                  ? 'bg-emerald-950/90 border border-emerald-400/60 text-emerald-200 font-bold shadow-md shadow-emerald-500/20'
                  : 'btn-gold-primary gold-shimmer'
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
};
