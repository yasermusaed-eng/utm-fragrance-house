import React, { Suspense, useCallback, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowsDownUp, MagnifyingGlass } from '@phosphor-icons/react';
import {
  PRODUCTS,
  type BottleSize,
  type FragranceFamily,
  type Product,
} from '../data/fragrances';
import { lazyWithRetry, preloadCriticalOverlays } from '../utils/lazyWithRetry';
import { ErrorBoundary } from './ErrorBoundary';
import { FragranceCard } from './FragranceCard';
import { FragranceCardSkeleton } from './FragranceCardSkeleton';
import { PageHeader, StickyToolbar } from './editorial/PageHeader';
import { EmptyState } from './editorial/EmptyState';
import { EDITORIAL_CARD_TRANSITION, EDITORIAL_CARD_VARIANTS } from './editorial/motion';

const ProductQuickViewModal = lazyWithRetry(
  () => import('./ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal })),
  'ProductQuickViewModal'
);

type SortOption = 'featured' | 'price-asc' | 'price-desc';
type FamilyGroupId = 'all' | 'fresh-woody' | 'sweet-oud';

const FAMILY_GROUPS: ReadonlyArray<{
  id: FamilyGroupId;
  label: string;
  families?: readonly FragranceFamily[];
}> = [
  { id: 'all', label: 'All Scents' },
  { id: 'fresh-woody', label: 'Fresh & Woody', families: ['Fresh', 'Woody'] },
  { id: 'sweet-oud', label: 'Sweet, Oriental & Oud', families: ['Sweet', 'Oriental', 'Oud'] },
] as const;

interface FragranceListProps {
  isLoading?: boolean;
  initialSearchQuery?: string;
  onBack?: () => void;
  onOpenCustomBlend?: () => void;
  onViewProduct?: (product: Product) => void;
}

export const FragranceList: React.FC<FragranceListProps> = React.memo(({
  isLoading = false,
  initialSearchQuery = '',
  onBack,
  onOpenCustomBlend: _onOpenCustomBlend,
  onViewProduct,
}) => {
  const [activeGroup, setActiveGroup] = useState<FamilyGroupId>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState<string>(initialSearchQuery);

  React.useEffect(() => {
    const trimmed = initialSearchQuery.trim();
    if (!trimmed) {
      setSearchQuery('');
      return;
    }

    const lower = trimmed.toLowerCase();
    if (lower === 'fresh,woody' || lower === 'fresh & woody') {
      setActiveGroup('fresh-woody');
      setSearchQuery('');
      return;
    }
    if (lower === 'sweet,oriental,oud' || lower === 'sweet, oriental & oud') {
      setActiveGroup('sweet-oud');
      setSearchQuery('');
      return;
    }

    setSearchQuery(trimmed);
    setActiveGroup('all');
  }, [initialSearchQuery]);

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
    const activeGroupDef = FAMILY_GROUPS.find((g) => g.id === activeGroup);
    const queryTokens = normalizedQuery
      .split(',')
      .map((token) => token.trim())
      .filter(Boolean);
    const knownFamilies = new Set(PRODUCTS.map((p) => p.family.toLowerCase()));
    const isMultiFamilyQuery =
      queryTokens.length > 0 && queryTokens.every((token) => knownFamilies.has(token));

    const matches = PRODUCTS.filter((item: Product) => {
      const matchesGroup =
        !activeGroupDef?.families || activeGroupDef.families.includes(item.family);
      const matchesSearch =
        queryTokens.length === 0 ||
        (isMultiFamilyQuery
          ? queryTokens.includes(item.family.toLowerCase())
          : queryTokens.some(
              (token) =>
                item.family.toLowerCase() === token ||
                item.name.toLowerCase().includes(token) ||
                item.house.toLowerCase().includes(token) ||
                item.shortDescription.toLowerCase().includes(token)
            ));

      return matchesGroup && matchesSearch;
    });

    if (sortBy === 'price-asc') {
      return [...matches].sort((a, b) => a.price30 - b.price30 || a.price50 - b.price50);
    }
    if (sortBy === 'price-desc') {
      return [...matches].sort((a, b) => b.price30 - a.price30 || b.price50 - a.price50);
    }
    return matches;
  }, [activeGroup, normalizedQuery, sortBy]);

  const handleResetFilters = () => {
    setSearchQuery('');
    setActiveGroup('all');
    setSortBy('featured');
  };

  const handleSelectFamilyGroup = (groupId: FamilyGroupId) => {
    setActiveGroup(groupId);
    if (searchQuery) {
      setSearchQuery('');
    }
  };

  const renderCard = (product: Product, index: number) => (
    <motion.div
      key={product.id}
      layout
      variants={EDITORIAL_CARD_VARIANTS}
      initial="hidden"
      animate="visible"
      exit="exit"
      transition={EDITORIAL_CARD_TRANSITION}
      className="h-full"
    >
      <FragranceCard
        fragrance={product}
        index={index}
        isRecommended={Boolean(product.featured)}
        onQuickView={handleOpenQuickView}
        onViewProduct={onViewProduct}
      />
    </motion.div>
  );

  const stickyFilterToolbar = (
    <div className="py-3.5 flex flex-col md:flex-row md:items-center justify-between gap-3">
      {/* Scent Family Chips */}
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filter collection by scent family"
      >
        {FAMILY_GROUPS.map((group) => {
          const isActive = activeGroup === group.id && !normalizedQuery;
          return (
            <button
              key={group.id}
              type="button"
              onClick={() => handleSelectFamilyGroup(group.id)}
              aria-pressed={isActive}
              data-testid={`collection-chip-${group.id}`}
              className="editorial-chip"
            >
              {group.label}
            </button>
          );
        })}
      </div>

      {/* Right: Count + Sort Dropdown */}
      <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
        <span
          data-testid="collection-count"
          className="text-sm font-normal text-[var(--muted)] lining-nums whitespace-nowrap"
        >
          {filteredProducts.length}{' '}
          {filteredProducts.length === 1 ? 'fragrance' : 'fragrances'}
        </span>

        <div className="relative w-full sm:w-44">
          <label htmlFor="scent-sort" className="sr-only">
            Sort fragrances
          </label>
          <ArrowsDownUp
            className="w-3.5 h-3.5 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
            aria-hidden="true"
          />
          <select
            id="scent-sort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            className="w-full min-h-[44px] bg-[var(--white)] border border-[var(--line)] pl-8 pr-3 py-2 text-base md:text-sm font-normal text-[var(--obsidian)] focus:border-[var(--obsidian)] cursor-pointer"
          >
            <option value="featured">Featured</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
          </select>
        </div>
      </div>
    </div>
  );

  return (
    <div id="scents" className="editorial-scope bg-[var(--white)] text-[var(--obsidian)]">
      {/* Shared Sitewide PageHeader + Sticky Filter Bar */}
      <PageHeader
        eyebrow="Drop 01 · 11 Scents"
        title="The Collection"
        intro="Small-batch European and Arabian extraits compounded for Malaysian wear."
        onBack={onBack}
      />

      <StickyToolbar>{stickyFilterToolbar}</StickyToolbar>

      {/* Calm Gallery Body */}
      <section aria-label="Fragrance gallery" className="editorial-section bg-[var(--white)]">
        <h2 className="sr-only">Drop 01 Fragrance Lineup</h2>
        {isLoading ? (
          <div
            className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-x-8 md:gap-y-12 lg:gap-x-[40px] lg:gap-y-[64px]"
            aria-busy="true"
            aria-label="Loading fragrance collection"
          >
            {Array.from({ length: 6 }).map((_, idx) => (
              <FragranceCardSkeleton key={idx} />
            ))}
          </div>
        ) : filteredProducts.length > 0 ? (
          <>
            {/* Continuous Responsive Gallery Grid */}
            <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
              <motion.div
                layout
                data-testid="collection-grid"
                className="grid grid-cols-2 md:grid-cols-3 gap-4 md:gap-x-8 md:gap-y-12 lg:gap-x-[40px] lg:gap-y-[64px] items-stretch"
              >
                <AnimatePresence mode="popLayout" initial={false}>
                  {filteredProducts.map((product, index) => renderCard(product, index))}
                </AnimatePresence>
              </motion.div>
            </div>
          </>
        ) : (
          <div className="max-w-[1280px] mx-auto px-4 sm:px-8">
            <EmptyState
              testId="collection-empty-state"
              icon={<MagnifyingGlass className="w-5 h-5" />}
              title="No Matching Fragrances"
              description={
                searchQuery
                  ? `No scents matched "${searchQuery.replace(/,/g, ', ')}". Reset filters or explore the full ${PRODUCTS.length}-scent archive.`
                  : `No fragrances matched the selected family filter.`
              }
              primaryAction={{
                label: `Show All ${PRODUCTS.length} Scents`,
                onClick: handleResetFilters,
              }}
            />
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
                onViewFullDetails={onViewProduct}
                onClose={() => setQuickViewState(null)}
              />
            </Suspense>
          </ErrorBoundary>
        )}
      </section>
    </div>
  );
});
