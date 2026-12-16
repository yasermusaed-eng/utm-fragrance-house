import React, { useEffect, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { X } from '@phosphor-icons/react';
import { useOverlayLock } from '../../utils/overlayManager';
import { EDITORIAL_DRAWER_TRANSITION, EDITORIAL_OVERLAY_TRANSITION } from './motion';

function useIsDesktopDrawer(): boolean {
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    return window.matchMedia('(min-width: 768px)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return;
    }
    const mq = window.matchMedia('(min-width: 768px)');
    const onChange = () => setIsDesktop(mq.matches);
    onChange();
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return isDesktop;
}

interface EditorialDrawerProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  lockId: string;
  side?: 'left' | 'right';
  /** When true on right-side drawers, morphs into a max-90vh bottom sheet below 768px. */
  mobileBottomSheet?: boolean;
  testId?: string;
  title: React.ReactNode;
  description?: string;
  headerLeft?: React.ReactNode;
  closeLabel?: string;
  closeTestId?: string;
  widthClass?: string;
  footer?: React.ReactNode;
  children: React.ReactNode;
}

/**
 * Shared sitewide slide-over drawer enforcing --white surface, --line hairlines,
 * 40% obsidian overlay, 0px square geometry, reference-counted scroll lock,
 * focus trap, Escape dismissal, and responsive mobile bottom-sheet support.
 */
export const EditorialDrawer: React.FC<EditorialDrawerProps> = ({
  open,
  onOpenChange,
  lockId,
  side = 'right',
  mobileBottomSheet = side === 'right',
  testId,
  title,
  description,
  headerLeft,
  closeLabel = 'Close drawer',
  closeTestId,
  widthClass = 'w-full md:w-[480px]',
  footer,
  children,
}) => {
  useOverlayLock(open, lockId);
  const isDesktop = useIsDesktopDrawer();

  const isLeft = side === 'left';
  const useBottomSheet = mobileBottomSheet && !isDesktop;

  const initialPos = useBottomSheet
    ? { y: '100%', x: 0 }
    : { x: isLeft ? '-100%' : '100%', y: 0 };

  const targetPos = { x: 0, y: 0 };

  const layoutClass = useBottomSheet
    ? 'inset-x-0 bottom-0 top-auto w-full max-h-[90vh] max-h-[90dvh] pb-[env(safe-area-inset-bottom)] border-t'
    : `inset-y-0 ${isLeft ? 'left-0 border-r' : 'right-0 border-l'} h-dvh ${widthClass}`;

  return (
    <Dialog.Root open={open} onOpenChange={onOpenChange}>
      {open && (
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={EDITORIAL_OVERLAY_TRANSITION}
              data-testid={testId ? `${testId}-overlay` : undefined}
              className="fixed inset-0 z-50 bg-[var(--obsidian)]/40"
            />
          </Dialog.Overlay>
          <Dialog.Content asChild>
            <motion.div
              initial={initialPos}
              animate={targetPos}
              transition={EDITORIAL_DRAWER_TRANSITION}
              data-testid={testId}
              className={`editorial-scope fixed ${layoutClass} z-50 bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] flex flex-col justify-between focus:outline-none overflow-hidden rounded-none`}
            >
              {/* Header */}
              <div className="min-h-[60px] px-5 py-3.5 border-b border-[var(--line)] bg-[var(--white)] flex items-center justify-between gap-3 shrink-0">
                <div className="flex items-center gap-3 min-w-0">
                  {headerLeft}
                  <div className={`min-w-0 ${headerLeft ? 'translate-y-[6.5px]' : ''}`}>
                    <Dialog.Title className="editorial-heading text-xs sm:text-sm font-semibold uppercase tracking-[0.16em] text-[var(--obsidian)] truncate">
                      {title}
                    </Dialog.Title>
                    {description ? (
                      <Dialog.Description className="text-xs font-normal text-[var(--muted)] mt-0.5 truncate">
                        {description}
                      </Dialog.Description>
                    ) : (
                      <Dialog.Description className="sr-only">
                        Navigation and detail panel
                      </Dialog.Description>
                    )}
                  </div>
                </div>

                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label={closeLabel}
                    data-testid={closeTestId}
                    className="w-11 h-11 inline-flex items-center justify-center bg-transparent text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer shrink-0 rounded-none"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              {/* Scrollable Body */}
              <div className="flex-1 min-h-0 overflow-y-auto overscroll-contain">
                {children}
              </div>

              {/* Sticky Drawer Footer */}
              {footer && (
                <div className="border-t border-[var(--line)] bg-[var(--cream)] shrink-0">
                  {footer}
                </div>
              )}
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
};
