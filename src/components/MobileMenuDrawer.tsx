import React from 'react';
import { ShoppingBag } from '@phosphor-icons/react';
import { BrandEmblem } from './BrandEmblem';
import { EditorialDrawer } from './editorial/EditorialDrawer';
import {
  HEADER_NAV_ITEMS,
  type HeaderCategoryId,
  type PageId,
} from '../config/navigation';
import { useCartActions, useCartBadge } from '../context/CartContext';

interface MobileMenuDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activeCategory: HeaderCategoryId;
  onSelectDestination: (
    categoryId: HeaderCategoryId,
    targetPage: PageId,
    searchQuery?: string
  ) => void;
  onOpenOrder: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  open,
  onOpenChange,
  activeCategory,
  onSelectDestination,
  onOpenOrder,
}) => {
  const totalItems = useCartBadge();
  const { openDrawer } = useCartActions();

  return (
    <EditorialDrawer
      open={open}
      onOpenChange={onOpenChange}
      lockId="mobile-menu-drawer"
      side="left"
      testId="mobile-menu-drawer"
      widthClass="w-[min(90vw,360px)]"
      title="NUZA FRAGRANCE HOUSE"
      closeLabel="Close navigation menu"
      closeTestId="mobile-menu-close"
      headerLeft={
        <BrandEmblem decorative loading="eager" size={34} className="h-[34px] w-auto" />
      }
      footer={
        <div
          data-testid="drawer-utility-section"
          className="px-5 py-5 pb-[max(1.25rem,env(safe-area-inset-bottom))] space-y-2"
        >
          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              onOpenOrder();
            }}
            data-testid="drawer-order-button"
            className="editorial-btn editorial-btn-primary w-full !min-h-[48px]"
          >
            <span>Order</span>
          </button>

          <button
            type="button"
            onClick={() => {
              onOpenChange(false);
              openDrawer();
            }}
            data-testid="drawer-cart-button"
            className="editorial-text-link w-full justify-center"
          >
            <ShoppingBag className="w-4 h-4 shrink-0" aria-hidden="true" />
            <span className="lining-nums">Cart ({totalItems})</span>
          </button>
        </div>
      }
    >
      <nav aria-label="Mobile Navigation" className="divide-y divide-[var(--line)]">
        {HEADER_NAV_ITEMS.map((item) => {
          const isActive = activeCategory === item.id;

          return (
            <a
              key={item.id}
              href={item.href}
              aria-current={isActive ? 'page' : undefined}
              data-testid={`drawer-nav-${item.id}`}
              onClick={(e) => {
                e.preventDefault();
                onOpenChange(false);
                onSelectDestination(item.id, item.targetPage);
              }}
              className={`min-h-[54px] px-5 py-3 flex items-center justify-between text-left transition-colors ${
                isActive
                  ? 'bg-[var(--cream)] text-[var(--burgundy)] font-semibold'
                  : 'bg-[var(--white)] text-[var(--obsidian)] font-medium hover:text-[var(--burgundy)]'
              }`}
            >
              <span className="editorial-heading text-xs tracking-[0.16em] uppercase">
                {item.label}
              </span>
            </a>
          );
        })}
      </nav>
    </EditorialDrawer>
  );
};
