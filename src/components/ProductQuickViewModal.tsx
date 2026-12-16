import React, { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowRight } from '@phosphor-icons/react';
import { type BottleSize, type Product } from '../data/fragrances';
import {
  formatRM,
  getCatalogPrice,
  type ValidConcentration,
} from '../config/fragranceConfig';
import { useCartActions } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { EditorialDrawer } from './editorial/EditorialDrawer';
import {
  ProductImageGallery,
  ProductNotesList,
  ProductPurchaseControls,
} from './editorial/ProductVariantControls';

interface ProductQuickViewModalProps {
  product: Product | null;
  products?: Product[];
  initialSize: BottleSize;
  onSelectProduct?: (product: Product) => void;
  onViewFullDetails?: (product: Product) => void;
  onClose: () => void;
}

const QuickViewBody: React.FC<{
  product: Product;
  initialSize: BottleSize;
  onViewFullDetails?: (product: Product) => void;
  onClose: () => void;
}> = ({ product, initialSize, onViewFullDetails, onClose }) => {
  const [selectedSize, setSelectedSize] = useState<BottleSize>(initialSize);
  const [selectedOil, setSelectedOil] = useState<ValidConcentration>(30);
  const [quantity, setQuantity] = useState<number>(1);
  const [isAdded, setIsAdded] = useState<boolean>(false);

  const switchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const { addStandardItem, openDrawer } = useCartActions();
  const { soldOut30ml, soldOut50ml } = usePublicStock();

  useEffect(() => {
    return () => {
      if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    };
  }, []);

  const effectiveSize: BottleSize =
    selectedSize === '30ml' && soldOut30ml && !soldOut50ml
      ? '50ml'
      : selectedSize === '50ml' && soldOut50ml && !soldOut30ml
        ? '30ml'
        : selectedSize;
  const isSelectedSoldOut = effectiveSize === '30ml' ? soldOut30ml : soldOut50ml;
  const unitPrice = getCatalogPrice(product.id, effectiveSize, selectedOil);

  const handleAddToCart = useCallback(() => {
    if (isSelectedSoldOut || isAdded) return;
    void import('./CartDrawer');
    addStandardItem(product, effectiveSize, quantity, selectedOil);
    setIsAdded(true);

    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    switchTimerRef.current = setTimeout(() => {
      onClose();
      openDrawer();
    }, 1200);
  }, [
    addStandardItem,
    effectiveSize,
    isAdded,
    isSelectedSoldOut,
    onClose,
    openDrawer,
    product,
    quantity,
    selectedOil,
  ]);

  const handleViewFullDetails = () => {
    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    onClose();
    if (onViewFullDetails) {
      onViewFullDetails(product);
      return;
    }
    window.location.hash = `product/${product.slug}`;
  };

  return (
    <div className="p-5 sm:p-6 pb-[max(1.5rem,env(safe-area-inset-bottom))] space-y-6">
      {/* 1. Product Image (4:5) + Optional Thumbnails */}
      <ProductImageGallery
        product={product}
        selectedOil={selectedOil}
        sizes="(max-width: 767px) calc(100vw - 40px), 430px"
      />

      {/* 2. Brand Label, Product Name, Live Price */}
      <div className="flex items-baseline justify-between gap-4">
        <div className="min-w-0">
          <span className="editorial-label text-xs font-normal uppercase tracking-[0.16em] text-[var(--muted)] block mb-1">
            {product.house}
          </span>
          <h2 className="editorial-heading text-xl sm:text-2xl font-semibold text-[var(--obsidian)] leading-tight">
            {product.name}
          </h2>
        </div>

        <span
          data-testid="quickview-price"
          className="editorial-heading text-xl font-semibold text-[var(--burgundy)] shrink-0 lining-nums"
        >
          {formatRM(unitPrice)}
        </span>
      </div>

      {/* 3. Scent Notes (Top / Heart / Base in small uppercase labels, notes in --muted) */}
      <ProductNotesList product={product} />

      {/* 4-7. Size, Concentration, Quantity Stepper, Full-Width ADD TO CART */}
      <ProductPurchaseControls
        product={product}
        effectiveSize={effectiveSize}
        selectedOil={selectedOil}
        quantity={quantity}
        soldOut30ml={soldOut30ml}
        soldOut50ml={soldOut50ml}
        isSelectedSoldOut={isSelectedSoldOut}
        isAdded={isAdded}
        onSelectSize={setSelectedSize}
        onSelectOil={setSelectedOil}
        onChangeQuantity={setQuantity}
        onAddToCart={handleAddToCart}
        addTestId="quickview-add-to-cart"
      />

      {/* 8. VIEW FULL DETAILS Link */}
      <div className="pt-1 text-center">
        <button
          type="button"
          onClick={handleViewFullDetails}
          data-testid="quickview-view-details"
          className="editorial-link inline-flex items-center gap-1.5 min-h-[44px] px-2 text-xs uppercase tracking-[0.14em] cursor-pointer"
        >
          <span>VIEW FULL DETAILS</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
};

export const ProductQuickViewModal: React.FC<ProductQuickViewModalProps> = ({
  product,
  products = [],
  initialSize,
  onSelectProduct,
  onViewFullDetails,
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

  return (
    <EditorialDrawer
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
      lockId="quick-view"
      side="right"
      mobileBottomSheet
      widthClass="w-full md:w-[480px]"
      testId="quick-view-drawer"
      title={product ? product.name : 'Quick View'}
      description={product ? `${product.house} · ${product.family}` : undefined}
      closeLabel="Close product quick view"
      closeTestId="quick-view-close"
    >
      {product && (
        <QuickViewBody
          key={product.id}
          product={product}
          initialSize={initialSize}
          onViewFullDetails={onViewFullDetails}
          onClose={onClose}
        />
      )}
    </EditorialDrawer>
  );
};
