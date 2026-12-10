import React, {
  Suspense,
  useCallback,
  useState,
  type RefObject,
} from 'react';
import { List, ShoppingBag, Sparkle } from '@phosphor-icons/react';
import { BrandEmblem } from './BrandEmblem';
import { ErrorBoundary } from './ErrorBoundary';
import { MENU_NAV_ITEMS, type PageId } from '../config/navigation';
import { useCartActions, useCartBadge } from '../context/CartContext';
import { lazyWithRetry, preloadCriticalOverlays } from '../utils/lazyWithRetry';

const MobileMenuDrawer = lazyWithRetry(
  () => import('./MobileMenuDrawer').then((m) => ({ default: m.MobileMenuDrawer })),
  'MobileMenuDrawer'
);

interface NavbarProps {
  activePage: PageId;
  onNavigatePage: (page: PageId) => void;
  onOpenOrder: () => void;
  onCrestClick: () => void;
  isNavScrolled?: boolean;
  progressBarRef?: RefObject<HTMLDivElement | null>;
}

const PROGRESS_BAR_STYLE: React.CSSProperties = {
  transform: 'scaleX(var(--scroll-progress, 0))',
};

const prefetchCartDrawer = () => {
  preloadCriticalOverlays();
};

const CartBadgeButton: React.FC<{ compactOnMobile?: boolean }> = React.memo(({ compactOnMobile = false }) => {
  const totalItems = useCartBadge();
  const { openDrawer } = useCartActions();

  return (
    <button
      type="button"
      onClick={openDrawer}
      onPointerEnter={prefetchCartDrawer}
      onFocus={prefetchCartDrawer}
      data-testid={compactOnMobile ? 'mobile-navbar-cart-button' : 'navbar-cart-button'}
      aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
      className={`btn-gold-outline relative min-w-[44px] min-h-[44px] rounded-lg inline-flex items-center justify-center cursor-pointer shrink-0 tactile-press ${
        compactOnMobile ? 'px-2.5 gap-1.5' : 'px-3 gap-2'
      }`}
    >
      <ShoppingBag className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
      {!compactOnMobile && <span className="text-xs font-semibold">Cart</span>}
      <span
        key={totalItems}
        data-testid={compactOnMobile ? 'mobile-cart-badge-count' : 'cart-badge-count'}
        className={`min-w-[20px] h-5 px-1.5 rounded-lg text-xs font-bold inline-flex items-center justify-center lining-nums ${totalItems > 0
          ? 'animate-badge-pop bg-[#D4AF37] text-[#140306]'
          : 'bg-[#240710] text-[#F6E3B4]'
          }`}
      >
        {totalItems}
      </span>
    </button>
  );
});

export const Navbar: React.FC<NavbarProps> = React.memo(({
  activePage,
  onNavigatePage,
  onOpenOrder,
  onCrestClick,
  isNavScrolled = false,
  progressBarRef,
}) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);

  const handleOpenMobileMenu = useCallback(() => {
    setHasOpenedMobileMenu(true);
    setMobileMenuOpen(true);
  }, []);

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-50 surface-header border-b py-2.5 ${isNavScrolled ? 'border-[#D4AF37]/35' : 'border-[#D4AF37]/20'
        }`}
    >
      <div className="max-w-6xl mx-auto px-3 sm:px-6 lg:px-8 flex items-center justify-between gap-2 sm:gap-3">
        {/* Left: Brand Crest (5-click founder portal) & Logo */}
        <div className="flex items-center gap-3 min-w-0 flex-1 lg:flex-initial">
          <button
            type="button"
            onClick={onCrestClick}
            className="relative w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-transparent border-0 rounded-none p-0 shadow-none hover:scale-[1.02] active:scale-[0.98] transition-transform duration-200 ease-out motion-reduce:transition-none cursor-pointer select-none shrink-0"
            aria-label="NUZA Fragrance House Crest"
            title="NUZA Fragrance House"
          >
            <BrandEmblem
              alt="NUZA Fragrance House Crest"
              loading="eager"
              size={44}
              className="w-10 h-10 sm:w-11 sm:h-11"
            />
          </button>

          <a
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('home');
            }}
            className="group inline-flex flex-col justify-center min-h-[44px] min-w-0 py-1"
          >
            <span className="font-cinzel tracking-[0.04em] sm:tracking-[0.08em] text-xs sm:text-sm font-bold text-[#F6E3B4] block leading-none group-hover:text-white truncate">
              NUZA FRAGRANCE
            </span>
            <span className="text-xs tracking-[0.06em] sm:tracking-[0.1em] text-[#D4AF37] font-semibold uppercase block mt-0.5 truncate">
              UTM · JOHOR BAHRU
            </span>
          </a>
        </div>

        {/* Desktop Normal Top Navigation (Max 6 items, zero drawer on desktop) */}
        <nav
          aria-label="Main Navigation"
          className="hidden lg:flex items-center gap-1"
        >
          {MENU_NAV_ITEMS.map((link) => {
            const isActive = activePage === link.id;
            return (
              <a
                key={link.id}
                href={link.href}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigatePage(link.id);
                }}
                aria-current={isActive ? 'page' : undefined}
                className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center whitespace-nowrap border ${isActive
                  ? 'btn-gold-active'
                  : 'text-[#E5D7CA] border-transparent menu-item-interactive'
                  }`}
              >
                {link.label}
              </a>
            );
          })}
        </nav>

        {/* Right Controls: Desktop Cart + Order | Mobile Menu Button ("List" icon + "Menu") */}
        <div className="flex items-center gap-2 shrink-0">
          <div className="hidden lg:flex items-center gap-2">
            <CartBadgeButton />
            <button
              type="button"
              onClick={onOpenOrder}
              className="btn-gold-primary tactile-press inline-flex items-center gap-2 px-4 py-2.5 rounded-lg text-xs uppercase tracking-wider cursor-pointer whitespace-nowrap"
            >
              <Sparkle className="w-4 h-4" aria-hidden="true" />
              <span>Order</span>
            </button>
          </div>

          <div className="flex lg:hidden items-center gap-1.5">
            <CartBadgeButton compactOnMobile />
            <button
              type="button"
              onClick={handleOpenMobileMenu}
              onPointerEnter={() => {
                void import('./MobileMenuDrawer');
              }}
              data-testid="mobile-menu-button"
              className="min-h-[44px] px-3 sm:px-3.5 py-2 rounded-lg btn-gold-outline inline-flex items-center gap-1.5 sm:gap-2 text-xs font-bold uppercase tracking-wider cursor-pointer shrink-0 tactile-press"
              aria-label="Open navigation menu"
              aria-expanded={mobileMenuOpen}
            >
              <List className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" aria-hidden="true" />
              <span>Menu</span>
            </button>
          </div>
        </div>
      </div>

      {hasOpenedMobileMenu && (
        <ErrorBoundary
          variant="overlay"
          title="Menu"
          onReset={() => setMobileMenuOpen(false)}
        >
          <Suspense fallback={null}>
            <MobileMenuDrawer
              open={mobileMenuOpen}
              onOpenChange={setMobileMenuOpen}
              activePage={activePage}
              onSelectPage={onNavigatePage}
              onOpenOrder={onOpenOrder}
            />
          </Suspense>
        </ErrorBoundary>
      )}

      {/* Flat Champagne-Gold Scroll Progress Hairline */}
      <div
        aria-hidden="true"
        className="absolute bottom-0 left-0 right-0 h-[1px] bg-[#D4AF37]/10 overflow-hidden pointer-events-none"
      >
        <div
          ref={progressBarRef}
          className="scroll-progress-hairline h-full w-full bg-[#D4AF37]/75 origin-left"
          style={progressBarRef ? PROGRESS_BAR_STYLE : undefined}
        />
      </div>
    </header>
  );
});
