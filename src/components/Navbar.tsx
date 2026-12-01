import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Sparkles, Menu, X, ShoppingBag } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { useCart } from '../context/CartContext';

interface NavbarProps {
  onOpenOrder: () => void;
  onCrestClick: () => void;
}

const NAV_LINKS = [
  { href: '#scents', label: 'The Collection' },
  { href: '#custom-blend', label: 'Custom Blend' },
  { href: '#pricing', label: 'Sizes & Pricing' },
  { href: '#craft', label: OIL_CONCENTRATION_LABEL },
  { href: '#pickup', label: 'Campus Hubs' },
  { href: '#faq', label: 'FAQ' },
];

export const Navbar: React.FC<NavbarProps> = ({ onOpenOrder, onCrestClick }) => {
  const [isScrolled, setIsScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { totalItems, openDrawer } = useCart();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
        isScrolled
          ? 'glass-floating border-b border-[#D4AF37]/30 py-2.5 shadow-2xl shadow-black/80'
          : 'bg-gradient-to-b from-[#0e0205]/90 to-transparent py-4'
      }`}
    >
      <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-4">
        
        {/* Brand Crest & Logo with 5-click Founder Trigger */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onCrestClick}
            className="relative w-11 h-11 rounded-full p-[2px] bg-gradient-to-tr from-[#D4AF37] via-[#F6E3B4] to-[#A4771F] shadow-lg shadow-[#D4AF37]/25 hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none flex-shrink-0"
            aria-label="NUZA Fragrance House Crest"
            title="NUZA Fragrance House"
          >
            <img
              src="/logo-128.webp"
              onError={(e) => {
                e.currentTarget.src = '/logo.jpg';
              }}
              alt="NUZA Fragrance House Crest"
              width={44}
              height={44}
              loading="eager"
              decoding="async"
              className="w-full h-full object-cover rounded-full bg-[#120306] pointer-events-none"
            />
          </button>

          <a href="#" className="group inline-flex flex-col justify-center min-h-[44px] py-1">
            <span className="font-cinzel tracking-[0.12em] sm:tracking-[0.16em] text-xs sm:text-sm xl:text-base font-bold text-[#F6E3B4] block leading-none group-hover:text-white transition-colors whitespace-nowrap">
              NUZA FRAGRANCE
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.14em] sm:tracking-[0.2em] text-[#D4AF37] font-semibold uppercase block mt-1 whitespace-nowrap">
              HOUSE • JOHOR BAHRU
            </span>
          </a>
        </div>

        {/* Desktop Nav Items */}
        <nav aria-label="Main Navigation" className="hidden lg:flex items-center gap-2.5 xl:gap-4 text-xs font-medium tracking-wide">
          {NAV_LINKS.map(link => (
            <a
              key={link.href}
              href={link.href}
              className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] text-[#E5D7CA] hover:text-[#F6E3B4] transition-colors relative px-1 whitespace-nowrap hover:after:w-full after:w-0 after:h-[1px] after:bg-[#D4AF37] after:absolute after:bottom-2 after:left-0 after:transition-all"
            >
              {link.label}
            </a>
          ))}
        </nav>

        {/* Desktop Primary CTA, Cart Trigger & Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={openDrawer}
            data-testid="navbar-cart-button"
            aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
            className="relative min-w-[44px] min-h-[44px] px-2.5 xl:px-3 rounded-xl bg-[#22070e] border border-[#D4AF37]/35 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
          >
            <ShoppingBag className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span className="hidden xl:inline text-xs font-semibold">Cart</span>
            <span
              data-testid="cart-badge-count"
              className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center lining-nums ${
                totalItems > 0
                  ? 'bg-[#D4AF37] text-[#140306]'
                  : 'bg-[#350b13] text-[#F6E3B4]'
              }`}
            >
              {totalItems}
            </span>
          </button>

          <button
            type="button"
            onClick={onOpenOrder}
            className="hidden sm:inline-flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase btn-gold-primary gold-shimmer cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
          </button>

          {/* Accessible Mobile Menu Drawer (Radix Dialog) */}
          <Dialog.Root open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <Dialog.Trigger asChild>
              <button
                type="button"
                className="lg:hidden w-11 h-11 rounded-xl bg-[#22070e] border border-[#D4AF37]/35 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] flex items-center justify-center transition-colors cursor-pointer"
                aria-label="Open navigation menu"
              >
                <Menu className="w-5 h-5" aria-hidden="true" />
              </button>
            </Dialog.Trigger>

            <Dialog.Portal>
              <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm" />
              <Dialog.Content
                className="fixed top-0 right-0 bottom-0 z-50 w-full max-w-xs glass-modal border-l border-[#D4AF37]/35 p-6 flex flex-col justify-between shadow-2xl focus:outline-none"
              >
                <div>
                  <div className="flex items-center justify-between pb-4 border-b border-[#D4AF37]/20 mb-4">
                    <div>
                      <Dialog.Title className="font-cinzel text-base font-bold text-[#F6E3B4]">
                        NUZA Fragrance House
                      </Dialog.Title>
                      <Dialog.Description className="text-[11px] text-[#B8A79A]">
                        {DROP_CONFIG.dropNumber} Navigation
                      </Dialog.Description>
                    </div>
                    <Dialog.Close asChild>
                      <button
                        type="button"
                        aria-label="Close navigation menu"
                        className="w-11 h-11 rounded-full bg-[#1e050b] border border-[#D4AF37]/30 text-[#E0D0C2] hover:text-white flex items-center justify-center cursor-pointer"
                      >
                        <X className="w-5 h-5" aria-hidden="true" />
                      </button>
                    </Dialog.Close>
                  </div>

                  <nav aria-label="Mobile Navigation" className="space-y-1.5">
                    {NAV_LINKS.map(link => (
                      <a
                        key={link.href}
                        href={link.href}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center min-h-[48px] px-4 rounded-xl text-sm font-medium text-[#E2D4C6] hover:text-[#F6E3B4] hover:bg-[#2a070f] transition-colors"
                      >
                        {link.label}
                      </a>
                    ))}
                  </nav>
                </div>

                <div className="pt-4 border-t border-[#D4AF37]/20 space-y-3">
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      onOpenOrder();
                    }}
                    className="w-full py-3.5 px-4 rounded-xl text-xs font-bold uppercase tracking-wider btn-gold-primary gold-shimmer flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
                  </button>
                </div>
              </Dialog.Content>
            </Dialog.Portal>
          </Dialog.Root>
        </div>

      </div>
    </header>
  );
};
