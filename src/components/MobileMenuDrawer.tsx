import React from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { Sparkles, X } from 'lucide-react';
import { DROP_CONFIG } from '../config/fragranceConfig';
import { scrollToStoreSection, type StoreSectionItem } from '../hooks/useActiveSection';

interface MobileMenuDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  navLinks: StoreSectionItem[];
  activeSection: string;
  onOpenOrder: () => void;
}

export const MobileMenuDrawer: React.FC<MobileMenuDrawerProps> = ({
  open,
  onOpenChange,
  navLinks,
  activeSection,
  onOpenOrder,
}) => {
  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/82 backdrop-blur-[4px]" />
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
              {navLinks.map((link) => {
                const isActive = activeSection === link.id;
                return (
                  <a
                    key={link.href}
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenChange(false);
                      setTimeout(() => scrollToStoreSection(link.id), 120);
                    }}
                    className={`flex items-center justify-between min-h-[48px] px-4 rounded-xl text-sm font-medium transition-colors ${
                      isActive
                        ? 'bg-[#2a070f] text-[#F6E3B4] border border-[#D4AF37]/35'
                        : 'text-[#E2D4C6] hover:text-[#F6E3B4] hover:bg-[#2a070f]'
                    }`}
                  >
                    <span>{link.label}</span>
                    <span className="text-[10px] font-mono text-[#D4AF37]">{link.index}</span>
                  </a>
                );
              })}
            </nav>
          </div>

          <div className="pt-4 border-t border-[#D4AF37]/20 space-y-3">
            <button
              type="button"
              onClick={() => {
                onOpenChange(false);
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
  );
};
