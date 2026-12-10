import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { ArrowsDownUp, MagnifyingGlass, X } from '@phosphor-icons/react';
import {
  PRODUCTS,
  type BottleSize,
  type Product,
} from '../data/fragrances';
import {
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  SIGNATURE_OIL_PERCENT,
} from '../config/fragranceConfig';
import { lazyWithRetry, preloadCriticalOverlays } from '../utils/lazyWithRetry';
import { ErrorBoundary } from './ErrorBoundary';
import { FragranceCard } from './FragranceCard';
import { FragranceCardSkeleton } from './FragranceCardSkeleton';

const ProductQuickViewModal = lazyWithRetry(
  () => import('./ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal })),
  'ProductQuickViewModal'
);

type SortOption = 'featured' | 'price-asc' | 'price-desc';
type FilterGroup = 'all' | 'fresh-woody' | 'warm-oud';

const FILTER_TABS: Array<{ id: FilterGroup; label: string; recommended?: boolean }> = [
  { id: 'all', label: 'All Scents', recommended: true },
  { id: 'fresh-woody', label: 'Fresh & Woody' },
  { id: 'warm-oud', label: 'Sweet, Oriental & Oud' },
];

interface FragranceListProps {
  isLoading?: boolean;
}

export const FragranceList: React.FC<FragranceListProps> = React.memo(({ isLoading = false }) => {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [hasLoadedQuickView, setHasLoadedQuickView] = useState<boolean>(false);
  const [quickViewState, setQuickViewState] = useState<{
    product: Product;
    initialSize: BottleSize;
  } | null>(null);

  const handleOpenQuickView = useCallback((product: Product, initialSize: BottleSize) => {
    preloadCriticalOverlays();
    setHasLoadedQuickView(true);
    setQuickViewState({ product, initialSize });
  }, []);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const matches = PRODUCTS.filter((item: Product) => {
      const matchesFamily =
        activeFilter === 'all' ||
        (activeFilter === 'fresh-woody' &&
          (item.family === 'Fresh' || item.family === 'Woody')) ||
        (activeFilter === 'warm-oud' &&
          (item.family === 'Sweet' || item.family === 'Oriental' || item.family === 'Oud'));

      const matchesSearch =
        !normalizedQuery ||
        item.name.toLowerCase().includes(normalizedQuery) ||
        item.house.toLowerCase().includes(normalizedQuery) ||
        item.family.toLowerCase().includes(normalizedQuery) ||
        item.shortDescription.toLowerCase().includes(normalizedQuery);

      return matchesFamily && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...matches].sort((a, b) => a.price30 - b.price30 || a.price50 - b.price50);
    }
    if (sortBy === 'price-desc') {
      return [...matches].sort((a, b) => b.price30 - a.price30 || b.price50 - a.price50);
    }
    return matches;
  }, [activeFilter, normalizedQuery, sortBy]);

  const hasActiveFilterOrSearch = activeFilter !== 'all' || Boolean(normalizedQuery);
  const hasAnyModification = hasActiveFilterOrSearch || sortBy !== 'featured';

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
    setSortBy('featured');
  };

  return (
    <section id="scents" className="surface-section py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-6 sm:mb-8">
        <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2">
          Catalog
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-2.5 sm:mb-3">
          {PRODUCTS.length} Debut Scents
        </h2>
        <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
          Available in <strong className="text-[#F6E3B4]">{LINEUP_TIERS_LABEL}</strong>{' '}
          <span className="text-xs sm:text-sm text-[#B8A79A]">
            ({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)
          </span>
          . Tap any card to customize or inspect scent notes.
        </p>
      </div>

      {/* Filter (Max 3 tabs, horizontal rail on mobile), Search & Sort Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3 sm:gap-4 mb-6 sm:mb-8">
        <div
          className="flex flex-nowrap overflow-x-auto sm:flex-wrap items-center justify-start gap-2 pb-1 -mx-1 px-1"
          role="group"
          aria-label="Filter scents by family"
        >
          {FILTER_TABS.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => {
                  setActiveFilter(tab.id);
                }}
                aria-pressed={isActive}
                className={`min-h-[44px] px-3.5 sm:px-4 py-2 rounded-lg text-xs font-semibold tracking-wide cursor-pointer tactile-press shrink-0 whitespace-nowrap ${
                  isActive
                    ? 'btn-gold-active'
                    : 'btn-gold-option hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="grid grid-cols-[1fr_auto] sm:flex items-center gap-2 sm:gap-3 w-full lg:w-auto">
          <div className="relative flex-1 sm:w-64 sm:order-2">
            <label htmlFor="scent-search" className="sr-only">
              Search scent or family
            </label>
            <MagnifyingGlass
              className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="scent-search"
              type="text"
              placeholder="Search fragrance..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
              }}
              className="w-full min-h-[44px] bg-[#160408] border border-[#D4AF37]/35 rounded-lg pl-9 pr-10 py-2 text-base sm:text-xs text-white placeholder-[#B8A79A] placeholder:opacity-100 focus:border-[#F6E3B4]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                }}
                aria-label="Clear search query"
                className="w-11 h-11 absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#B8A79A] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>

          <div className="relative sm:w-48 sm:order-1">
            <label htmlFor="scent-sort" className="sr-only">
              Sort scents by price
            </label>
            <ArrowsDownUp
              className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="scent-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
              }}
              className="w-full min-h-[44px] bg-[#160408] border border-[#D4AF37]/35 rounded-lg pl-9 pr-3 py-2 text-xs text-white focus:border-[#F6E3B4] cursor-pointer"
            >
              <option value="featured" className="bg-[#140306] text-white">
                Featured
              </option>
              <option value="price-asc" className="bg-[#140306] text-white">
                Price: Low
              </option>
              <option value="price-desc" className="bg-[#140306] text-white">
                Price: High
              </option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-stretch"
          aria-busy="true"
          aria-label="Loading fragrance collection"
        >
          {Array.from({ length: 3 }).map((_, idx) => (
            <FragranceCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="space-y-4 sm:space-y-6">
          <div className="flex items-center justify-between text-xs px-1 text-[#C5B3A3] flex-wrap gap-2">
            <span data-testid="collection-count" className="lining-nums">
              {hasActiveFilterOrSearch ? (
                <>
                  Showing <strong className="text-[#F6E3B4]">{filteredProducts.length}</strong> of {PRODUCTS.length} fragrances
                </>
              ) : (
                <>
                  <strong className="text-[#F6E3B4]">{PRODUCTS.length}</strong> fragrances
                </>
              )}
            </span>
            {hasAnyModification && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[#D4AF37] hover:text-[#F6E3B4] underline cursor-pointer min-h-[44px] px-2"
              >
                Show all {PRODUCTS.length}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6 items-stretch">
            {filteredProducts.map((product, index) => (
              <FragranceCard
                key={product.id}
                fragrance={product}
                index={index}
                isRecommended={product.id === PRODUCTS[0].id}
                onQuickView={handleOpenQuickView}
              />
            ))}
          </div>
        </div>
      ) : (
        <div className="surface-panel text-center py-12 px-6 rounded-[10px]">
          <p className="text-sm text-[#E0D0C2]">
            No fragrances found matching &ldquo;{searchQuery}&rdquo;.
          </p>
          <button
            type="button"
            onClick={handleResetFilters}
            className="mt-4 min-h-[44px] px-5 py-2.5 rounded-lg btn-gold-outline text-xs cursor-pointer"
          >
            Show all {PRODUCTS.length}
          </button>
        </div>
      )}

      {hasLoadedQuickView && (
        <ErrorBoundary
          variant="overlay"
          title="Quick View"
          onReset={() => setQuickViewState(null)}
        >
          <Suspense fallback={null}>
            <ProductQuickViewModal
              product={quickViewState?.product ?? null}
              products={filteredProducts.length > 0 ? filteredProducts : PRODUCTS}
              initialSize={quickViewState?.initialSize ?? '50ml'}
              onSelectProduct={(prod) =>
                setQuickViewState((prev) => ({
                  product: prod,
                  initialSize: prev?.initialSize ?? '50ml',
                }))
              }
              onClose={() => setQuickViewState(null)}
            />
          </Suspense>
        </ErrorBoundary>
      )}
      </div>
    </section>
  );
});
