import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { CaretLeft, CaretRight } from '@phosphor-icons/react';
import { PRODUCTS, type BottleSize, type Product } from '../data/fragrances';
import { lazyWithRetry, preloadCriticalOverlays } from '../utils/lazyWithRetry';
import { ErrorBoundary } from './ErrorBoundary';
import { FragranceCard } from './FragranceCard';
import { RevealBlock } from './editorial/Reveal';
import { usePrefersReducedMotion } from './editorial/revealHooks';

const ProductQuickViewModal = lazyWithRetry(
  () => import('./ProductQuickViewModal').then((m) => ({ default: m.ProductQuickViewModal })),
  'ProductQuickViewModal'
);

function useIsDesktopCarousel(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

interface GesturesCarouselSectionProps {
  onViewProduct?: (product: Product) => void;
  onOpenCollection?: () => void;
}

export const GesturesCarouselSection: React.FC<GesturesCarouselSectionProps> = React.memo(
  ({ onViewProduct, onOpenCollection }) => {
    const isDesktop = useIsDesktopCarousel();
    const prefersReducedMotion = usePrefersReducedMotion();

    const [activeIndex, setActiveIndex] = useState(0);
    const [hasLoadedQuickView, setHasLoadedQuickView] = useState(false);
    const [quickViewState, setQuickViewState] = useState<{
      product: Product;
      initialSize: BottleSize;
    } | null>(null);

    const trackRef = useRef<HTMLDivElement>(null);
    const cardRefs = useRef<Array<HTMLElement | null>>([]);

    const items = PRODUCTS;

    const cardsPerPage = isDesktop ? 3 : 1;
    const pageCount = Math.max(1, Math.ceil(items.length / cardsPerPage));
    const clampedActivePage = Math.min(activeIndex, pageCount - 1);

    const scrollToPage = useCallback(
      (pageIndex: number) => {
        const nextPage = Math.max(0, Math.min(pageIndex, pageCount - 1));
        const targetCardIndex = nextPage * cardsPerPage;
        const track = trackRef.current;
        const cardEl = cardRefs.current[targetCardIndex];
        setActiveIndex(nextPage);

        if (track && cardEl) {
          const left = cardEl.offsetLeft - track.offsetLeft;
          track.scrollTo({
            left,
            behavior: prefersReducedMotion ? 'auto' : 'smooth',
          });
        }
      },
      [cardsPerPage, pageCount, prefersReducedMotion]
    );

    const handleTrackScroll = useCallback(() => {
      const track = trackRef.current;
      if (!track) return;

      const currentLeft = track.scrollLeft;
      let closestPage = 0;
      let minDistance = Number.POSITIVE_INFINITY;

      for (let page = 0; page < pageCount; page++) {
        const cardEl = cardRefs.current[page * cardsPerPage];
        if (!cardEl) continue;
        const cardOffset = cardEl.offsetLeft - track.offsetLeft;
        const distance = Math.abs(currentLeft - cardOffset);
        if (distance < minDistance) {
          minDistance = distance;
          closestPage = page;
        }
      }

      setActiveIndex(closestPage);
    }, [cardsPerPage, pageCount]);

    const handleKeyDown = useCallback(
      (e: React.KeyboardEvent<HTMLElement>) => {
        if (e.key === 'ArrowRight') {
          e.preventDefault();
          scrollToPage(clampedActivePage + 1);
        } else if (e.key === 'ArrowLeft') {
          e.preventDefault();
          scrollToPage(clampedActivePage - 1);
        } else if (e.key === 'Home') {
          e.preventDefault();
          scrollToPage(0);
        } else if (e.key === 'End') {
          e.preventDefault();
          scrollToPage(pageCount - 1);
        }
      },
      [clampedActivePage, pageCount, scrollToPage]
    );

    const handleOpenQuickView = useCallback((product: Product, initialSize: BottleSize) => {
      preloadCriticalOverlays();
      setHasLoadedQuickView(true);
      setQuickViewState({ product, initialSize });
    }, []);

    return (
      <section
        id="gestures"
        data-testid="gestures-carousel-section"
        aria-roledescription="carousel"
        aria-labelledby="gestures-heading"
        onKeyDown={handleKeyDown}
        className="editorial-scope editorial-section bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]"
      >
        <div className="max-w-[1060px] mx-auto px-4 sm:px-6 lg:px-8">
          <RevealBlock as="header" className="text-center max-w-2xl mx-auto mb-8 lg:mb-10">
            <h2
              id="gestures-heading"
              data-testid="gestures-heading"
              className="editorial-h2 uppercase font-semibold tracking-[0.12em] text-[var(--obsidian)]"
            >
              Featured Fragrances
            </h2>
            <div
              aria-hidden="true"
              data-testid="gestures-gold-ornament"
              className="w-12 h-[1px] bg-[var(--gold)] mx-auto mt-4"
            />
          </RevealBlock>

          {isDesktop ? (
            /* Desktop: Left/Right < > Arrows Flanking Cards So Full Bottle Images & Arrows Fit Together */
            <div>
              <div className="flex items-center gap-4 lg:gap-6">
                <button
                  type="button"
                  onClick={() => scrollToPage(clampedActivePage - 1)}
                  disabled={clampedActivePage <= 0}
                  aria-label="Previous products"
                  data-testid="carousel-prev"
                  className="w-[44px] h-[44px] shrink-0 inline-flex items-center justify-center border border-[var(--obsidian)] bg-transparent text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--white)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <CaretLeft className="w-4 h-4" aria-hidden="true" />
                </button>

                <div
                  ref={trackRef}
                  tabIndex={0}
                  role="region"
                  aria-label="Featured fragrance carousel. Use left and right arrow keys or swipe to browse."
                  onScroll={handleTrackScroll}
                  data-testid="gestures-carousel-track"
                  className="flex-1 min-w-0 flex items-stretch gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar"
                >
                  {items.map((product, idx) => (
                    <div
                      key={product.id}
                      ref={(el) => {
                        cardRefs.current[idx] = el;
                      }}
                      aria-roledescription="slide"
                      aria-label={`${idx + 1} of ${items.length}: ${product.name}`}
                      className="gestures-card snap-start shrink-0"
                    >
                      <FragranceCard
                        fragrance={product}
                        index={idx}
                        isRecommended={Boolean(product.featured)}
                        loading="lazy"
                        sizes="280px"
                        onQuickView={handleOpenQuickView}
                        onViewProduct={onViewProduct}
                      />
                    </div>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => scrollToPage(clampedActivePage + 1)}
                  disabled={clampedActivePage >= pageCount - 1}
                  aria-label="Next products"
                  data-testid="carousel-next"
                  className="w-[44px] h-[44px] shrink-0 inline-flex items-center justify-center border border-[var(--obsidian)] bg-transparent text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--white)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                >
                  <CaretRight className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>

              <div
                data-testid="carousel-controls-bar"
                className="mt-6 flex items-center justify-center"
              >
                <div
                  role="tablist"
                  aria-label="Carousel pages"
                  data-testid="carousel-dots"
                  className="flex items-center justify-center gap-1"
                >
                  {Array.from({ length: pageCount }).map((_, idx) => {
                    const isActive = clampedActivePage === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Go to slide group ${idx + 1} of ${pageCount}`}
                        data-testid={`carousel-dot-${idx}`}
                        data-active={isActive ? 'true' : 'false'}
                        onClick={() => scrollToPage(idx)}
                        className="w-7 min-w-[28px] min-h-[44px] p-0 inline-flex items-center justify-center cursor-pointer bg-transparent border-0"
                      >
                        <span
                          aria-hidden="true"
                          className={`block w-2.5 h-2.5 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                            isActive ? 'bg-[var(--gold)]' : 'bg-[var(--line)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>
          ) : (
            /* Mobile / Tablet: Controls ABOVE Cards So Bottom Order Bar Never Covers Them */
            <div className="flex flex-col">
              <div
                data-testid="carousel-controls-bar"
                className="mb-5 flex items-center justify-between gap-2"
              >
                <div
                  role="tablist"
                  aria-label="Carousel pages"
                  data-testid="carousel-dots"
                  className="flex flex-wrap items-center gap-0.5 min-w-0"
                >
                  {Array.from({ length: pageCount }).map((_, idx) => {
                    const isActive = clampedActivePage === idx;
                    return (
                      <button
                        key={idx}
                        type="button"
                        role="tab"
                        aria-selected={isActive}
                        aria-label={`Go to slide group ${idx + 1} of ${pageCount}`}
                        data-testid={`carousel-dot-${idx}`}
                        data-active={isActive ? 'true' : 'false'}
                        onClick={() => scrollToPage(idx)}
                        className="w-5 min-w-[20px] min-h-[44px] p-0 inline-flex items-center justify-center cursor-pointer bg-transparent border-0"
                      >
                        <span
                          aria-hidden="true"
                          className={`block w-2.5 h-2.5 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                            isActive ? 'bg-[var(--gold)]' : 'bg-[var(--line)]'
                          }`}
                        />
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => scrollToPage(clampedActivePage - 1)}
                    disabled={clampedActivePage <= 0}
                    aria-label="Previous products"
                    data-testid="carousel-prev"
                    className="w-[44px] h-[44px] inline-flex items-center justify-center border border-[var(--obsidian)] bg-transparent text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--white)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <CaretLeft className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => scrollToPage(clampedActivePage + 1)}
                    disabled={clampedActivePage >= pageCount - 1}
                    aria-label="Next products"
                    data-testid="carousel-next"
                    className="w-[44px] h-[44px] inline-flex items-center justify-center border border-[var(--obsidian)] bg-transparent text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--white)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer transition-colors"
                  >
                    <CaretRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </div>

              <div
                ref={trackRef}
                tabIndex={0}
                role="region"
                aria-label="Featured fragrance carousel. Use left and right arrow keys or swipe to browse."
                onScroll={handleTrackScroll}
                data-testid="gestures-carousel-track"
                className="flex items-stretch gap-6 lg:gap-8 overflow-x-auto snap-x snap-mandatory no-scrollbar"
              >
                {items.map((product, idx) => (
                  <div
                    key={product.id}
                    ref={(el) => {
                      cardRefs.current[idx] = el;
                    }}
                    aria-roledescription="slide"
                    aria-label={`${idx + 1} of ${items.length}: ${product.name}`}
                    className="gestures-card snap-start shrink-0"
                  >
                    <FragranceCard
                      fragrance={product}
                      index={idx}
                      isRecommended={Boolean(product.featured)}
                      loading="lazy"
                      sizes="(max-width: 639px) 78vw, 68vw"
                      onQuickView={handleOpenQuickView}
                      onViewProduct={onViewProduct}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {onOpenCollection && (
            <div className="mt-8 text-center">
              <a
                href="#collection"
                onClick={(e) => {
                  e.preventDefault();
                  onOpenCollection();
                }}
                data-testid="gestures-view-all-collection"
                className="editorial-text-link"
              >
                View All {PRODUCTS.length} Fragrances
              </a>
            </div>
          )}
        </div>

        {hasLoadedQuickView && (
          <ErrorBoundary
            variant="overlay"
            title="Quick View"
            onReset={() => setQuickViewState(null)}
          >
            <Suspense fallback={null}>
              <ProductQuickViewModal
                product={quickViewState?.product ?? null}
                products={items}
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
    );
  }
);
