import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Compass } from '@phosphor-icons/react';
import {
  PRODUCTS,
  type BottleSize,
  type Product,
} from '../data/fragrances';
import {
  formatRM,
  getCatalogPrice,
  type ValidConcentration,
} from '../config/fragranceConfig';
import { useCartActions } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { EmptyState } from './editorial/EmptyState';
import { ProductMedia } from './ProductMedia';
import { PageTitleReveal, RevealBlock } from './editorial/Reveal';
import {
  ProductImageGallery,
  ProductNotesList,
  ProductPurchaseControls,
} from './editorial/ProductVariantControls';

interface ProductDetailPageProps {
  productSlug: string | null;
  onBackToCollection: () => void;
  onSelectProduct: (product: Product) => void;
}

export const ProductDetailPage: React.FC<ProductDetailPageProps> = ({
  productSlug,
  onBackToCollection,
  onSelectProduct,
}) => {
  const product = useMemo(
    () => PRODUCTS.find((item) => item.slug === productSlug) ?? null,
    [productSlug]
  );

  const [selectedSize, setSelectedSize] = useState<BottleSize>('50ml');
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

  const handleAddToCart = useCallback(() => {
    if (!product || isAdded) return;
    const effectiveSize: BottleSize =
      selectedSize === '30ml' && soldOut30ml && !soldOut50ml
        ? '50ml'
        : selectedSize === '50ml' && soldOut50ml && !soldOut30ml
          ? '30ml'
          : selectedSize;
    const isSoldOut = effectiveSize === '30ml' ? soldOut30ml : soldOut50ml;
    if (isSoldOut) return;

    void import('./CartDrawer');
    addStandardItem(product, effectiveSize, quantity, selectedOil);
    setIsAdded(true);

    if (switchTimerRef.current) clearTimeout(switchTimerRef.current);
    switchTimerRef.current = setTimeout(() => {
      setIsAdded(false);
      openDrawer();
    }, 1200);
  }, [
    addStandardItem,
    isAdded,
    openDrawer,
    product,
    quantity,
    selectedOil,
    selectedSize,
    soldOut30ml,
    soldOut50ml,
  ]);

  if (!product) {
    return (
      <div className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[70vh]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 pt-6 sm:pt-10 pb-16 sm:pb-20">
          <EmptyState
            testId="product-not-found-empty-state"
            icon={<Compass className="w-6 h-6" aria-hidden="true" />}
            eyebrow="NUZA Collection"
            title="Fragrance Not Found"
            description="The scent page you requested does not match an active Drop 01 edition."
            primaryAction={{
              label: 'Browse Collection',
              onClick: onBackToCollection,
            }}
          />
        </div>
      </div>
    );
  }

  const effectiveSize: BottleSize =
    selectedSize === '30ml' && soldOut30ml && !soldOut50ml
      ? '50ml'
      : selectedSize === '50ml' && soldOut50ml && !soldOut30ml
        ? '30ml'
        : selectedSize;
  const isSelectedSoldOut = effectiveSize === '30ml' ? soldOut30ml : soldOut50ml;
  const unitPrice = getCatalogPrice(product.id, effectiveSize, selectedOil);

  const related = PRODUCTS.filter((p) => p.id !== product.id).slice(0, 3);

  return (
    <div
      data-testid={`product-detail-${product.slug}`}
      className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[70vh]"
    >
      <div className="max-w-[1280px] mx-auto px-5 sm:px-8 pt-6 sm:pt-10 pb-16 sm:pb-20">
        {/* Back Breadcrumb */}
        <div className="mb-8 flex items-center justify-between border-b border-[var(--line)] pb-4">
          <button
            type="button"
            onClick={onBackToCollection}
            data-testid="product-back-to-collection"
            className="inline-flex items-center gap-2 min-h-[44px] py-1 text-xs font-medium uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--obsidian)] transition-colors cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Back to Collection</span>
          </button>

          <span className="editorial-label text-xs font-normal text-[var(--burgundy)]">
            {product.family} Family
          </span>
        </div>

        {/* 2-Column Editorial Detail Layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-16 items-start">
          <div className="lg:col-span-6">
            <ProductImageGallery
              product={product}
              selectedOil={selectedOil}
              sizes="(max-width: 1023px) calc(100vw - 40px), 560px"
            />
          </div>

          <div className="lg:col-span-6 lg:sticky lg:top-[88px] space-y-6">
            <div>
              <span className="editorial-label text-xs font-normal uppercase tracking-[0.16em] text-[var(--muted)] block mb-2">
                {product.house}
              </span>

              <div className="flex flex-wrap items-baseline justify-between gap-4">
                <PageTitleReveal
                  title={product.name}
                  immediate
                  className="editorial-h1 text-3xl sm:text-4xl font-semibold uppercase tracking-[0.06em] text-[var(--obsidian)]"
                />
                <span
                  data-testid="product-detail-price"
                  className="editorial-heading text-2xl font-semibold text-[var(--burgundy)] lining-nums"
                >
                  {formatRM(unitPrice)}
                </span>
              </div>

              <div aria-hidden="true" className="w-10 h-[1px] bg-[var(--gold)] mt-4 mb-4" />

              <p className="editorial-body font-normal text-[var(--muted)] leading-relaxed">
                {product.shortDescription}
              </p>
            </div>

            <ProductNotesList product={product} />

            {/* Authentic Metadata Specifications */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-[var(--cream)] border border-[var(--line)] p-4">
              <div>
                <span className="editorial-label text-xs font-semibold text-[var(--obsidian)] block mb-1">
                  Longevity
                </span>
                <p className="text-xs font-normal text-[var(--muted)]">
                  {selectedOil === 50
                    ? 'Extended skin & fabric hold (lasts longer than 30%)'
                    : product.longevity}
                </p>
              </div>
              <div>
                <span className="editorial-label text-xs font-semibold text-[var(--obsidian)] block mb-1">
                  Projection &amp; Wear
                </span>
                <p className="text-xs font-normal text-[var(--muted)]">
                  {selectedOil === 50
                    ? `Closer, softer projection than 30% · ${product.recommendedFor}`
                    : `${product.projection} · ${product.recommendedFor}`}
                </p>
              </div>
            </div>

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
              addTestId="product-detail-add-to-cart"
            />
          </div>
        </div>
      </div>

      {/* Related Scents Band */}
      <section
        aria-label="More from Drop 01"
        className="editorial-section w-full bg-[var(--cream)] border-t border-[var(--line)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
          <div className="text-center mb-10">
            <h2 className="editorial-h2 uppercase font-semibold tracking-[0.1em] text-[var(--obsidian)]">
              Explore More Scents
            </h2>
            <div aria-hidden="true" className="w-10 h-[1px] bg-[var(--gold)] mx-auto mt-3" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-8">
            {related.map((item, idx) => (
              <RevealBlock key={item.id} delayMs={idx * 70}>
                <button
                  type="button"
                  onClick={() => onSelectProduct(item)}
                  data-has-secondary="false"
                  className="editorial-gallery-card w-full text-left group cursor-pointer bg-transparent border-0 p-0 focus-visible:outline-2 focus-visible:outline-[var(--gold)] focus-visible:outline-offset-4"
                >
                  <div className="aspect-[4/5] w-full bg-[var(--tile)] overflow-hidden">
                    <ProductMedia
                      src={item.image}
                      alt={`${item.name} bottle`}
                      name={item.name}
                      family={item.family}
                      loading="lazy"
                      sizes="(max-width: 639px) 92vw, 380px"
                      fit="cover"
                    />
                  </div>
                  <div className="mt-4">
                    <span className="editorial-label text-[10px] font-normal text-[var(--muted)] block">
                      {item.house}
                    </span>
                    <p className="editorial-heading text-base font-semibold text-[var(--obsidian)] group-hover:text-[var(--burgundy)] mt-0.5">
                      <span className="editorial-card-title-underline">{item.name}</span>
                    </p>
                    <p className="text-xs font-normal text-[var(--burgundy)] mt-1 lining-nums">
                      From {formatRM(item.price30)}
                    </p>
                  </div>
                </button>
              </RevealBlock>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};
