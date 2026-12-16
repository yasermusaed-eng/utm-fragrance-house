import React, { Suspense, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { IconContext } from '@phosphor-icons/react';
import { Compass } from '@phosphor-icons/react';
import { CartProvider, useCartActions, useCartHosts } from './context/CartContext';
import { StockProvider } from './context/StockContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { GesturesCarouselSection } from './components/GesturesCarouselSection';
import { ServiceGridSection } from './components/ServiceGridSection';
import { EditorialBreakBand } from './components/editorial/EditorialBreakBand';
import { Footer } from './components/Footer';
import { FloatingWidgets } from './components/FloatingWidgets';
import { MobileBottomBar } from './components/MobileBottomBar';
import { CartToast } from './components/CartToast';
import { SubpageShell } from './components/SubpageShell';
import { PageHeader } from './components/editorial/PageHeader';
import { EmptyState } from './components/editorial/EmptyState';
import { ErrorBoundary } from './components/ErrorBoundary';
import {
  getHashForPage,
  parsePageFromLocation,
  parseProductSlugFromHash,
  type PageId,
} from './config/navigation';
import type { BottleSize, Product } from './data/fragrances';
import { lazyWithRetry, scheduleOverlayPreload } from './utils/lazyWithRetry';
import { isSheetsConfigured } from './utils/sheetsApi';

const FragranceList = lazyWithRetry(
  () => import('./components/FragranceList').then((m) => ({ default: m.FragranceList })),
  'FragranceList'
);
const ProductDetailPage = lazyWithRetry(
  () => import('./components/ProductDetailPage').then((m) => ({ default: m.ProductDetailPage })),
  'ProductDetailPage'
);
const PricingSection = lazyWithRetry(
  () => import('./components/PricingSection').then((m) => ({ default: m.PricingSection })),
  'PricingSection'
);
const CustomBlendSection = lazyWithRetry(
  () => import('./components/CustomBlendSection').then((m) => ({ default: m.CustomBlendSection })),
  'CustomBlendSection'
);
const AboutPageSection = lazyWithRetry(
  () => import('./components/InfoPickupPage').then((m) => ({ default: m.AboutPageSection })),
  'AboutPageSection'
);
const DeliveryPageSection = lazyWithRetry(
  () => import('./components/InfoPickupPage').then((m) => ({ default: m.DeliveryPageSection })),
  'DeliveryPageSection'
);
const ContactPageSection = lazyWithRetry(
  () => import('./components/InfoPickupPage').then((m) => ({ default: m.ContactPageSection })),
  'ContactPageSection'
);
const BasketCheckoutPage = lazyWithRetry(
  () => import('./components/BasketCheckoutPage').then((m) => ({ default: m.BasketCheckoutPage })),
  'BasketCheckoutPage'
);
const StyleguidePage = lazyWithRetry(
  () => import('./components/StyleguidePage').then((m) => ({ default: m.StyleguidePage })),
  'StyleguidePage'
);

const CartDrawer = lazyWithRetry(
  () => import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })),
  'CartDrawer'
);
const CheckoutModal = lazyWithRetry(
  () => import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal })),
  'CheckoutModal'
);

const LazyCartDrawerHost: React.FC<{
  onBrowseCollection: () => void;
  onProceedToCheckout: () => void;
}> = ({ onBrowseCollection, onProceedToCheckout }) => {
  const { hasOpenedDrawer } = useCartHosts();
  const { setDrawerOpen } = useCartActions();
  if (!hasOpenedDrawer) return null;
  return (
    <ErrorBoundary variant="overlay" title="Scent Bag" onReset={() => setDrawerOpen(false)}>
      <Suspense fallback={null}>
        <CartDrawer
          onBrowseCollection={onBrowseCollection}
          onCheckout={onProceedToCheckout}
        />
      </Suspense>
    </ErrorBoundary>
  );
};

const LazyCheckoutHost: React.FC<{ onNavigatePage: (page: PageId, param?: string) => void }> = ({
  onNavigatePage,
}) => {
  const { hasOpenedCheckout } = useCartHosts();
  const { setCheckoutOpen } = useCartActions();
  if (!hasOpenedCheckout) return null;
  return (
    <ErrorBoundary variant="overlay" title="Checkout" onReset={() => setCheckoutOpen(false)}>
      <Suspense fallback={null}>
        <CheckoutModal onNavigatePage={onNavigatePage} />
      </Suspense>
    </ErrorBoundary>
  );
};

const StorefrontShell: React.FC = () => {
  const { setCheckoutPreferredSize, closeDrawer, closeCheckout } = useCartActions();
  const { isDrawerOpen, isCheckoutOpen } = useCartHosts();

  const [activePage, setActivePage] = useState<PageId>(() =>
    typeof window !== 'undefined'
      ? parsePageFromLocation(window.location.pathname, window.location.hash)
      : 'home'
  );
  const [activeProductSlug, setActiveProductSlug] = useState<string | null>(() =>
    typeof window !== 'undefined' ? parseProductSlugFromHash(window.location.hash) : null
  );
  const [navTick, setNavTick] = useState(0);
  const [hasPassedFirstScreen, setHasPassedFirstScreen] = useState(false);

  const firstScreenSentinelRef = useRef<HTMLDivElement>(null);
  const pendingScrollRef = useRef<{ mode: 'none' | 'top' | 'restore'; y: number }>({
    mode: 'none',
    y: 0,
  });

  const [collectionSearch, setCollectionSearch] = useState('');
  const [cookieDialogOpen, setCookieDialogOpen] = useState(false);

  useEffect(() => {
    const attemptPendingRetry = async () => {
      if (!isSheetsConfigured()) return;
      try {
        const raw = localStorage.getItem('nuza_pending_sheet_queue');
        if (!raw || raw === '[]') return;
      } catch {
        return;
      }
      const mod = await import('./utils/orderTracker');
      void mod.flushPendingOrderRetries();
    };

    void attemptPendingRetry();
    const handleOnline = () => {
      void attemptPendingRetry();
    };
    window.addEventListener('online', handleOnline);
    return () => window.removeEventListener('online', handleOnline);
  }, []);

  useEffect(() => {
    const cancelPreload = scheduleOverlayPreload();
    return () => {
      cancelPreload();
    };
  }, []);

  const commitNavigation = useCallback(
    (
      nextPage: PageId,
      nextUrl: string,
      productSlug: string | null
    ) => {
      closeDrawer();
      closeCheckout();
      if (typeof window !== 'undefined') {
        const currentState =
          window.history.state && typeof window.history.state === 'object'
            ? (window.history.state as Record<string, unknown>)
            : {};
        try {
          window.history.replaceState({ ...currentState, scrollY: window.scrollY }, '');
        } catch {
          // ignore history restrictions
        }
        if (window.location.pathname + window.location.hash !== nextUrl) {
          window.history.pushState({ scrollY: 0, page: nextPage, slug: productSlug }, '', nextUrl);
        }
      }
      pendingScrollRef.current = { mode: 'top', y: 0 };
      setActiveProductSlug(productSlug);
      setActivePage(nextPage);
      setNavTick((t) => t + 1);
    },
    [closeDrawer, closeCheckout]
  );

  const handleNavigatePage = useCallback(
    (page: PageId, param?: string) => {
      if (page === 'collection') {
        setCollectionSearch(param ?? '');
      } else if (typeof param === 'string') {
        setCollectionSearch(param);
      }
      const nextHash = getHashForPage(page);
      const nextUrl = page === 'styleguide' ? '/styleguide' : `/${page === 'home' ? '#home' : nextHash}`;
      commitNavigation(page, nextUrl, null);
    },
    [commitNavigation]
  );

  const handleViewProduct = useCallback(
    (product: Product) => {
      const nextUrl = `/#product/${product.slug}`;
      commitNavigation('product', nextUrl, product.slug);
    },
    [commitNavigation]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if ('scrollRestoration' in window.history) {
      window.history.scrollRestoration = 'manual';
    }

    const syncFromHistory = (event: Event) => {
      const rawState =
        event instanceof PopStateEvent && event.state && typeof event.state === 'object'
          ? event.state
          : window.history.state;
      const histState =
        rawState && typeof rawState === 'object'
          ? (rawState as { scrollY?: unknown })
          : null;
      const savedY = typeof histState?.scrollY === 'number' ? histState.scrollY : null;
      pendingScrollRef.current =
        savedY !== null ? { mode: 'restore', y: savedY } : { mode: 'top', y: 0 };
      closeDrawer();
      closeCheckout();
      setActivePage(parsePageFromLocation(window.location.pathname, window.location.hash));
      setActiveProductSlug(parseProductSlugFromHash(window.location.hash));
      setNavTick((t) => t + 1);
    };

    window.addEventListener('hashchange', syncFromHistory);
    window.addEventListener('popstate', syncFromHistory);
    return () => {
      window.removeEventListener('hashchange', syncFromHistory);
      window.removeEventListener('popstate', syncFromHistory);
    };
  }, [closeDrawer, closeCheckout]);

  useLayoutEffect(() => {
    if (typeof window === 'undefined') return;
    const pending = pendingScrollRef.current;
    if (pending.mode === 'none') return;
    pendingScrollRef.current = { mode: 'none', y: 0 };

    const applyScroll = () => {
      window.scrollTo({ top: pending.y, left: 0, behavior: 'instant' });
    };

    applyScroll();
    const rafId = window.requestAnimationFrame(applyScroll);
    const timerId =
      pending.mode === 'restore' && pending.y > 0 ? window.setTimeout(applyScroll, 120) : null;

    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [activePage, activeProductSlug, navTick]);

  useEffect(() => {
    const screenEl = firstScreenSentinelRef.current;
    if (typeof IntersectionObserver !== 'undefined' && screenEl) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === screenEl) {
              setHasPassedFirstScreen(!entry.isIntersecting);
            }
          }
        },
        { threshold: 0 }
      );
      io.observe(screenEl);
      return () => io.disconnect();
    }
    return undefined;
  }, [activePage]);

  const handleOpenOrder = useCallback(
    (size?: BottleSize) => {
      if (size) {
        setCheckoutPreferredSize(size);
      }
      handleNavigatePage('checkout');
    },
    [handleNavigatePage, setCheckoutPreferredSize]
  );

  const showMobileStickyOrder =
    activePage !== 'checkout' &&
    (hasPassedFirstScreen || activePage !== 'home') &&
    !isCheckoutOpen &&
    !isDrawerOpen;

  return (
    <div className="min-h-screen bg-[var(--white)] text-[var(--obsidian)] font-sans relative selection:bg-[var(--gold)]/30 selection:text-[var(--obsidian)]">
      {/* IntersectionObserver sentinel for post-first-screen Order CTA */}
      <div
        ref={firstScreenSentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-px h-[100svh]"
      />

      <Navbar
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenOrder={() => handleOpenOrder()}
      />

      <main className="relative z-10">
        <div
          key={activePage === 'product' ? `product:${activeProductSlug ?? 'none'}` : activePage}
          className="editorial-page-enter"
        >
          {activePage === 'home' ? (
            <>
              <Hero
                onOpenOrder={() => handleOpenOrder()}
                onOpenCollection={() => handleNavigatePage('collection')}
              />
              <GesturesCarouselSection
                onViewProduct={handleViewProduct}
                onOpenCollection={() => handleNavigatePage('collection')}
              />
              <ServiceGridSection />
              <EditorialBreakBand
                onOpenCustomBlend={() => handleNavigatePage('custom-blend')}
                background="cream"
                testId="home-custom-blend-band"
              />
            </>
          ) : (
              <Suspense fallback={<div className="min-h-[100vh] bg-[var(--white)]" />}>
                {activePage === 'collection' && (
                  <div className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[70vh]">
                    <FragranceList
                      initialSearchQuery={collectionSearch}
                      onBack={() => handleNavigatePage('home')}
                      onOpenCustomBlend={() => handleNavigatePage('custom-blend')}
                      onViewProduct={handleViewProduct}
                    />
                    <PricingSection onOpenOrder={handleOpenOrder} />
                  </div>
                )}
                {activePage === 'product' && (
                  <ProductDetailPage
                    key={activeProductSlug ?? 'missing'}
                    productSlug={activeProductSlug}
                    onBackToCollection={() => handleNavigatePage('collection')}
                    onSelectProduct={handleViewProduct}
                  />
                )}
                {activePage === 'custom-blend' && (
                  <SubpageShell
                    title="Custom Blend"
                    eyebrow="Tailored RM Budget"
                    intro="Name your budget from RM 10 and pick any Drop 01 scent."
                    onBack={() => handleNavigatePage('home')}
                  >
                    <CustomBlendSection onCheckout={() => handleNavigatePage('checkout')} />
                  </SubpageShell>
                )}
                {activePage === 'about' && (
                  <SubpageShell
                    title="About"
                    eyebrow="NUZA Craft"
                    intro="Small-batch European & Arabian oils compounded at UTM in 30% Signature and 50% Intense tiers."
                    onBack={() => handleNavigatePage('home')}
                  >
                    <AboutPageSection />
                  </SubpageShell>
                )}
                {activePage === 'delivery' && (
                  <SubpageShell
                    title="Delivery"
                    eyebrow="Campus & Local Fulfillment"
                    intro="RM 0 pickup hubs, free Melawis & Desa Skudai delivery, RM 3 UTM Hostels delivery, and DuitNow QR."
                    onBack={() => handleNavigatePage('home')}
                  >
                    <DeliveryPageSection />
                  </SubpageShell>
                )}
                {activePage === 'contact' && (
                  <SubpageShell
                    title="Contact"
                    eyebrow="Direct Channels"
                    intro="Message our UTM compounding team on WhatsApp or share your feedback."
                    onBack={() => handleNavigatePage('home')}
                  >
                    <ContactPageSection />
                  </SubpageShell>
                )}
                {activePage === 'checkout' && (
                  <BasketCheckoutPage onNavigatePage={handleNavigatePage} />
                )}
                {activePage === 'styleguide' && (
                  <StyleguidePage onBackToStore={() => handleNavigatePage('home')} />
                )}
                {activePage === 'not-found' && (
                  <div className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[70vh]">
                    <PageHeader
                      eyebrow="404 · Page Not Found"
                      title="Page Not Found"
                      intro="The page or fragrance route you requested is no longer active or may have moved."
                      onBack={() => handleNavigatePage('home')}
                    />
                    <section className="editorial-section bg-[var(--white)]">
                      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
                        <EmptyState
                          testId="not-found-empty-state"
                          icon={<Compass className="w-6 h-6" aria-hidden="true" />}
                          eyebrow="NUZA Archive"
                          title="Return to the active collection"
                          description="Browse our 11 Drop 01 scents or create a custom RM-budget order."
                          primaryAction={{
                            label: 'Explore Collection',
                            onClick: () => handleNavigatePage('collection'),
                          }}
                          secondaryAction={{
                            label: 'Return Home',
                            onClick: () => handleNavigatePage('home'),
                          }}
                        />
                      </div>
                    </section>
                  </div>
                )}
              </Suspense>
            )}
        </div>
      </main>

      <Footer
        onOpenCookiePreferences={() => setCookieDialogOpen(true)}
      />

      <FloatingWidgets
        cookieDialogOpen={cookieDialogOpen}
        onCookieDialogOpenChange={setCookieDialogOpen}
      />

      {activePage !== 'checkout' && (
        <MobileBottomBar
          visible={showMobileStickyOrder}
          suppress={isCheckoutOpen || isDrawerOpen}
          onOpenOrder={() => handleOpenOrder()}
        />
      )}

      <LazyCartDrawerHost
        onBrowseCollection={() => handleNavigatePage('collection')}
        onProceedToCheckout={() => handleNavigatePage('checkout')}
      />
      <CartToast />
      <LazyCheckoutHost onNavigatePage={handleNavigatePage} />
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <IconContext.Provider value={{ weight: 'regular' }}>
      <StockProvider>
        <CartProvider>
          <StorefrontShell />
        </CartProvider>
      </StockProvider>
    </IconContext.Provider>
  );
};

export default App;
