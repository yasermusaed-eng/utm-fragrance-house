export type PageId =
  | 'home'
  | 'collection'
  | 'custom-blend'
  | 'about'
  | 'delivery'
  | 'faq'
  | 'contact';

export interface MenuNavItem {
  id: Exclude<PageId, 'home'>;
  href: `#${Exclude<PageId, 'home'>}`;
  label: string;
}

/** Single source of truth for Mobile Drawer, Desktop Top Nav, and Footer (strictly 6 items). */
export const MENU_NAV_ITEMS: MenuNavItem[] = [
  { id: 'collection', href: '#collection', label: 'Collection' },
  { id: 'custom-blend', href: '#custom-blend', label: 'Custom Blend' },
  { id: 'about', href: '#about', label: 'About' },
  { id: 'delivery', href: '#delivery', label: 'Delivery & Policies' },
  { id: 'faq', href: '#faq', label: 'FAQ' },
  { id: 'contact', href: '#contact', label: 'Contact on WhatsApp' },
];

const VALID_SUBPAGES = new Set<Exclude<PageId, 'home'>>(MENU_NAV_ITEMS.map((item) => item.id));

export function parsePageFromHash(hash: string): PageId {
  const clean = hash.replace(/^#/, '').trim().toLowerCase();
  if (clean === 'scents' || clean === 'pricing') return 'collection';
  if (clean === 'craft') return 'about';
  if (clean === 'pickup') return 'delivery';
  if (clean !== 'home' && VALID_SUBPAGES.has(clean as Exclude<PageId, 'home'>)) {
    return clean as PageId;
  }
  return 'home';
}

export function getHashForPage(page: PageId): string {
  return page === 'home' ? '#home' : `#${page}`;
}
