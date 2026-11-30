import React, { Suspense, lazy, useRef, useState } from 'react';
import { MotionConfig } from 'framer-motion';
import { CartProvider, useCart } from './context/CartContext';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { ValueCards } from './components/ValueCards';
import { FragranceList } from './components/FragranceList';
import { CustomBlendSection } from './components/CustomBlendSection';
import { PricingSection } from './components/PricingSection';
import { CompoundingCraft } from './components/CompoundingCraft';
import { PickupStations } from './components/PickupStations';
import { TestimonialsSection } from './components/TestimonialsSection';
import { FAQ } from './components/FAQ';
import { FinalCTA } from './components/FinalCTA';
import { Footer } from './components/Footer';
import { MobileBottomBar } from './components/MobileBottomBar';
import { CartDrawer } from './components/CartDrawer';
import { CartToast } from './components/CartToast';
import type { BottleSize } from './data/fragrances';

const CheckoutModal = lazy(() =>
  import('./components/CheckoutModal').then((m) => ({ default: m.CheckoutModal }))
);
const WhatsAppOrderModal = lazy(() =>
  import('./components/WhatsAppOrderModal').then((m) => ({ default: m.WhatsAppOrderModal }))
);
const FounderPinModal = lazy(() =>
  import('./components/FounderPinModal').then((m) => ({ default: m.FounderPinModal }))
);
const FounderDashboardModal = lazy(() =>
  import('./components/FounderDashboardModal').then((m) => ({ default: m.FounderDashboardModal }))
);

const LazyCheckoutHost: React.FC = () => {
  const { isCheckoutOpen } = useCart();
  if (!isCheckoutOpen) return null;
  return (
    <Suspense fallback={null}>
      <CheckoutModal />
    </Suspense>
  );
};

export const App: React.FC = () => {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [selectedSize, setSelectedSize] = useState<BottleSize | undefined>(undefined);

  // Easter egg 5-click tracker on UTM Logo Crest
  const crestClickCountRef = useRef(0);
  const crestTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const handleCrestClick = () => {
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
  };

  const handleOpenOrder = (size?: BottleSize) => {
    setSelectedSize(size);
    setIsOrderModalOpen(true);
  };

  const handleCloseOrder = () => {
    setIsOrderModalOpen(false);
    setSelectedSize(undefined);
  };

  return (
    <MotionConfig reducedMotion="user">
      <CartProvider>
        <div className="min-h-screen bg-[#0e0205] text-[#f5ede4] font-sans relative selection:bg-[#d4af37]/30 selection:text-[#f6e3b4]">
          {/* Ambient soft radial gradients for depth */}
          <div className="ambient-bg-glow" aria-hidden="true" />

          {/* Sticky Blurred Header */}
          <div className="relative z-30">
            <Navbar
              onOpenOrder={() => handleOpenOrder()}
              onCrestClick={handleCrestClick}
            />
          </div>

          {/* Exact Page Section Order */}
          <main className="relative z-10">
            <Hero onOpenOrder={() => handleOpenOrder()} />
            <ValueCards />
            <FragranceList />
            <CustomBlendSection />
            <PricingSection onOpenOrder={handleOpenOrder} />
            <CompoundingCraft />
            <PickupStations />
            <TestimonialsSection />
            <FAQ />
            <FinalCTA onOpenOrder={() => handleOpenOrder()} />
          </main>

          {/* Footer */}
          <div className="relative z-10">
            <Footer />
          </div>

          {/* Sticky Mobile Bottom CTA Bar */}
          <MobileBottomBar onOpenOrder={() => handleOpenOrder()} />

          {/* Slide-In Shopping Cart Drawer, Toast & Lazy Checkout Dialog */}
          <CartDrawer />
          <CartToast />
          <LazyCheckoutHost />

          {/* Lazy-Loaded Accessible Modal Dialogs (Radix UI) */}
          {isOrderModalOpen && (
            <Suspense fallback={null}>
              <WhatsAppOrderModal
                isOpen={isOrderModalOpen}
                onClose={handleCloseOrder}
                preselectedSize={selectedSize}
              />
            </Suspense>
          )}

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
      </CartProvider>
    </MotionConfig>
  );
};

export default App;
