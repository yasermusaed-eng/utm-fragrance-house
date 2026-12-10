import React, { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { IconContext } from '@phosphor-icons/react';
import { CartProvider, useCartActions, useCartHosts } from './context/CartContext';
import { StockProvider } from './context/StockContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { OptionsSection } from './components/OptionsSection';
import { HowItWorksSection } from './components/HowItWorksSection';
import { TrustStripSection } from './components/TrustStripSection';
import { Footer } from './components/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { CartToast } from './components/CartToast';
import { SubpageShell } from './components/SubpageShell';
import { ErrorBoundary } from './components/ErrorBoundary';
import { getHashForPage, parsePageFromHash, type PageId } from './config/navigation';
import type { BottleSize } from './data/fragrances';
import { lazyWithRetry, scheduleOverlayPreload } from './utils/lazyWithRetry';
import {
  type DashboardSheetsPayload,
  getFounderSessionToken,
  isSheetsConfigured,
} from './utils/sheetsApi';

const FragranceList = lazyWithRetry(
  () => import('./components/FragranceList').then((m) => ({ default: m.FragranceList })),
  'FragranceList'
);
const PricingSection = lazyWithRetry(
  () => import('./components/PricingSection').then((m) => ({ default: m.PricingSection })),
  'PricingSection'
);
const CustomBlendSection = lazyWithRetry(
  () => import('./components/CustomBlendSection').then((m) => ({ default: m.CustomBlendSection })),
  'CustomBlendSection'
);
const ValueCards = lazyWithRetry(
  () => import('./components/ValueCards').then((m) => ({ default: m.ValueCards })),
  'ValueCards'
);
const CompoundingCraft = lazyWithRetry(
  () => import('./components/CompoundingCraft').then((m) => ({ default: m.CompoundingCraft })),
  'CompoundingCraft'
);
const PickupStations = lazyWithRetry(
  () => import('./components/PickupStations').then((m) => ({ default: m.PickupStations })),
  'PickupStations'
);
const FAQ = lazyWithRetry(
  () => import('./components/FAQ').then((m) => ({ default: m.FAQ })),
  'FAQ'
);
const ContactPage = lazyWithRetry(
  () => import('./components/ContactPage').then((m) => ({ default: m.ContactPage })),
  'ContactPage'
);

const CartDrawer = lazyWithRetry(
  () => import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer })),
  'CartDrawer'
);
const CheckoutModal = lazyWithRetry(
  () => import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal })),
  'CheckoutModal'
);
const FounderPinModal = lazyWithRetry(
  () => import('./components/FounderPinModal').then((m) => ({ default: m.FounderPinModal })),
  'FounderPinModal'
);
const FounderDashboardModal = lazyWithRetry(
  () => import('./components/FounderDashboardModal').then((m) => ({ default: m.FounderDashboardModal })),
  'FounderDashboardModal'
);

const LazyCartDrawerHost: React.FC<{ onBrowseCollection: () => void }> = ({ onBrowseCollection }) => {
  const { hasOpenedDrawer } = useCartHosts();
  const { setDrawerOpen } = useCartActions();
  if (!hasOpenedDrawer) return null;
  return (
    <ErrorBoundary variant="overlay" title="Scent Bag" onReset={() => setDrawerOpen(false)}>
      <Suspense fallback={null}>
        <CartDrawer onBrowseCollection={onBrowseCollection} />
      </Suspense>
    </ErrorBoundary>
  );
};

const LazyCheckoutHost: React.FC<{ onNavigatePage: (page: PageId) => void }> = ({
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
  const { openCheckoutAt } = useCartActions();
  const { isDrawerOpen, isCheckoutOpen } = useCartHosts();

  const [activePage, setActivePage] = useState<PageId>(() =>
    typeof window !== 'undefined' ? parsePageFromHash(window.location.hash) : 'home'
  );
  const [isNavScrolled, setIsNavScrolled] = useState(false);
  const [hasPassedFirstScreen, setHasPassedFirstScreen] = useState(false);

  const progressBarRef = useRef<HTMLDivElement>(null);
  const navSentinelRef = useRef<HTMLDivElement>(null);
  const firstScreenSentinelRef = useRef<HTMLDivElement>(null);

  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [initialDashboardData, setInitialDashboardData] =
    useState<DashboardSheetsPayload | null>(null);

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

  // Easter egg 5-click tracker on NUZA Logo Crest
  const crestClickCountRef = useRef(0);
  const crestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const cancelPreload = scheduleOverlayPreload();
    return () => {
      cancelPreload();
      if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
    };
  }, []);

  const handleCrestClick = useCallback(() => {
    crestClickCountRef.current += 1;

    if (crestClickCountRef.current >= 5) {
      crestClickCountRef.current = 0;
      if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
      if (isSheetsConfigured() && getFounderSessionToken()) {
        setInitialDashboardData(null);
        setIsDashboardOpen(true);
      } else {
        setIsPinModalOpen(true);
      }
      return;
    }

    if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
    crestTimerRef.current = setTimeout(() => {
      crestClickCountRef.current = 0;
    }, 2500);
  }, []);

  const handleNavigatePage = useCallback((page: PageId) => {
    setActivePage(page);
    if (typeof window !== 'undefined') {
      const nextHash = getHashForPage(page);
      if (window.location.hash !== nextHash) {
        window.history.pushState(null, '', page === 'home' ? '#home' : nextHash);
      }
      window.scrollTo({ top: 0, behavior: 'auto' });
    }
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setActivePage(parsePageFromHash(window.location.hash));
      window.scrollTo({ top: 0, behavior: 'auto' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  useEffect(() => {
    const navEl = navSentinelRef.current;
    const screenEl = firstScreenSentinelRef.current;
    if (typeof IntersectionObserver !== 'undefined' && navEl && screenEl) {
      const io = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.target === navEl) {
              setIsNavScrolled(!entry.isIntersecting);
            } else if (entry.target === screenEl) {
              setHasPassedFirstScreen(!entry.isIntersecting);
            }
          }
        },
        { threshold: 0 }
      );
      io.observe(navEl);
      io.observe(screenEl);
      return () => io.disconnect();
    }
    return undefined;
  }, [activePage]);

  const handleOpenOrder = useCallback(
    (size?: BottleSize) => {
      openCheckoutAt(1, size);
    },
    [openCheckoutAt]
  );

  const showMobileStickyOrder =
    (hasPassedFirstScreen || activePage !== 'home') &&
    !isCheckoutOpen &&
    !isDrawerOpen &&
    !isPinModalOpen &&
    !isDashboardOpen;

  return (
    <div className="min-h-screen bg-[#0e0205] text-[#f5ede4] font-sans relative selection:bg-[#d4af37]/30 selection:text-[#f6e3b4]">
      {/* IntersectionObserver sentinels for header border & post-first-screen Order CTA */}
      <div
        ref={navSentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-px h-[20px]"
      />
      <div
        ref={firstScreenSentinelRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-0 left-0 w-px h-[100svh]"
      />

      <Navbar
        activePage={activePage}
        onNavigatePage={handleNavigatePage}
        onOpenOrder={() => handleOpenOrder()}
        onCrestClick={handleCrestClick}
        isNavScrolled={isNavScrolled}
        progressBarRef={progressBarRef}
      />

      <main className="relative z-10">
        {activePage === 'home' ? (
          <>
            <Hero onOpenOrder={() => handleOpenOrder()} />
            <OptionsSection
              onOpenOrder={handleOpenOrder}
              onOpenCustomBlend={() => handleNavigatePage('custom-blend')}
              onOpenCollection={() => handleNavigatePage('collection')}
            />
            <HowItWorksSection />
            <TrustStripSection onOpenDelivery={() => handleNavigatePage('delivery')} />
          </>
        ) : (
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            {activePage === 'collection' && (
              <SubpageShell
                title="Collection"
                eyebrow="Scents & Bottle Pricing"
                onBack={() => handleNavigatePage('home')}
              >
                <FragranceList />
                <PricingSection onOpenOrder={handleOpenOrder} />
              </SubpageShell>
            )}
            {activePage === 'custom-blend' && (
              <SubpageShell
                title="Custom Blend"
                eyebrow="Tailored RM Budget"
                onBack={() => handleNavigatePage('home')}
              >
                <CustomBlendSection />
              </SubpageShell>
            )}
            {activePage === 'about' && (
              <SubpageShell
                title="About"
                eyebrow="NUZA Craft & Specs"
                onBack={() => handleNavigatePage('home')}
              >
                <ValueCards />
                <CompoundingCraft />
              </SubpageShell>
            )}
            {activePage === 'delivery' && (
              <SubpageShell
                title="Delivery & Policies"
                eyebrow="Campus Pickup & Allocation"
                onBack={() => handleNavigatePage('home')}
              >
                <PickupStations />
              </SubpageShell>
            )}
            {activePage === 'faq' && (
              <SubpageShell
                title="FAQ"
                eyebrow="Questions & Answers"
                onBack={() => handleNavigatePage('home')}
              >
                <FAQ />
              </SubpageShell>
            )}
            {activePage === 'contact' && (
              <SubpageShell
                title="Contact on WhatsApp"
                eyebrow="Direct Founder Channels"
                onBack={() => handleNavigatePage('home')}
              >
                <ContactPage onOpenOrder={() => handleOpenOrder()} />
              </SubpageShell>
            )}
          </Suspense>
        )}
      </main>

      <Footer onNavigatePage={handleNavigatePage} />

      <MobileBottomBar visible={showMobileStickyOrder} onOpenOrder={() => handleOpenOrder()} />

      <LazyCartDrawerHost onBrowseCollection={() => handleNavigatePage('collection')} />
      <CartToast />
      <LazyCheckoutHost onNavigatePage={handleNavigatePage} />

      {isPinModalOpen && (
        <ErrorBoundary variant="overlay" title="Founder Vault" onReset={() => setIsPinModalOpen(false)}>
          <Suspense fallback={null}>
            <FounderPinModal
              isOpen={isPinModalOpen}
              onClose={() => setIsPinModalOpen(false)}
              onSuccess={(sheetPayload) => {
                setInitialDashboardData(sheetPayload);
                setIsDashboardOpen(true);
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {isDashboardOpen && (
        <ErrorBoundary
          variant="overlay"
          title="Founder Dashboard"
          onReset={() => {
            setIsDashboardOpen(false);
            setInitialDashboardData(null);
          }}
        >
          <Suspense fallback={null}>
            <FounderDashboardModal
              isOpen={isDashboardOpen}
              initialSheetData={initialDashboardData}
              onRequireAuth={() => {
                setIsDashboardOpen(false);
                setInitialDashboardData(null);
                setIsPinModalOpen(true);
              }}
              onClose={() => {
                setIsDashboardOpen(false);
                setInitialDashboardData(null);
              }}
            />
          </Suspense>
        </ErrorBoundary>
      )}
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
