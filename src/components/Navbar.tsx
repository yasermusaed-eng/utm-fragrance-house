import React, { useState, useEffect } from 'react';
import { Sparkles, Menu, X } from 'lucide-react';

interface NavbarProps {
  onOpenOrder: () => void;
  onCrestClick: () => void;
}

export const Navbar: React.FC<NavbarProps> = ({ onOpenOrder, onCrestClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'bg-[#16040a]/88 backdrop-blur-lg border-b border-[#D4AF37]/25 py-3 shadow-2xl shadow-black/80'
          : 'bg-transparent py-5'
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between">
        
        {/* Brand Crest & Logo with 5-click Founder Trigger */}
        <div className="flex items-center gap-3">
          <div
            onClick={onCrestClick}
            className="relative w-10 h-10 rounded-full p-[2px] bg-gradient-to-tr from-[#D4AF37] via-[#F6E3B4] to-[#A4771F] shadow-lg shadow-[#D4AF37]/20 hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none"
            title="UTM Fragrance House"
          >
            <img
              src="/logo.jpg"
              alt="UTM Fragrance House Crest"
              className="w-full h-full object-cover rounded-full bg-[#120306] pointer-events-none"
            />
          </div>

          <a href="#" className="group">
            <span className="font-cinzel tracking-[0.2em] text-sm sm:text-base font-bold text-[#F6E3B4] block leading-none group-hover:text-white transition-colors">
              UTM FRAGRANCE
            </span>
            <span className="text-[10px] tracking-[0.25em] text-[#D4AF37] font-semibold uppercase block mt-1">
              HOUSE • JOHOR BAHRU
            </span>
          </a>
        </div>

        {/* Desktop Nav Items */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium tracking-wide">
          <a
            href="#scents"
            className="text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            The Collection
          </a>
          <a
            href="#pricing"
            className="text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Sizes & Pricing
          </a>
          <a
            href="#craft"
            className="text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            20% EDP Craft
          </a>
          <a
            href="#pickup"
            className="text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            Campus Hubs
          </a>
          <a
            href="#faq"
            className="text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative py-1 hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-0 after:left-0 after:transition-all"
          >
            FAQ
          </a>
        </nav>

        {/* CTA Button */}
        <div className="hidden sm:flex items-center gap-3">
          <button
            onClick={onOpenOrder}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase btn-gold-primary cursor-pointer"
          >
            <Sparkles className="w-3.5 h-3.5" />
            <span>Pre-Order Drop 01</span>
          </button>
        </div>

        {/* Mobile menu toggle */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-2 rounded-lg bg-[#20060c] border border-white/10 text-[#F6E3B4] hover:text-white"
          aria-label="Toggle menu"
        >
          {mobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
        </button>
      </div>

      {/* Mobile menu dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden glass-modal border-t border-[#D4AF37]/25 px-4 pt-3 pb-6 space-y-3 mt-3 animate-in fade-in duration-200">
          <a
            href="#scents"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-[#E0D0C2] hover:text-[#F6E3B4]"
          >
            The Collection
          </a>
          <a
            href="#pricing"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-[#E0D0C2] hover:text-[#F6E3B4]"
          >
            Sizes & Pricing
          </a>
          <a
            href="#craft"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-[#E0D0C2] hover:text-[#F6E3B4]"
          >
            20% EDP Craft
          </a>
          <a
            href="#pickup"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-[#E0D0C2] hover:text-[#F6E3B4]"
          >
            Campus Hubs
          </a>
          <a
            href="#faq"
            onClick={() => setMobileMenuOpen(false)}
            className="block py-2 text-sm text-[#E0D0C2] hover:text-[#F6E3B4]"
          >
            FAQ
          </a>

          <div className="pt-3 border-t border-white/10">
            <button
              onClick={() => {
                setMobileMenuOpen(false);
                onOpenOrder();
              }}
              className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2"
            >
              <Sparkles className="w-4 h-4" />
              <span>Pre-Order Drop 01</span>
            </button>
          </div>
        </div>
      )}
    </header>
  );
};
