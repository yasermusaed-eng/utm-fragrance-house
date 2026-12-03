import React, { Suspense, lazy, useCallback, useMemo, useRef, useState } from 'react';
import { ArrowsDownUp, CaretLeft, CaretRight, MagnifyingGlass, X } from '@phosphor-icons/react';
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
import { FragranceCard } from './FragranceCard';
import { FragranceCardSkeleton } from './FragranceCardSkeleton';

const ProductQuickViewModal = lazy(() =>
  import('./ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal }))
);

type SortOption = 'featured' | 'price-asc' | 'price-desc';
type FilterGroup = 'all' | 'fresh-woody' | 'warm-oud';

const FILTER_TABS: Array<{ id: FilterGroup; label: string; recommended?: boolean }> = [
  { id: 'all', label: 'All Scents', recommended: true },
  { id: 'fresh-woody', label: 'Fresh & Woody' },
  { id: 'warm-oud', label: 'Sweet, Oriental & Oud' },
];

const CARDS_PER_PAGE = 3;

interface FragranceListProps {
  isLoading?: boolean;
}

export const FragranceList: React.FC<FragranceListProps> = React.memo(({ isLoading = false }) => {
  const [activeFilter, setActiveFilter] = useState<FilterGroup>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [currentPage, setCurrentPage] = useState<number>(0);
  const gridTopRef = useRef<HTMLDivElement>(null);

  const handlePageChange = useCallback((nextPage: number) => {
    setCurrentPage(nextPage);
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    requestAnimationFrame(() => {
      gridTopRef.current?.scrollIntoView({
        behavior: prefersReduced ? 'auto' : 'smooth',
        block: 'start',
      });
    });
  }, []);
  const [hasLoadedQuickView, setHasLoadedQuickView] = useState<boolean>(false);
  const [quickViewState, setQuickViewState] = useState<{
    product: Product;
    initialSize: BottleSize;
  } | null>(null);

  const handleOpenQuickView = useCallback((product: Product, initialSize: BottleSize) => {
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

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / CARDS_PER_PAGE));
  const safePage = Math.min(currentPage, totalPages - 1);
  const pageStart = safePage * CARDS_PER_PAGE;
  const visibleProducts = filteredProducts.slice(pageStart, pageStart + CARDS_PER_PAGE);

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveFilter('all');
    setSortBy('featured');
    setCurrentPage(0);
  };

  return (
    <section id="scents" className="surface-section py-10 sm:py-14">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <div className="text-center max-w-3xl mx-auto mb-8">
        <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2.5">
          Catalog
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-3">
          {PRODUCTS.length} Debut Scents
        </h2>
        <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
          Available in <strong className="text-[#F6E3B4]">{LINEUP_TIERS_LABEL}</strong>{' '}
          <span className="text-xs sm:text-sm text-[#B8A79A]">
            ({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)
          </span>
          . Toggle 30ml / 50ml and tier on any card, or open Quick View for notes.
        </p>
      </div>

      {/* Filter (Max 3 tabs), Sort & Search Controls */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-8">
        <div
          className="flex flex-wrap items-center justify-center lg:justify-start gap-2"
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
                  setCurrentPage(0);
                }}
                aria-pressed={isActive}
                className={`min-h-[44px] px-4 py-2 rounded-lg text-xs font-semibold tracking-wide cursor-pointer tactile-press ${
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

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          <div className="relative sm:w-52">
            <label htmlFor="scent-sort" className="sr-only">
              Sort scents by price
            </label>
            <ArrowsDownUp
              className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="scent-sort"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value as SortOption);
                setCurrentPage(0);
              }}
              className="w-full min-h-[44px] bg-[#160408] border border-[#D4AF37]/35 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:border-[#F6E3B4] cursor-pointer"
            >
              <option value="featured" className="bg-[#140306] text-white">
                Sort: Featured
              </option>
              <option value="price-asc" className="bg-[#140306] text-white">
                Price: Low to High
              </option>
              <option value="price-desc" className="bg-[#140306] text-white">
                Price: High to Low
              </option>
            </select>
          </div>

          <div className="relative sm:w-64">
            <label htmlFor="scent-search" className="sr-only">
              Search scent or family
            </label>
            <MagnifyingGlass
              className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="scent-search"
              type="text"
              placeholder="Search fragrance..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setCurrentPage(0);
              }}
              className="w-full min-h-[44px] bg-[#160408] border border-[#D4AF37]/35 rounded-lg pl-10 pr-11 py-2 text-xs text-white placeholder-[#B8A79A] placeholder:opacity-100 focus:border-[#F6E3B4]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setCurrentPage(0);
                }}
                aria-label="Clear search query"
                className="w-11 h-11 absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#B8A79A] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid (Max 3 cards at once) */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch"
          aria-busy="true"
          aria-label="Loading fragrance collection"
        >
          {Array.from({ length: 3 }).map((_, idx) => (
            <FragranceCardSkeleton key={idx} />
          ))}
        </div>
      ) : visibleProducts.length > 0 ? (
        <div ref={gridTopRef} className="space-y-6 scroll-mt-24">
          <div className="flex items-center justify-between text-xs px-1 text-[#C5B3A3] flex-wrap gap-2">
            <span className="lining-nums">
              Showing <strong className="text-[#F6E3B4]">{pageStart + 1}–{pageStart + visibleProducts.length}</strong> of {filteredProducts.length} fragrances
            </span>
            {(activeFilter !== 'all' || normalizedQuery || sortBy !== 'featured') && (
              <button
                type="button"
                onClick={handleResetFilters}
                className="text-[#D4AF37] hover:text-[#F6E3B4] underline cursor-pointer min-h-[44px] px-2"
              >
                Show all {PRODUCTS.length}
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-stretch">
            {visibleProducts.map((product, index) => (
              <FragranceCard
                key={product.id}
                fragrance={product}
                index={index}
                isRecommended={product.id === PRODUCTS[0].id}
                onQuickView={handleOpenQuickView}
              />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D4AF37]/20">
              <button
                type="button"
                disabled={safePage === 0}
                onClick={() => handlePageChange(Math.max(0, safePage - 1))}
                className="btn-gold-outline tactile-press px-4 py-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <CaretLeft className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Previous 3</span>
              </button>

              <span className="text-xs font-semibold text-[#F6E3B4] lining-nums">
                Page {safePage + 1} of {totalPages}
              </span>

              <button
                type="button"
                disabled={safePage >= totalPages - 1}
                onClick={() => handlePageChange(Math.min(totalPages - 1, safePage + 1))}
                className="btn-gold-outline tactile-press px-4 py-2.5 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
              >
                <span>Next 3</span>
                <CaretRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              </button>
            </div>
          )}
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
            Reset filters
          </button>
        </div>
      )}

      {hasLoadedQuickView && (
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
      )}
      </div>
    </section>
  );
});
