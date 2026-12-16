import React, {
  Suspense,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from 'react';
import {
  CaretDown,
  List,
  MagnifyingGlass,
  ShoppingBag,
  X,
} from '@phosphor-icons/react';
import { BrandEmblem } from './BrandEmblem';
import { ProductMedia } from './ProductMedia';
import { CartCountBadge } from './editorial/CartCountBadge';
import { ErrorBoundary } from './ErrorBoundary';
import {
  FRAGRANCE_MEGA_MENU,
  HEADER_NAV_ITEMS,
  HEADER_USP_ITEMS,
  getDefaultCategoryForPage,
  type HeaderCategoryId,
  type PageId,
} from '../config/navigation';
import { PRODUCTS } from '../data/fragrances';
import { useCartActions, useCartBadge } from '../context/CartContext';
import { lazyWithRetry, preloadCriticalOverlays } from '../utils/lazyWithRetry';

const MobileMenuDrawer = lazyWithRetry(
  () => import('./MobileMenuDrawer').then((m) => ({ default: m.MobileMenuDrawer })),
  'MobileMenuDrawer'
);

interface NavbarProps {
  activePage: PageId;
  onNavigatePage: (page: PageId, searchQuery?: string) => void;
  onOpenOrder: () => void;
}

function useIsDesktop(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 1024px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

const prefetchCartDrawer = () => {
  preloadCriticalOverlays();
};

export const Navbar: React.FC<NavbarProps> = React.memo(({
  activePage,
  onNavigatePage,
  onOpenOrder,
}) => {
  const isDesktop = useIsDesktop();
  const totalItems = useCartBadge();
  const { openDrawer } = useCartActions();

  const [selectedCategory, setSelectedCategory] = useState<HeaderCategoryId | null>(null);
  const [megaMenuOpen, setMegaMenuOpen] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [hasOpenedMobileMenu, setHasOpenedMobileMenu] = useState(false);
  const [mobileSearchOpen, setMobileSearchOpen] = useState(false);
  const [stickySearchOpen, setStickySearchOpen] = useState(false);
  const [searchValue, setSearchValue] = useState('');
  const [searchFocused, setSearchFocused] = useState(false);
  const [isSticky, setIsSticky] = useState(false);

  const normalHeaderRef = useRef<HTMLDivElement>(null);
  const megaMenuCloseTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const searchFormRef = useRef<HTMLFormElement>(null);
  const mobileSearchInputRef = useRef<HTMLInputElement>(null);
  const stickySearchInputRef = useRef<HTMLInputElement>(null);

  const activeCategory = useMemo<HeaderCategoryId>(() => {
    if (selectedCategory) {
      const match = HEADER_NAV_ITEMS.find((item) => item.id === selectedCategory);
      if (match && match.targetPage === activePage) {
        return selectedCategory;
      }
    }
    return getDefaultCategoryForPage(activePage);
  }, [activePage, selectedCategory]);

  // Sticky header detection at 80px scroll threshold (updates state only on threshold cross for 60fps scroll)
  useEffect(() => {
    const updateSticky = () => {
      const scrolledPast = window.scrollY >= 80;
      setIsSticky((prev) => (prev === scrolledPast ? prev : scrolledPast));
    };

    updateSticky();
    window.addEventListener('scroll', updateSticky, { passive: true });
    return () => {
      window.removeEventListener('scroll', updateSticky);
    };
  }, []);

  // Global Escape & click-outside closing for popovers / mega-menu
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setMegaMenuOpen(false);
        setSearchFocused(false);
        setMobileSearchOpen(false);
        setStickySearchOpen(false);
      }
    };
    const handleClickOutside = (e: MouseEvent) => {
      const target = e.target as Node;
      if (searchFormRef.current && !searchFormRef.current.contains(target)) {
        setSearchFocused(false);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (mobileSearchOpen) {
      mobileSearchInputRef.current?.focus();
    }
  }, [mobileSearchOpen]);

  useEffect(() => {
    if (stickySearchOpen) {
      stickySearchInputRef.current?.focus();
    }
  }, [stickySearchOpen]);

  useEffect(() => {
    return () => {
      if (megaMenuCloseTimerRef.current) clearTimeout(megaMenuCloseTimerRef.current);
    };
  }, []);

  const searchSuggestions = useMemo(() => {
    const q = searchValue.trim().toLowerCase();
    if (q.length < 2) return [];
    return PRODUCTS.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.house.toLowerCase().includes(q) ||
        p.family.toLowerCase().includes(q)
    ).slice(0, 4);
  }, [searchValue]);

  const cancelMegaClose = useCallback(() => {
    if (megaMenuCloseTimerRef.current) {
      clearTimeout(megaMenuCloseTimerRef.current);
      megaMenuCloseTimerRef.current = null;
    }
  }, []);

  const scheduleMegaClose = useCallback(() => {
    cancelMegaClose();
    megaMenuCloseTimerRef.current = setTimeout(() => {
      setMegaMenuOpen(false);
    }, 140);
  }, [cancelMegaClose]);

  const handleSelectNav = useCallback(
    (categoryId: HeaderCategoryId, targetPage: PageId, query?: string) => {
      setSelectedCategory(categoryId);
      setMegaMenuOpen(false);
      setStickySearchOpen(false);
      setMobileSearchOpen(false);
      onNavigatePage(targetPage, query);
    },
    [onNavigatePage]
  );

  const handleSearchSubmit = useCallback(
    (e: React.FormEvent) => {
      e.preventDefault();
      const trimmed = searchValue.trim();
      setSelectedCategory('collection');
      setSearchFocused(false);
      setMobileSearchOpen(false);
      setStickySearchOpen(false);
      onNavigatePage('collection', trimmed);
    },
    [onNavigatePage, searchValue]
  );

  const handleOpenMobileMenu = useCallback(() => {
    setHasOpenedMobileMenu(true);
    setMobileMenuOpen(true);
  }, []);

  const renderAnnouncementClauses = (text: string, stackedMobile = false) => {
    const clauses = text.split(' · ');
    return clauses.map((clause, index) => (
      <React.Fragment key={clause}>
        {index > 0 && (
          <span
            aria-hidden="true"
            className="text-[var(--burgundy)] mx-1 sm:mx-1.5 font-semibold"
          >
            ·
          </span>
        )}
        <span
          className={
            stackedMobile && clause.length > 34
              ? 'inline'
              : stackedMobile
                ? 'inline-block min-[360px]:whitespace-nowrap'
                : 'inline-block whitespace-nowrap'
          }
        >
          {clause}
        </span>
      </React.Fragment>
    ));
  };

  const renderMegaMenu = () => {
    if (!megaMenuOpen) return null;
    const { columns, featuredTile } = FRAGRANCE_MEGA_MENU;
    return (
      <div
        data-testid="fragrances-mega-menu"
        onMouseEnter={cancelMegaClose}
        onMouseLeave={scheduleMegaClose}
        className="absolute left-0 right-0 top-full z-40 bg-[var(--white)] border-t border-b border-[var(--line)]"
      >
        <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 py-8 grid grid-cols-12 gap-8 items-start">
          {/* 3 Link Columns */}
          <div className="col-span-8 grid grid-cols-3 gap-6">
            {columns.map((col) => (
              <div key={col.heading}>
                <p className="editorial-label text-xs text-[var(--muted)] pb-3 mb-3 border-b border-[var(--line)]">
                  {col.heading}
                </p>
                <ul className="space-y-1.5">
                  {col.links.map((sublink) => (
                    <li key={sublink.label}>
                      <a
                        href={`#${sublink.targetPage}`}
                        onClick={(e) => {
                          e.preventDefault();
                          handleSelectNav(
                            'collection',
                            sublink.targetPage,
                            sublink.searchQuery
                          );
                        }}
                        className="block py-1 text-[13px] font-medium text-[var(--obsidian)] hover:text-[var(--burgundy)] transition-colors"
                      >
                        {sublink.label}
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>

          {/* 1 Image Tile (4:5 consistent --tile treatment, tonal inset without double border) */}
          <div className="col-span-4 bg-[var(--tile)] border border-[var(--line)] p-4 flex flex-col gap-3">
            <div className="aspect-[4/5] w-full max-w-[200px] mx-auto overflow-hidden bg-[var(--tile)]">
              <ProductMedia
                src={featuredTile.imageSrc}
                alt={featuredTile.imageAlt}
                name={featuredTile.title}
                family="Drop 01"
                loading="lazy"
                sizes="200px"
                fit="cover"
              />
            </div>
            <div>
              <span className="editorial-label text-xs text-[var(--burgundy)] block">
                {featuredTile.eyebrow}
              </span>
              <p className="editorial-heading text-base font-bold text-[var(--obsidian)] mt-1">
                {featuredTile.title}
              </p>
            </div>
            <button
              type="button"
              onClick={() => handleSelectNav('collection', featuredTile.targetPage)}
              className="editorial-text-link justify-start"
            >
              {featuredTile.ctaLabel}
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <header className="editorial-scope relative z-50 bg-[var(--white)] text-[var(--obsidian)]">
      {/* =====================================================================
          NORMAL-FLOW HEADER (Desktop >=1024px | Mobile <1024px)
          ===================================================================== */}
      <div ref={normalHeaderRef} data-testid="header-normal-flow" className="relative bg-[var(--white)]">
        {isDesktop ? (
          <>
            {/* 1. Desktop Main Header (88px tall, White background) */}
            <div
              data-testid="desktop-main-header"
              className="bg-[var(--white)] h-[88px] border-b border-[var(--line)]"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 h-full grid grid-cols-[1fr_auto_1fr] items-center gap-4">
                {/* Left: Underline-style search input */}
                <div className="justify-self-start w-full max-w-[260px]">
                  <form
                    ref={searchFormRef}
                    onSubmit={handleSearchSubmit}
                    className="relative flex items-center gap-2"
                  >
                    <button
                      type="submit"
                      aria-label="Submit fragrance search"
                      className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] p-1 cursor-pointer shrink-0"
                    >
                      <MagnifyingGlass className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <input
                      type="search"
                      value={searchValue}
                      onFocus={() => setSearchFocused(true)}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder="Search fragrances..."
                      aria-label="Search fragrances"
                      data-testid="desktop-search-input"
                      className="editorial-search-input pr-6"
                    />
                    {searchValue && (
                      <button
                        type="button"
                        aria-label="Clear search"
                        onClick={() => setSearchValue('')}
                        className="absolute right-0 text-[var(--muted)] hover:text-[var(--obsidian)] p-1 cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" aria-hidden="true" />
                      </button>
                    )}

                    {searchFocused && searchSuggestions.length > 0 && (
                      <div className="absolute left-0 right-0 top-full mt-2 bg-[var(--white)] border border-[var(--line)] z-50">
                        {searchSuggestions.map((item) => (
                          <button
                            key={item.id}
                            type="button"
                            onClick={() => {
                              setSearchValue(item.name);
                              setSearchFocused(false);
                              handleSelectNav('collection', 'collection', item.name);
                            }}
                            className="w-full px-3 py-2 text-left text-xs hover:bg-[var(--cream)] border-b border-[var(--line)] last:border-b-0 flex items-center justify-between gap-2 cursor-pointer"
                          >
                            <span className="font-semibold text-[var(--obsidian)] truncate">
                              {item.name}
                            </span>
                            <span className="text-[11px] text-[var(--muted)] shrink-0">
                              {item.family}
                            </span>
                          </button>
                        ))}
                      </div>
                    )}
                  </form>
                </div>

                {/* Center: Brand Logo (Enlarged Crisp Vector Crest + Wide-Tracked Wordmark) */}
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectNav('home', 'home');
                  }}
                  aria-label="NUZA Fragrance House Home"
                  className="justify-self-center inline-flex items-center gap-3.5 min-w-0 group"
                >
                  <BrandEmblem
                    alt="NUZA Fragrance House Crest"
                    loading="eager"
                    size={56}
                    className="h-[56px] w-auto shrink-0"
                  />
                  <span className="editorial-heading text-[20px] xl:text-[23px] leading-none font-bold tracking-[0.2em] uppercase text-[var(--obsidian)] group-hover:text-[var(--burgundy)] whitespace-nowrap transition-colors translate-y-[11px]">
                    NUZA FRAGRANCE HOUSE
                  </span>
                </a>

                {/* Right: CART (0) */}
                <div className="justify-self-end flex items-center">
                  <button
                    type="button"
                    onClick={openDrawer}
                    onPointerEnter={prefetchCartDrawer}
                    onFocus={prefetchCartDrawer}
                    data-testid={isSticky ? undefined : 'navbar-cart-button'}
                    aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                    className="editorial-label text-[11px] tracking-[0.16em] text-[var(--obsidian)] hover:text-[var(--burgundy)] inline-flex items-center gap-2 min-h-[44px] cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>
                        CART (<CartCountBadge count={totalItems} testId={isSticky ? undefined : 'cart-badge-count'} />)
                      </span>
                  </button>
                </div>
              </div>
            </div>

            {/* 3. Desktop Centered 6-Item Horizontal Nav + COLLECTION Mega-Menu */}
            <nav
              aria-label="Main Navigation"
              onMouseLeave={scheduleMegaClose}
              className="relative bg-[var(--white)] border-b border-[var(--line)]"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 h-[46px] flex items-center justify-center gap-6 xl:gap-8">
                {HEADER_NAV_ITEMS.map((item) => {
                  const isActive = activeCategory === item.id;
                  const isMegaItem = Boolean(item.hasMegaMenu);
                  return (
                    <a
                      key={item.id}
                      href={item.href}
                      data-testid={`nav-item-${item.id}`}
                      data-active={isActive ? 'true' : 'false'}
                      data-mega-open={isMegaItem && megaMenuOpen ? 'true' : 'false'}
                      aria-current={isActive ? 'page' : undefined}
                      aria-expanded={isMegaItem ? megaMenuOpen : undefined}
                      onMouseEnter={() => {
                        cancelMegaClose();
                        if (isMegaItem) {
                          setMegaMenuOpen(true);
                        } else {
                          setMegaMenuOpen(false);
                        }
                      }}
                      onFocus={() => {
                        if (isMegaItem) setMegaMenuOpen(true);
                      }}
                      onClick={(e) => {
                        e.preventDefault();
                        handleSelectNav(item.id, item.targetPage);
                      }}
                      className="editorial-nav-link"
                    >
                      <span>{item.label}</span>
                      {isMegaItem && (
                        <CaretDown
                          className={`w-3 h-3 transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                            megaMenuOpen ? 'rotate-180' : ''
                          }`}
                          aria-hidden="true"
                        />
                      )}
                    </a>
                  );
                })}
              </div>

              {!isSticky && renderMegaMenu()}
            </nav>

            {/* 4. Desktop Full-Width Cream USP Strip (2 Items Side-by-Side) */}
            <div
              data-testid="desktop-usp-strip"
              className="bg-[var(--cream)] border-b border-[var(--line)]"
            >
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 min-h-[42px] py-2 flex items-center justify-center gap-5 xl:gap-8">
                <p className="editorial-announcement text-[14px] xl:text-[15px] text-[var(--obsidian)] whitespace-nowrap">
                  {renderAnnouncementClauses(HEADER_USP_ITEMS[0])}
                </p>
                <span aria-hidden="true" className="w-[1px] h-4 bg-[var(--line)] shrink-0" />
                <p className="editorial-announcement text-[14px] xl:text-[15px] text-[var(--obsidian)] whitespace-nowrap">
                  {renderAnnouncementClauses(HEADER_USP_ITEMS[1])}
                </p>
              </div>
            </div>
          </>
        ) : (
          <>
            {/* 1. Mobile Compact 56px Single-Row Header */}
            <div
              data-testid="mobile-main-header"
              className="bg-[var(--white)] h-[56px] border-b border-[var(--line)]"
            >
              <div className="px-2.5 h-full grid grid-cols-[auto_1fr_auto] items-center gap-1">
                {/* Left: Hamburger + Search icon */}
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={handleOpenMobileMenu}
                    onPointerEnter={() => {
                      void import('./MobileMenuDrawer');
                    }}
                    data-testid={isSticky ? undefined : 'mobile-menu-button'}
                    aria-label="Open navigation menu"
                    aria-expanded={mobileMenuOpen}
                    className="w-11 h-11 inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <List className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setMobileSearchOpen((prev) => !prev)}
                    aria-label={mobileSearchOpen ? 'Close search' : 'Search fragrances'}
                    aria-expanded={mobileSearchOpen}
                    data-testid="mobile-search-button"
                    className="w-11 h-11 inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <MagnifyingGlass className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>

                {/* Center: Centered Logo */}
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectNav('home', 'home');
                  }}
                  aria-label="NUZA Fragrance House Home"
                  className="editorial-logo-scaled min-h-[48px] flex items-center justify-center gap-2 min-w-0 !origin-center"
                >
                  <BrandEmblem
                    alt="NUZA Fragrance House Crest"
                    loading="eager"
                    size={38}
                    className="h-[38px] w-auto shrink-0"
                  />
                  <span className="editorial-heading text-[20px] sm:text-[22px] leading-none font-bold tracking-[0.22em] uppercase text-[var(--obsidian)] truncate translate-y-[7.5px]">
                    NUZA
                  </span>
                </a>

                {/* Right: Cart (0) */}
                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={openDrawer}
                    onPointerEnter={prefetchCartDrawer}
                    data-testid={isSticky ? undefined : 'mobile-navbar-cart-button'}
                    aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                    className="min-w-[44px] h-11 px-1.5 inline-flex items-center justify-center gap-1 text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                      <span className="text-[11px] font-bold tracking-[0.04em] lining-nums">
                        (<CartCountBadge count={totalItems} testId={isSticky ? undefined : 'mobile-cart-badge-count'} />)
                      </span>
                  </button>
                </div>
              </div>
            </div>

            {/* Expandable Mobile Underline Search Bar */}
            {mobileSearchOpen && !isSticky && (
              <div className="bg-[var(--white)] border-b border-[var(--line)] px-4 py-2.5">
                <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                  <MagnifyingGlass className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                  <input
                    ref={mobileSearchInputRef}
                    type="search"
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    placeholder="Search fragrances..."
                    aria-label="Search fragrances"
                    className="editorial-search-input flex-1"
                  />
                  <button
                    type="submit"
                    className="editorial-label text-[10px] text-[var(--burgundy)] px-2 py-1 cursor-pointer shrink-0"
                  >
                    Go
                  </button>
                </form>
              </div>
            )}

            {/* 2. Mobile Cream USP Strip (Calm static announcement, zero auto-rotation) */}
            <div
              data-testid="mobile-usp-strip"
              className="bg-[var(--cream)] border-b border-[var(--line)] px-4 min-h-[44px] py-2 flex items-center justify-center"
            >
              <p className="editorial-announcement text-[12.5px] sm:text-[13.5px] text-[var(--obsidian)] text-center leading-[1.3]">
                {renderAnnouncementClauses(HEADER_USP_ITEMS[0], true)}
              </p>
            </div>
          </>
        )}
      </div>

      {/* =====================================================================
          SLIM 64PX WHITE STICKY BAR (Revealed only once user scrolls past flow header)
          ===================================================================== */}
      {isSticky && (
        <div
          data-testid="header-sticky-bar"
          className="fixed top-0 left-0 right-0 z-50 h-[64px] bg-[var(--white)] editorial-sticky-header editorial-sticky-border"
        >
          {isDesktop ? (
            <div className="relative h-full">
              <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 h-full flex items-center justify-between gap-4">
                {/* Compact Scaled Left Logo */}
                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectNav('home', 'home');
                  }}
                  aria-label="NUZA Fragrance House Home"
                  className="editorial-logo-scaled min-h-[48px] flex items-center gap-2.5 shrink-0 group"
                >
                  <BrandEmblem
                    alt="NUZA Fragrance House Crest"
                    loading="eager"
                    size={42}
                    className="h-[42px] w-auto shrink-0"
                  />
                  <span className="editorial-heading text-[20px] xl:text-[22px] leading-none font-bold tracking-[0.2em] uppercase text-[var(--obsidian)] group-hover:text-[var(--burgundy)] whitespace-nowrap translate-y-[8px]">
                    NUZA
                  </span>
                </a>

                {/* Center Compact Nav (6 Items) */}
                <nav
                  aria-label="Sticky Navigation"
                  onMouseLeave={scheduleMegaClose}
                  className="flex items-center justify-center gap-4 xl:gap-6 min-w-0"
                >
                  {HEADER_NAV_ITEMS.map((item) => {
                    const isActive = activeCategory === item.id;
                    const isMegaItem = Boolean(item.hasMegaMenu);
                    return (
                      <a
                        key={item.id}
                        href={item.href}
                        data-active={isActive ? 'true' : 'false'}
                        data-mega-open={isMegaItem && megaMenuOpen ? 'true' : 'false'}
                        onMouseEnter={() => {
                          cancelMegaClose();
                          if (isMegaItem) {
                            setMegaMenuOpen(true);
                          } else {
                            setMegaMenuOpen(false);
                          }
                        }}
                        onClick={(e) => {
                          e.preventDefault();
                          handleSelectNav(item.id, item.targetPage);
                        }}
                        className="editorial-nav-link !tracking-[0.12em]"
                      >
                        {item.label}
                      </a>
                    );
                  })}
                </nav>

                {/* Right: Search Toggle + CART */}
                <div className="flex items-center gap-4 shrink-0">
                  <button
                    type="button"
                    onClick={() => setStickySearchOpen((prev) => !prev)}
                    aria-label="Search fragrances"
                    aria-expanded={stickySearchOpen}
                    className="w-11 h-11 inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <MagnifyingGlass className="w-4 h-4" aria-hidden="true" />
                  </button>

                  <button
                    type="button"
                    onClick={openDrawer}
                    onPointerEnter={prefetchCartDrawer}
                    data-testid="navbar-cart-button"
                    aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                    className="editorial-label text-[10.5px] tracking-[0.14em] text-[var(--obsidian)] hover:text-[var(--burgundy)] inline-flex items-center gap-1.5 min-h-[44px] cursor-pointer"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>
                        CART (<CartCountBadge count={totalItems} testId="cart-badge-count" />)
                      </span>
                  </button>
                </div>
              </div>

              {stickySearchOpen && (
                <div className="bg-[var(--white)] border-b border-[var(--line)]">
                  <form
                    onSubmit={handleSearchSubmit}
                    className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 py-2.5 flex items-center gap-3"
                  >
                    <MagnifyingGlass className="w-4 h-4 text-[var(--muted)]" aria-hidden="true" />
                    <input
                      ref={stickySearchInputRef}
                      type="search"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder="Search NUZA fragrances..."
                      aria-label="Search fragrances"
                      className="editorial-search-input flex-1"
                    />
                    <button
                      type="button"
                      aria-label="Close search"
                      onClick={() => setStickySearchOpen(false)}
                      className="text-[var(--muted)] hover:text-[var(--obsidian)] p-1 cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </form>
                </div>
              )}

              {renderMegaMenu()}
            </div>
          ) : (
            /* Mobile Slim 64px Sticky White Bar */
            <div className="relative h-full">
              <div className="px-2.5 h-full grid grid-cols-[auto_1fr_auto] items-center gap-1">
                <div className="flex items-center">
                  <button
                    type="button"
                    onClick={handleOpenMobileMenu}
                    data-testid="mobile-menu-button"
                    aria-label="Open navigation menu"
                    aria-expanded={mobileMenuOpen}
                    className="w-11 h-11 inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <List className="w-5 h-5" aria-hidden="true" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setStickySearchOpen((prev) => !prev)}
                    aria-label={stickySearchOpen ? 'Close search' : 'Search fragrances'}
                    aria-expanded={stickySearchOpen}
                    className="w-11 h-11 inline-flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <MagnifyingGlass className="w-[18px] h-[18px]" aria-hidden="true" />
                  </button>
                </div>

                <a
                  href="#home"
                  onClick={(e) => {
                    e.preventDefault();
                    handleSelectNav('home', 'home');
                  }}
                  aria-label="NUZA Fragrance House Home"
                  className="editorial-logo-scaled min-h-[48px] flex items-center justify-center gap-2 min-w-0 !origin-center"
                >
                  <BrandEmblem
                    alt="NUZA Fragrance House Crest"
                    loading="eager"
                    size={38}
                    className="h-[38px] w-auto shrink-0"
                  />
                  <span className="editorial-heading text-[20px] sm:text-[22px] leading-none font-bold tracking-[0.22em] uppercase text-[var(--obsidian)] truncate translate-y-[7.5px]">
                    NUZA
                  </span>
                </a>

                <div className="flex items-center justify-end">
                  <button
                    type="button"
                    onClick={openDrawer}
                    onPointerEnter={prefetchCartDrawer}
                    data-testid="mobile-navbar-cart-button"
                    aria-label={`Open shopping cart, ${totalItems} item${totalItems === 1 ? '' : 's'}`}
                    className="min-w-[44px] h-11 px-1.5 inline-flex items-center justify-center gap-1 text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                  >
                    <ShoppingBag className="w-[18px] h-[18px]" aria-hidden="true" />
                      <span className="text-[11px] font-bold tracking-[0.04em] lining-nums">
                        (<CartCountBadge count={totalItems} testId="mobile-cart-badge-count" />)
                      </span>
                  </button>
                </div>
              </div>

              {stickySearchOpen && (
                <div className="bg-[var(--white)] border-b border-[var(--line)] px-4 py-2.5">
                  <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                    <MagnifyingGlass className="w-4 h-4 text-[var(--muted)] shrink-0" aria-hidden="true" />
                    <input
                      ref={stickySearchInputRef}
                      type="search"
                      value={searchValue}
                      onChange={(e) => setSearchValue(e.target.value)}
                      placeholder="Search fragrances..."
                      aria-label="Search fragrances"
                      className="editorial-search-input flex-1"
                    />
                    <button
                      type="submit"
                      className="editorial-label text-[10px] text-[var(--burgundy)] px-2 py-1 cursor-pointer shrink-0"
                    >
                      Go
                    </button>
                  </form>
                </div>
              )}

            </div>
          )}
        </div>
      )}

      {/* Left Mobile Drawer Host */}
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
              activeCategory={activeCategory}
              onSelectDestination={handleSelectNav}
              onOpenOrder={onOpenOrder}
            />
          </Suspense>
        </ErrorBoundary>
      )}
    </header>
  );
});
