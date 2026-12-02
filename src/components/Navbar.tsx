import React, {
  Suspense,
  lazy,
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type RefObject,
} from 'react';
import { ArrowUp, Menu, ShoppingBag, Sparkles } from 'lucide-react';
import { DROP_CONFIG } from '../config/fragranceConfig';
import { useCartActions, useCartBadge } from '../context/CartContext';
import { STORE_SECTIONS, scrollToStoreSection } from '../hooks/useActiveSection';

const MobileMenuDrawer = lazy(() =>
  import('./MobileMenuDrawer').then((m) => ({ default: m.MobileMenuDrawer }))
);

interface NavbarProps {
  onOpenOrder: () => void;
  onCrestClick: () => void;
  activeSection?: string;
  hasScrolled?: boolean;
  isNavScrolled?: boolean;
  scrollProgress?: number;
  progressBarRef?: RefObject<HTMLDivElement | null>;
}

const NAV_LINKS = STORE_SECTIONS.filter((s) => s.showInNavbar);
const PROGRESS_BAR_STYLE: React.CSSProperties = {
  transform: 'scaleX(var(--scroll-progress, 0))',
};

const prefetchCartDrawer = () => {
  void import('./CartDrawer');
};

const CartBadgeButton: React.FC = React.memo(() => {
  const totalItems = useCartBadge();
  const { openDrawer } = useCartActions();

  return (
    <button
      type="button"
      onClick={openDrawer}
      onPointerEnter={prefetchCartDrawer}
      onFocus={prefetchCartDrawer}
      data-testid="navbar-cart-button"
      aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
      className="tactile-press relative min-w-[44px] min-h-[44px] px-2.5 xl:px-3 rounded-xl bg-[#22070e] border border-[#D4AF37]/35 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] flex items-center justify-center gap-1.5 transition-colors cursor-pointer shrink-0"
    >
      <ShoppingBag className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
      <span className="hidden xl:inline text-xs font-semibold">Cart</span>
      <span
        key={totalItems}
        data-testid="cart-badge-count"
        className={`min-w-[20px] h-5 px-1.5 rounded-full text-[11px] font-bold flex items-center justify-center lining-nums ${
          totalItems > 0
            ? 'animate-badge-pop bg-[#D4AF37] text-[#140306] shadow-[0_0_10px_rgba(212,175,55,0.45)]'
            : 'bg-[#350b13] text-[#F6E3B4]'
        }`}
      >
        {totalItems}
      </span>
    </button>
  );
});

export const Navbar: React.FC<NavbarProps> = React.memo(({
  onOpenOrder,
  onCrestClick,
  activeSection = 'hero',
  hasScrolled = false,
  isNavScrolled = false,
  scrollProgress = 0,
  progressBarRef,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);

  const navRef = useRef<HTMLElement>(null);
  const linkRefs = useRef<Record<string, HTMLAnchorElement | null>>({});
  const pillRef = useRef<HTMLSpanElement>(null);

  const currentChapter = useMemo(
    () => STORE_SECTIONS.find((s) => s.id === activeSection) ?? STORE_SECTIONS[0],
    [activeSection]
  );

  const measureNavPill = useCallback(() => {
    const pillEl = pillRef.current;
    const navEl = navRef.current;
    if (!pillEl || !navEl) return;

    const targetLink = linkRefs.current[activeSection];
    if (!targetLink) {
      pillEl.style.opacity = '0';
      return;
    }

    const left = targetLink.offsetLeft;
    const width = targetLink.offsetWidth;
    if (width <= 0) {
      pillEl.style.opacity = '0';
      return;
    }

    pillEl.style.width = `${width}px`;
    pillEl.style.transform = `translateX(${left}px)`;
    pillEl.style.opacity = '1';
  }, [activeSection]);

  useLayoutEffect(() => {
    measureNavPill();
    const navEl = navRef.current;
    if (!navEl || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => {
      measureNavPill();
    });
    ro.observe(navEl);
    return () => ro.disconnect();
  }, [measureNavPill, hasScrolled]);

  const handleOpenMobileMenu = useCallback(() => {
    setHasOpenedMobileMenu(true);
    setMobileMenuOpen(true);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 transition-[background-color,border-color,box-shadow] duration-300 ${
        isNavScrolled
          ? 'glass-floating border-b border-[#D4AF37]/25 py-2.5 shadow-2xl shadow-black/80'
          : 'bg-gradient-to-b from-[#0e0205]/95 to-transparent py-3.5'
      }`}
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-between gap-3">
        {/* Brand Crest & Logo (single gold ring built into emblem; 5-click founder trigger) */}
        <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 shrink-0">
          <button
            type="button"
            onClick={onCrestClick}
            className="relative w-11 h-11 rounded-full overflow-hidden shadow-md shadow-black/50 hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none flex-shrink-0"
            aria-label="NUZA Fragrance House Crest"
            title="NUZA Fragrance House"
          >
            <picture className="block w-full h-full pointer-events-none">
              <source
                type="image/avif"
                srcSet="/logo-88.avif 88w, /logo-128.avif 128w, /logo-256.avif 256w"
                sizes="44px"
              />
              <source
                type="image/webp"
                srcSet="/logo-88.webp 88w, /logo-128.webp 128w, /logo-256.webp 256w"
                sizes="44px"
              />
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
                className="w-full h-full object-cover rounded-full bg-[#1a0409] pointer-events-none"
              />
            </picture>
          </button>

          <a
            href="#hero"
            onClick={(e) => {
              e.preventDefault();
              scrollToStoreSection('hero');
            }}
            className="group inline-flex flex-col justify-center min-h-[44px] py-1"
          >
            <span className="font-cinzel tracking-[0.06em] sm:tracking-[0.08em] text-xs sm:text-sm font-bold text-[#F6E3B4] block leading-none group-hover:text-white transition-colors whitespace-nowrap">
              NUZA FRAGRANCE
            </span>
            <span className="text-[9px] sm:text-[10px] tracking-[0.12em] text-[#D4AF37] font-semibold uppercase block mt-1 whitespace-nowrap">
              {hasScrolled && currentChapter.id !== 'hero'
                ? `${currentChapter.index} · ${currentChapter.label}`
                : 'HOUSE · JOHOR BAHRU'}
            </span>
          </a>
        </div>

        {/* Desktop Nav Items with Measured CSS Gliding Active Pill */}
        <nav
          ref={navRef}
          aria-label="Main Navigation"
          className={`relative hidden lg:flex items-center gap-0.5 border border-[#D4AF37]/25 rounded-full p-1 transition-colors duration-200 ${
            isNavScrolled ? 'bg-[#160409]/92' : 'bg-[#160409]/85 backdrop-blur-sm'
          }`}
        >
          <span
            ref={pillRef}
            aria-hidden="true"
            className="pointer-events-none absolute top-1 bottom-1 left-0 rounded-full bg-gradient-to-r from-[#F6E3B4] via-[#D4AF37] to-[#D4AF37] shadow-[0_2px_12px_rgba(212,175,55,0.4)] transition-[transform,width,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] opacity-0"
          />

          {NAV_LINKS.map((link) => {
            const isActive = activeSection === link.id;
            return (
              <a
                key={link.href}
                ref={(el) => {
                  linkRefs.current[link.id] = el;
                }}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  scrollToStoreSection(link.id);
                }}
                aria-current={isActive ? 'location' : undefined}
                className={`relative inline-flex items-center justify-center min-h-[36px] px-3.5 py-1.5 rounded-full text-xs font-medium transition-colors duration-200 whitespace-nowrap ${
                  isActive
                    ? 'text-[#140306] font-bold'
                    : 'text-[#E5D7CA] hover:text-[#F6E3B4]'
                }`}
              >
                <span className="relative z-10">{link.label}</span>
              </a>
            );
          })}
          {hasScrolled && (
            <button
              type="button"
              onClick={() => scrollToStoreSection('hero')}
              aria-label="Back to top"
              title="Back to top"
              className="relative z-10 ml-0.5 inline-flex items-center justify-center w-8 h-8 rounded-full text-[#D4AF37] hover:text-[#FFF1D0] hover:bg-[#2a0711] transition-colors cursor-pointer"
            >
              <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          )}
        </nav>

        {/* Desktop Primary CTA, Cart Trigger & Lazy Mobile Drawer Trigger */}
        <div className="flex items-center gap-2 shrink-0">
          <CartBadgeButton />

          <button
            type="button"
            onClick={onOpenOrder}
            className="hidden sm:inline-flex items-center gap-2 px-4 xl:px-5 py-2.5 rounded-full text-xs font-bold tracking-wider uppercase btn-gold-primary gold-shimmer cursor-pointer whitespace-nowrap shrink-0"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
          </button>

          <button
            type="button"
            onClick={handleOpenMobileMenu}
            onPointerEnter={() => {
              void import('./MobileMenuDrawer');
            }}
            className="lg:hidden w-11 h-11 rounded-xl bg-[#22070e] border border-[#D4AF37]/35 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] flex items-center justify-center transition-colors cursor-pointer"
            aria-label="Open navigation menu"
          >
            <Menu className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {hasOpenedMobileMenu && (
        <Suspense fallback={null}>
          <MobileMenuDrawer
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
            navLinks={NAV_LINKS}
            activeSection={activeSection}
            onOpenOrder={onOpenOrder}
          />
        </Suspense>
      )}

      {/* Zero-Overlap Champagne-Gold Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#D4AF37]/10 overflow-hidden pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="scroll-progress-hairline h-full w-full bg-gradient-to-r from-[#A4771F] via-[#F6E3B4] to-[#D4AF37] origin-left transition-transform duration-100 ease-out"
          style={progressBarRef ? PROGRESS_BAR_STYLE : { transform: `scaleX(${scrollProgress})` }}
        />
      </div>
    </header>
  );
});
