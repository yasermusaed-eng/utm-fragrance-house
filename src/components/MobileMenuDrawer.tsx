import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { ArrowRight, ShoppingBag, Sparkle, X } from '@phosphor-icons/react';
import { BrandEmblem } from './BrandEmblem';
import { DROP_CONFIG } from '../config/fragranceConfig';
import { MENU_NAV_ITEMS, type PageId } from '../config/navigation';
import { useCartActions, useCartBadge } from '../context/CartContext';
import { useOverlayLock } from '../utils/overlayManager';

interface MobileMenuDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  activePage: PageId;
  onSelectPage: (page: PageId) => void;
  onOpenOrder: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  open,
  onOpenChange,
  activePage,
  onSelectPage,
  onOpenOrder,
}) => {
  const totalItems = useCartBadge();
  const { openDrawer } = useCartActions();
  useOverlayLock(open, 'mobile-menu-drawer');

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80" />
        <Dialog.Content
          data-testid="mobile-menu-drawer"
          className="fixed inset-y-0 right-0 z-50 h-dvh w-[min(88vw,320px)] bg-[#160408] border-l border-[#D4AF37]/30 px-4 pt-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] sm:p-6 flex flex-col justify-between focus:outline-none overflow-y-auto overscroll-contain"
        >
          <div className="min-w-0">
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D4AF37]/20 mb-2.5 sm:mb-4">
              <div className="flex items-center gap-2.5 min-w-0">
                <BrandEmblem
                  decorative
                  loading="eager"
                  size={36}
                  className="w-9 h-9"
                />
                <div className="min-w-0">
                  <Dialog.Title className="font-cinzel text-sm sm:text-base font-bold text-[#F6E3B4] truncate">
                    NUZA Fragrance House
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-[#B8A79A] truncate">
                    {DROP_CONFIG.dropNumber} Menu
                  </Dialog.Description>
                </div>
              </div>
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close navigation menu"
                  data-testid="mobile-menu-close"
                  className="w-11 h-11 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-[#F6E3B4] hover:text-white flex items-center justify-center cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            {/* Strictly 6 Menu Links (fits 320x568 without scroll) */}
            <nav aria-label="Mobile Navigation" className="space-y-1">
              {MENU_NAV_ITEMS.map((link) => {
                const isActive = activePage === link.id;
                return (
                  <a
                    key={link.id}
                    href={link.href}
                    aria-current={isActive ? 'page' : undefined}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenChange(false);
                      onSelectPage(link.id);
                    }}
                    className={`flex items-center justify-between gap-2 min-h-[44px] px-3.5 rounded-lg text-sm font-semibold border min-w-0 ${
                      isActive
                        ? 'btn-gold-active font-bold'
                        : 'text-[#E2D4C6] border-transparent menu-item-interactive'
                    }`}
                  >
                    <span className="truncate">{link.label}</span>
                    <ArrowRight
                      className={`w-4 h-4 shrink-0 ${isActive ? 'text-[#140306]' : 'text-[#D4AF37]'}`}
                      aria-hidden="true"
                    />
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="pt-3 mt-3 border-t border-[#D4AF37]/20 space-y-2 shrink-0">
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                openDrawer();
              }}
              data-testid="drawer-cart-button"
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg btn-gold-outline text-xs font-bold uppercase tracking-wider flex items-center justify-between gap-2 cursor-pointer"
            >
              <span className="inline-flex items-center gap-2 min-w-0">
                <ShoppingBag className="w-4 h-4 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span className="truncate">View Scent Bag</span>
              </span>
              <span className="px-2 py-0.5 rounded-lg bg-[#240710] border border-[#D4AF37]/35 text-[#F6E3B4] lining-nums shrink-0">
                {totalItems}
              </span>
            </button>

            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
                onOpenOrder();
              }}
              className="w-full min-h-[44px] py-2.5 px-4 rounded-lg text-xs font-bold uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2 cursor-pointer"
            >
              <Sparkle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span className="truncate">Pre-Order {DROP_CONFIG.dropNumber}</span>
            </button>
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
