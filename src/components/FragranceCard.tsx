import React from 'react';
import { formatRM, getCatalogPrice } from '../config/fragranceConfig';
import { type BottleSize, type Product } from '../data/fragrances';
import { usePublicStock } from '../context/StockContext';
import { ProductMedia } from './ProductMedia';

interface FragranceCardProps {
  fragrance: Product;
  index?: number;
  isRecommended?: boolean;
  loading?: 'lazy' | 'eager';
  sizes?: string;
  onQuickView: (fragrance: Product, size: BottleSize) => void;
  onViewProduct?: (fragrance: Product) => void;
}

/**
 * Clean product card: 4:5 studio image on --tile, fragrance name, price, and one action.
 */
export const FragranceCard: React.FC<FragranceCardProps> = React.memo(({
  fragrance,
  index: _index = 0,
  isRecommended: _isRecommended = false,
  loading = 'lazy',
  sizes = '(max-width: 767px) 46vw, (max-width: 1023px) 32vw, 445px',
  onQuickView,
  onViewProduct,
}) => {
  const { soldOut30ml, soldOut50ml } = usePublicStock();

  const defaultSize: BottleSize = !soldOut30ml ? '30ml' : '50ml';
  const isAllSoldOut = soldOut30ml && soldOut50ml;
  const secondaryImage =
    fragrance.images && fragrance.images.length > 1 ? fragrance.images[1] : undefined;
  const startingPrice = Math.min(
    getCatalogPrice(fragrance.id, '30ml', 30),
    getCatalogPrice(fragrance.id, '50ml', 30)
  );

  const handleOpenQuickView = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.stopPropagation();
    onQuickView(fragrance, defaultSize);
  };

  const handleOpenCardDetails = () => {
    if (onViewProduct) {
      onViewProduct(fragrance);
      return;
    }
    onQuickView(fragrance, defaultSize);
  };

  return (
    <article
      data-testid={`product-card-${fragrance.slug}`}
      data-has-secondary={secondaryImage ? 'true' : 'false'}
      className="editorial-scope editorial-gallery-card relative bg-transparent flex flex-col h-full group"
    >
      {/* 4:5 Image Tile on --tile with 1px hairline border & object-cover */}
      <button
        type="button"
        onClick={handleOpenCardDetails}
        aria-label={`View ${fragrance.name} details`}
        className="relative w-full aspect-[4/5] bg-[var(--tile)] border border-[var(--line)] overflow-hidden block cursor-pointer p-0 text-left"
      >
        <ProductMedia
          src={fragrance.image}
          hoverSrc={secondaryImage}
          alt={`${fragrance.name} fragrance bottle`}
          name={fragrance.name}
          family={fragrance.family}
          loading={loading}
          sizes={sizes}
          fit="cover"
        />
      </button>

      {/* 16px Gap below image -> Name, Price, One Action */}
      <div className="mt-4 flex-1 flex flex-col items-start text-left">
        <h3 className="editorial-h3 text-[var(--obsidian)] min-h-[2.4em] max-w-full">
          <button
            type="button"
            onClick={handleOpenCardDetails}
            data-testid={`card-open-${fragrance.slug}`}
            className="min-h-[44px] inline-flex items-center text-left cursor-pointer hover:text-[var(--burgundy)] transition-colors"
          >
            <span className="editorial-card-title-underline">{fragrance.name}</span>
          </button>
        </h3>

        <p
          data-testid={`card-price-${fragrance.slug}`}
          className="editorial-body font-semibold text-[var(--gold-ink)] mt-2 lining-nums"
        >
          From {formatRM(startingPrice)}
        </p>

        <button
          type="button"
          onClick={handleOpenQuickView}
          data-testid={`card-quick-add-${fragrance.slug}`}
          aria-label={isAllSoldOut ? `View Options for ${fragrance.name}` : `Quick Add ${fragrance.name}`}
          className="editorial-btn editorial-btn-secondary w-full mt-4"
        >
          <span>{isAllSoldOut ? 'View Options' : 'Quick Add'}</span>
        </button>
      </div>
    </article>
  );
});
