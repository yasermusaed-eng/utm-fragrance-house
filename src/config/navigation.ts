import {
  FULFILLMENT_USP_PRIMARY,
  FULFILLMENT_USP_SECONDARY,
} from './pricing';

export type PageId =
  | 'home'
  | 'collection'
  | 'product'
  | 'custom-blend'
  | 'about'
  | 'delivery'
  | 'contact'
  | 'checkout'
  | 'styleguide'
  | 'not-found';

export interface MenuNavItem {
  id: Exclude<PageId, 'home' | 'product' | 'checkout' | 'styleguide' | 'not-found'>;
  href: `#${Exclude<PageId, 'home' | 'product' | 'checkout' | 'styleguide' | 'not-found'>}`;
  label: string;
}

export type HeaderCategoryId =
  | 'home'
  | 'collection'
  | 'custom-blend'
  | 'about'
  | 'delivery'
  | 'contact';

export interface HeaderCategorySublink {
  label: string;
  targetPage: PageId;
  searchQuery?: string;
}

export interface HeaderCategoryItem {
  id: HeaderCategoryId;
  label: string;
  targetPage: PageId;
  href: string;
  hasMegaMenu?: boolean;
  sublinks: HeaderCategorySublink[];
}

export interface MegaMenuColumn {
  heading: string;
  links: HeaderCategorySublink[];
}

export interface MegaMenuConfig {
  columns: MegaMenuColumn[];
  featuredTile: {
    eyebrow: string;
    title: string;
    ctaLabel: string;
    imageSrc: string;
    imageAlt: string;
    targetPage: PageId;
  };
}

/** Single source of truth for NUZA's subpage routes. */
export const MENU_NAV_ITEMS: MenuNavItem[] = [
  { id: 'collection', href: '#collection', label: 'Collection' },
  { id: 'custom-blend', href: '#custom-blend', label: 'Custom Blend' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'delivery', href: '#delivery', label: 'Delivery' },
  { id: 'contact', href: '#contact', label: 'Contact' },
];

/** Global Header primary editorial navigation shared 1-to-1 across desktop & mobile menu. */
export const HEADER_NAV_ITEMS: HeaderCategoryItem[] = [
  {
    id: 'home',
    label: 'HOME',
    targetPage: 'home',
    href: '#home',
    sublinks: [],
  },
  {
    id: 'collection',
    label: 'COLLECTION',
    targetPage: 'collection',
    href: '#collection',
    hasMegaMenu: true,
    sublinks: [
      { label: 'All 11 Debut Scents', targetPage: 'collection' },
      { label: 'Fresh & Woody Family', targetPage: 'collection', searchQuery: 'Fresh,Woody' },
      { label: 'Sweet, Oriental & Oud', targetPage: 'collection', searchQuery: 'Sweet,Oriental,Oud' },
    ],
  },
  {
    id: 'custom-blend',
    label: 'CUSTOM BLEND',
    targetPage: 'custom-blend',
    href: '#custom-blend',
    sublinks: [],
  },
  {
    id: 'about',
    label: 'ABOUT',
    targetPage: 'about',
    href: '#about',
    sublinks: [],
  },
  {
    id: 'delivery',
    label: 'DELIVERY',
    targetPage: 'delivery',
    href: '#delivery',
    sublinks: [],
  },
  {
    id: 'contact',
    label: 'CONTACT',
    targetPage: 'contact',
    href: '#contact',
    sublinks: [],
  },
];

export const FRAGRANCE_MEGA_MENU: MegaMenuConfig = {
  columns: [
    {
      heading: 'Scent Families',
      links: [
        { label: 'All 11 Debut Scents', targetPage: 'collection' },
        { label: 'Fresh & Woody Family', targetPage: 'collection', searchQuery: 'Fresh,Woody' },
        { label: 'Sweet, Oriental & Oud', targetPage: 'collection', searchQuery: 'Sweet,Oriental,Oud' },
      ],
    },
    {
      heading: 'Popular Searches',
      links: [
        { label: 'Dior Sauvage', targetPage: 'collection', searchQuery: 'Dior Sauvage' },
        { label: 'Creed Aventus', targetPage: 'collection', searchQuery: 'Creed Aventus' },
        { label: 'MFK Baccarat Rouge 540', targetPage: 'collection', searchQuery: 'Baccarat' },
      ],
    },
    {
      heading: 'Tiers & Sizes',
      links: [
        { label: '30ml Pocket · From RM 49', targetPage: 'collection' },
        { label: '50ml Popular · From RM 69', targetPage: 'collection' },
        { label: 'Nuza Signature (30%) & Intense (50%)', targetPage: 'collection' },
      ],
    },
  ],
  featuredTile: {
    eyebrow: 'Drop 01 · 11 Scents',
    title: 'Dior Sauvage & The Debut 11',
    ctaLabel: 'Browse Collection',
    imageSrc: '/assets/perfumes/dior-sauvage.webp',
    imageAlt: 'Dior Sauvage — Nuza Signature Extrait bottle',
    targetPage: 'collection',
  },
};

export const HEADER_USP_ITEMS: [string, string] = [
  FULFILLMENT_USP_PRIMARY,
  FULFILLMENT_USP_SECONDARY,
];

export function getDefaultCategoryForPage(page: PageId): HeaderCategoryId {
  switch (page) {
    case 'home':
      return 'home';
    case 'collection':
    case 'product':
    case 'checkout':
      return 'collection';
    case 'custom-blend':
      return 'custom-blend';
    case 'about':
      return 'about';
    case 'delivery':
      return 'delivery';
    case 'contact':
      return 'contact';
    default:
      return 'home';
  }
}

const VALID_SUBPAGES = new Set<string>([
  'collection',
  'custom-blend',
  'about',
  'delivery',
  'contact',
  'checkout',
  'styleguide',
]);

export function parseProductSlugFromHash(hash: string): string | null {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (!clean.startsWith('product/')) return null;
  const slug = clean.slice('product/'.length).trim();
  return slug || null;
}

export function parsePageFromHash(hash: string): PageId {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (!clean || clean === 'home') return 'home';
  if (clean === 'scents' || clean === 'pricing') return 'collection';
  if (clean === 'basket' || clean === 'cart') return 'checkout';
  if (clean === 'craft' || clean === 'faq' || clean === 'info' || clean === 'info-craft' || clean === 'info-faq') {
    return 'about';
  }
  if (clean === 'pickup' || clean === 'info-pickup') {
    return 'delivery';
  }
  if (clean === 'info-contact') {
    return 'contact';
  }
  if (clean.startsWith('product/')) return 'product';
  if (VALID_SUBPAGES.has(clean)) {
    return clean as PageId;
  }
  return 'not-found';
}

export function parsePageFromLocation(pathname = '', hash = ''): PageId {
  const cleanPath = pathname.replace(/\/+$/, '').toLowerCase();
  if (cleanPath === '/styleguide') {
    return 'styleguide';
  }
  if (cleanPath && cleanPath !== '/index.html') {
    return 'not-found';
  }
  return parsePageFromHash(hash);
}

export function getHashForPage(page: PageId): string {
  return page === 'home' ? '#home' : `#${page}`;
}
