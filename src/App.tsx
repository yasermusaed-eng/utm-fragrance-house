import React, { useState, useRef } from 'react';
import { Navbar } from './components/Navbar';
import { Hero } from './components/Hero';
import { DropCountdown } from './components/DropCountdown';
import { FragranceList } from './components/FragranceList';
import { PricingSection } from './components/PricingSection';
import { CompoundingCraft } from './components/CompoundingCraft';
import { PickupStations } from './components/PickupStations';
import { FAQ } from './components/FAQ';
import { Footer } from './components/Footer';
import { WhatsAppOrderModal } from './components/WhatsAppOrderModal';
import { FounderDashboardModal } from './components/FounderDashboardModal';
import { FounderPinModal } from './components/FounderPinModal';

export const App: React.FC = () => {
  const [isOrderModalOpen, setIsOrderModalOpen] = useState(false);
  const [isDashboardOpen, setIsDashboardOpen] = useState(false);
  const [isPinModalOpen, setIsPinModalOpen] = useState(false);
  const [selectedFragranceId, setSelectedFragranceId] = useState<string | undefined>(undefined);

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

    // Reset clicks if user pauses for more than 2.5 seconds
    if (crestTimerRef.current) clearTimeout(crestTimerRef.current);
    crestTimerRef.current = setTimeout(() => {
      crestClickCountRef.current = 0;
    }, 2500);
  };

  const handleOpenOrder = (_size?: '30ml' | '50ml' | '100ml') => {
    setIsOrderModalOpen(true);
  };

  const handleSelectFragrance = (fragranceId: string) => {
    setSelectedFragranceId(fragranceId);
    setIsOrderModalOpen(true);
  };

  const handleCloseOrder = () => {
    setIsOrderModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#0e0205] text-[#f5ede4] font-sans relative selection:bg-[#d4af37]/30 selection:text-[#f6e3b4]">
      {/* Change 4: Ambient soft radial gradients for depth */}
      <div className="ambient-bg-glow" aria-hidden="true" />

      {/* Sticky Navigation */}
      <div className="relative z-20">
        <Navbar
          onOpenOrder={() => handleOpenOrder()}
          onCrestClick={handleCrestClick}
        />
      </div>

      {/* Main Content */}
      <main className="relative z-10">
        <Hero onOpenOrder={() => handleOpenOrder()} />
        <DropCountdown />
        <FragranceList onSelectForOrder={handleSelectFragrance} />
        <PricingSection onOpenOrder={handleOpenOrder} />
        <CompoundingCraft />
        <PickupStations />
        <FAQ />
      </main>

      {/* Footer */}
      <div className="relative z-10">
        <Footer />
      </div>

      {/* Interactive WhatsApp Order Creator Modal */}
      <WhatsAppOrderModal
        isOpen={isOrderModalOpen}
        onClose={handleCloseOrder}
        preselectedFragranceId={selectedFragranceId}
      />

      {/* Secret Founder PIN Authentication Modal */}
      <FounderPinModal
        isOpen={isPinModalOpen}
        onClose={() => setIsPinModalOpen(false)}
        onSuccess={() => setIsDashboardOpen(true)}
      />

      {/* Founder Operations & Inventory Resource Tracker */}
      <FounderDashboardModal
        isOpen={isDashboardOpen}
        onClose={() => setIsDashboardOpen(false)}
      />
    </div>
  );
};

export default App;
