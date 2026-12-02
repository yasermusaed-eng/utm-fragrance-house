import React, {
  Suspense,
  lazy,
  useCallback,
  useState,
  type RefObject,
} from 'react';
import { List, ShoppingBag, Sparkle } from '@phosphor-icons/react';
import { MENU_NAV_ITEMS, type PageId } from '../config/navigation';
import { useCartActions, useCartBadge } from '../context/CartContext';

const MobileMenuDrawer = lazy(() =>
  import('./MobileMenuDrawer').then((m) => ({ default: m.MobileMenuDrawer }))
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
      className="tactile-press relative min-w-[44px] min-h-[44px] px-3 rounded-lg bg-[#1d050c] border border-[#D4AF37]/35 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
    >
      <ShoppingBag className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
      <span className="text-xs font-semibold">Cart</span>
      <span
        key={totalItems}
        data-testid="cart-badge-count"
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
        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1 lg:flex-initial">
          <button
            type="button"
            onClick={onCrestClick}
            className="relative w-10 h-10 sm:w-11 sm:h-11 rounded-full overflow-hidden border border-[#D4AF37]/35 hover:scale-105 active:scale-95 transition-transform cursor-pointer select-none shrink-0"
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
            href="#home"
            onClick={(e) => {
              e.preventDefault();
              onNavigatePage('home');
            }}
            className="group inline-flex flex-col justify-center min-h-[44px] min-w-0 py-1"
          >
            <span className="font-cinzel tracking-[0.04em] sm:tracking-[0.08em] text-xs sm:text-sm font-bold text-[#F6E3B4] block leading-none group-hover:text-white transition-colors truncate">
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
                className={`min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold inline-flex items-center transition-colors whitespace-nowrap ${isActive
                  ? 'bg-[#D4AF37] text-[#140306] font-bold'
                  : 'text-[#E5D7CA] hover:text-[#F6E3B4] hover:bg-[#1d050c]'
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

          <button
            type="button"
            onClick={handleOpenMobileMenu}
            onPointerEnter={() => {
              void import('./MobileMenuDrawer');
            }}
            data-testid="mobile-menu-button"
            className="lg:hidden min-h-[44px] px-3 sm:px-3.5 py-2 rounded-lg bg-[#1d050c] border border-[#D4AF37]/30 text-[#F6E3B4] hover:text-white hover:border-[#F6E3B4] inline-flex items-center gap-1.5 sm:gap-2 text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation menu"
            aria-expanded={mobileMenuOpen}
          >
            <List className="w-4 h-4 sm:w-5 sm:h-5 text-[#D4AF37]" aria-hidden="true" />
            <span>Menu</span>
          </button>
        </div>
      </div>

      {hasOpenedMobileMenu && (
        <Suspense fallback={null}>
          <MobileMenuDrawer
            open={mobileMenuOpen}
            onOpenChange={setMobileMenuOpen}
            activePage={activePage}
            onSelectPage={onNavigatePage}
            onOpenOrder={onOpenOrder}
          />
        </Suspense>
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
