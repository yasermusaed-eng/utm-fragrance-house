import React, { Suspense, lazy, useCallback, useRef, useState } from 'react';
import { CartProvider, useCartActions, useCartHosts } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ValueCards } from './components/ValueCards';
import { FragranceList } from './components/FragranceList';
import { CustomBlendSection } from './components/CustomBlendSection';
import { PricingSection } from './components/PricingSection';
import { CompoundingCraft } from './components/CompoundingCraft';
import { PickupStations } from './components/PickupStations';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { CartToast } from './components/CartToast';
import { useActiveSection } from './hooks/useActiveSection';
import { useInteractiveSurfaces } from './hooks/useInteractiveSurfaces';
import type { BottleSize } from './data/fragrances';

const CartDrawer = lazy(() =>
  import('./components/CartDrawer').then((m) => ({ default: m.CartDrawer }))
);
const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const FounderPinModal = lazy(() =>
  import('./components/FounderPinModal').then((m) => ({ default: m.FounderPinModal }))
);
const FounderDashboardModal = lazy(() =>
  import('./components/FounderDashboardModal').then((m) => ({ default: m.FounderDashboardModal }))
);

const LazyCartDrawerHost: React.FC = () => {
  const { hasOpenedDrawer } = useCartHosts();
  if (!hasOpenedDrawer) return null;
  return (
    <Suspense fallback={null}>
      <CartDrawer />
    </Suspense>
  );
};

const LazyCheckoutHost: React.FC = () => {
  const { hasOpenedCheckout } = useCartHosts();
  if (!hasOpenedCheckout) return null;
  return (
    <Suspense fallback={null}>
      <CheckoutModal />
    </Suspense>
  );
};

const StorefrontShell: React.FC = () => {
  const { openCheckoutAt } = useCartActions();
  const progressBarRef = useRef<HTMLDivElement>(null);
  const navSentinelRef = useRef<HTMLDivElement>(null);
  const scrollSentinelRef = useRef<HTMLDivElement>(null);
  const heroTopSentinelRef = useRef<HTMLDivElement>(null);
  const { activeId, hasScrolled, isNavScrolled } = useActiveSection(progressBarRef, {
    navSentinelRef,
    scrollSentinelRef,
    heroTopSentinelRef,
  });
  useInteractiveSurfaces();
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);

  // Easter egg 5-click tracker on NUZA Logo Crest
  const crestClickCountRef = useRef(0);
  const crestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCrestClick = useCallback(() => {
    crestClickCountRef.current += 1;

    if (crestClickCountRef.current >= 5) {
      crestClickCountRef.current = 0;
      if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
      setIsPinModalOpen(true);
      return;
    }

    if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
    crestTimerRef.current = setTimeout(() => {
      crestClickCountRef.current = 0;
    }, 2500);
  }, []);

  const handleOpenOrder = useCallback(
    (size?: BottleSize) => {
      openCheckoutAt(1, size);
    },
    [openCheckoutAt]
  );

  return (
    <div className="min-h-screen bg-[#0e0205] text-[#f5ede4] font-sans relative selection:bg-[#d4af37]/30 selection:text-[#f6e3b4]">
      {/* IntersectionObserver sentinels replacing raw window scroll thresholds */}
      <div ref={navSentinelRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-px h-[20px]" />
      <div ref={scrollSentinelRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-px h-[36px]" />
      <div ref={heroTopSentinelRef} aria-hidden="true" className="pointer-events-none absolute top-0 left-0 w-px h-[140px]" />

      {/* Ambient soft radial gradients for depth */}
      <div className="ambient-bg-glow" aria-hidden="true" />

      {/* Sticky Frosted Header + Integrated Chapter Wayfinder */}
      <div className="relative z-30">
        <Navbar
          onOpenOrder={handleOpenOrder}
          onCrestClick={handleCrestClick}
          activeSection={activeId}
          hasScrolled={hasScrolled}
          isNavScrolled={isNavScrolled}
          progressBarRef={progressBarRef}
        />
      </div>

      {/* Exact Page Section Order */}
      <main className="relative z-10">
        <Hero onOpenOrder={handleOpenOrder} hasScrolled={hasScrolled} />
        <ValueCards />
        <FragranceList />
        <CustomBlendSection />
        <PricingSection onOpenOrder={handleOpenOrder} />
        <CompoundingCraft />
        <PickupStations />
        <FAQ />
        <FinalCTA onOpenOrder={handleOpenOrder} />
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>

      {/* Sticky Mobile Bottom CTA Bar */}
      <MobileBottomBar onOpenOrder={handleOpenOrder} />

      {/* Lazy-Loaded Shopping Cart Drawer, Toast & 3-Tab Checkout Dialog */}
      <LazyCartDrawerHost />
      <CartToast />
      <LazyCheckoutHost />

      {/* Lazy-Loaded Founder Modals */}
      {isPinModalOpen && (
        <Suspense fallback={null}>
          <FounderPinModal
            isOpen={isPinModalOpen}
            onClose={() => setIsPinModalOpen(false)}
            onSuccess={() => setIsDashboardOpen(true)}
          />
        </Suspense>
      )}

      {isDashboardOpen && (
        <Suspense fallback={null}>
          <FounderDashboardModal
            isOpen={isDashboardOpen}
            onClose={() => setIsDashboardOpen(false)}
          />
        </Suspense>
      )}
    </div>
  );
};

export const App: React.FC = () => {
  return (
    <CartProvider>
      <StorefrontShell />
    </CartProvider>
  );
};

export default App;
