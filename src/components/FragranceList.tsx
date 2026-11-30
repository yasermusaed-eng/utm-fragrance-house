import React, { Suspense, lazy, useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, ArrowUpDown, Search, Sliders, X } from 'lucide-react';
import {
  PRODUCTS,
  type BottleSize,
  type FragranceFamily,
  type Product,
} from '../data/fragrances';
import { OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { FragranceCard } from './FragranceCard';
import { FragranceCardSkeleton } from './FragranceCardSkeleton';

const ProductQuickViewModal = lazy(() =>
  import('./ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal }))
);

type SortOption = 'featured' | 'price-asc' | 'price-desc';

const FAMILIES: Array<{ id: 'all' | FragranceFamily; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'Fresh', label: 'Fresh' },
  { id: 'Woody', label: 'Woody' },
  { id: 'Sweet', label: 'Sweet' },
  { id: 'Oriental', label: 'Oriental' },
  { id: 'Oud', label: 'Oud' },
];

interface FragranceListProps {
  isLoading?: boolean;
}

export const FragranceList: React.FC<FragranceListProps> = ({ isLoading = false }) => {
  const [activeFilter, setActiveFilter] = useState<'all' | FragranceFamily>('all');
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [quickViewState, setQuickViewState] = useState<{
    product: Product;
    initialSize: BottleSize;
  } | null>(null);

  const normalizedQuery = searchQuery.trim().toLowerCase();

  const filteredProducts = useMemo(() => {
    const matches = PRODUCTS.filter((item: Product) => {
      const matchesFamily = activeFilter === 'all' || item.family === activeFilter;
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

  return (
    <section id="scents" className="py-16 sm:py-20 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
      {/* Section Header */}
      <motion.div
        initial={{ opacity: 0, y: 18 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true, amount: 0.15 }}
        transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
        className="text-center max-w-3xl mx-auto mb-10"
      >
        <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-3">
          The Curated Lineup
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-4">
          {PRODUCTS.length} Confirmed Debut Scents
        </h2>
        <p className="text-sm sm:text-base text-[#D4C4B4] leading-relaxed">
          Compounded at verified {OIL_CONCENTRATION_LABEL}. Toggle sizes to preview RM pricing or open quick view for full notes.
        </p>
      </motion.div>

      {/* Minimal Filter, Sort & Search Controls (Hick's Law) */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 mb-10">
        {/* Family Filter Chips */}
        <div
          className="flex flex-wrap items-center justify-center lg:justify-start gap-2"
          role="group"
          aria-label="Filter scents by family"
        >
          {FAMILIES.map((tab) => {
            const isActive = activeFilter === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveFilter(tab.id)}
                aria-pressed={isActive}
                className={`min-h-[44px] px-4 py-2 rounded-full text-xs font-semibold tracking-wide transition-all cursor-pointer ${
                  isActive
                    ? 'bg-[#D4AF37] text-[#140306] shadow-md shadow-[#D4AF37]/30'
                    : 'bg-[#1b050b] text-[#E2D4C6] border border-[#D4AF37]/30 hover:border-[#F6E3B4]'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Sort & Search Pair */}
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 w-full lg:w-auto">
          {/* Price Sort */}
          <div className="relative sm:w-52">
            <label htmlFor="scent-sort" className="sr-only">
              Sort scents by price
            </label>
            <ArrowUpDown
              className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <select
              id="scent-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/35 rounded-full pl-11 pr-4 py-2 text-xs text-white focus:border-[#F6E3B4] cursor-pointer"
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

          {/* Search Input */}
          <div className="relative sm:w-64">
            <label htmlFor="scent-search" className="sr-only">
              Search scent or family
            </label>
            <Search
              className="w-4 h-4 text-[#D4AF37] absolute left-4 top-1/2 -translate-y-1/2 pointer-events-none"
              aria-hidden="true"
            />
            <input
              id="scent-search"
              type="text"
              placeholder="Search fragrance..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/35 rounded-full pl-11 pr-11 py-2 text-xs text-white placeholder-[#B8A79A] placeholder:opacity-100 focus:border-[#F6E3B4] transition-colors"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                aria-label="Clear search query"
                className="w-11 h-11 absolute right-0 top-1/2 -translate-y-1/2 flex items-center justify-center text-[#B8A79A] hover:text-white cursor-pointer"
              >
                <X className="w-4 h-4" aria-hidden="true" />
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Product Grid / Skeleton / Empty State */}
      {isLoading ? (
        <div
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch"
          aria-busy="true"
          aria-label="Loading fragrance collection"
        >
          {Array.from({ length: 6 }).map((_, idx) => (
            <FragranceCardSkeleton key={idx} />
          ))}
        </div>
      ) : filteredProducts.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 items-stretch">
          {filteredProducts.map((product, index) => (
            <FragranceCard
              key={product.id}
              fragrance={product}
              index={index}
              onQuickView={(prod, size) =>
                setQuickViewState({ product: prod, initialSize: size })
              }
            />
          ))}

          {activeFilter === 'all' && !normalizedQuery && (
            <motion.article
              layout
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.08 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              data-testid="custom-blend-collection-card"
              className="rounded-2xl overflow-hidden flex flex-col justify-between h-full border border-dashed border-[#D4AF37]/50 bg-gradient-to-b from-[#2a0711] via-[#170409] to-[#110205] p-6 sm:p-7 text-left shadow-xl"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-[10px] font-bold tracking-[0.2em] uppercase px-2.5 py-1 rounded-full bg-[#24070f] border border-[#D4AF37]/45 text-[#F6E3B4]">
                    Bespoke Budget Option
                  </span>
                  <div className="w-10 h-10 rounded-xl bg-[#D4AF37]/15 border border-[#D4AF37]/35 flex items-center justify-center text-[#D4AF37]">
                    <Sliders className="w-4 h-4" aria-hidden="true" />
                  </div>
                </div>

                <div>
                  <h3 className="font-cinzel text-fluid-h3 font-bold text-white leading-snug">
                    Custom Budget Blend
                  </h3>
                  <p className="text-xs sm:text-sm text-[#E0D0C2] leading-relaxed mt-2">
                    Tell us your budget. We&apos;ll craft the best blend it allows.
                  </p>
                </div>

                <div className="p-3.5 rounded-xl bg-[#130306]/85 border border-[#D4AF37]/25 space-y-1.5 text-xs text-[#C5B3A3]">
                  <div>1. Pick any of the 11 scents</div>
                  <div>2. Enter your budget in whole RM</div>
                  <div>3. Add scent notes for hand-crafting</div>
                </div>
              </div>

              <div className="pt-6">
                <a
                  href="#custom-blend"
                  className="btn-gold-primary gold-shimmer w-full min-h-[44px] px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2"
                >
                  <span>Build Custom Blend</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </a>
              </div>
            </motion.article>
          )}
        </div>
      ) : (
        <div className="glass-panel text-center py-12 px-6 rounded-2xl">
          <p className="text-sm text-[#E0D0C2]">
            No fragrances found matching "{searchQuery}".
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              setActiveFilter('all');
              setSortBy('featured');
            }}
            className="mt-4 min-h-[44px] px-5 py-2.5 rounded-xl btn-gold-outline text-xs cursor-pointer"
          >
            Reset filters
          </button>
        </div>
      )}

      {/* Quick-View Product Modal (lazy-loaded on demand) */}
      {quickViewState && (
        <Suspense fallback={null}>
          <ProductQuickViewModal
            product={quickViewState.product}
            initialSize={quickViewState.initialSize}
            onClose={() => setQuickViewState(null)}
          />
        </Suspense>
      )}
    </section>
  );
};
