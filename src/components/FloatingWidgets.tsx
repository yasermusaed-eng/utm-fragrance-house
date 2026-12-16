import React, { useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { X } from '@phosphor-icons/react';
import { useOverlayLock } from '../utils/overlayManager';

const COOKIE_PREF_KEY = 'nuza_cookie_preferences_v1';

interface FloatingWidgetsProps {
  cookieDialogOpen: boolean;
  onCookieDialogOpenChange: (open: boolean) => void;
}

export const FloatingWidgets: React.FC<FloatingWidgetsProps> = React.memo(
  ({ cookieDialogOpen, onCookieDialogOpenChange }) => {
    const [analyticsEnabled, setAnalyticsEnabled] = useState<boolean>(() => {
      if (typeof window === 'undefined') return false;
      try {
        const raw = localStorage.getItem(COOKIE_PREF_KEY);
        if (!raw) return false;
        return Boolean((JSON.parse(raw) as { analytics?: boolean }).analytics);
      } catch {
        return false;
      }
    });

    useOverlayLock(cookieDialogOpen, 'cookie-preferences-modal');

    const handleSaveCookies = () => {
      try {
        localStorage.setItem(
          COOKIE_PREF_KEY,
          JSON.stringify({ essential: true, analytics: analyticsEnabled })
        );
      } catch {
        // Ignore storage quota errors cleanly
      }
      onCookieDialogOpenChange(false);
    };

    return (
      <div className="editorial-scope no-print">
        {/* Cookie Preferences Accessible Modal (triggered from Footer) */}
        <Dialog.Root open={cookieDialogOpen} onOpenChange={onCookieDialogOpenChange}>
          <Dialog.Portal>
            <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--obsidian)]/40" />
            <Dialog.Content
              data-testid="cookie-preferences-dialog"
              className="editorial-scope fixed left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 z-50 w-[min(92vw,440px)] bg-[var(--white)] text-[var(--obsidian)] border border-[var(--line)] p-6 sm:p-7 focus:outline-none"
            >
              <div className="flex items-start justify-between gap-3 pb-4 mb-4 border-b border-[var(--line)]">
                <div>
                  <Dialog.Title className="editorial-h3 uppercase font-bold tracking-[0.08em] text-[var(--obsidian)]">
                    Cookie Preferences
                  </Dialog.Title>
                  <Dialog.Description className="editorial-small text-[var(--muted)] mt-1">
                    Manage browser storage preferences for NUZA Fragrance House.
                  </Dialog.Description>
                </div>
                <Dialog.Close asChild>
                  <button
                    type="button"
                    aria-label="Close cookie preferences"
                    className="w-10 h-10 inline-flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] cursor-pointer shrink-0"
                  >
                    <X className="w-5 h-5" aria-hidden="true" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="space-y-4 mb-6">
                <div className="p-3.5 bg-[var(--cream)] border border-[var(--line)] flex items-center justify-between gap-4">
                  <div>
                    <p className="editorial-label text-[11px] text-[var(--obsidian)]">
                      Essential Cart Storage
                    </p>
                    <p className="editorial-small text-xs text-[var(--muted)] mt-0.5">
                      Required for scent bag persistence and checkout flow.
                    </p>
                  </div>
                  <span className="editorial-label text-[10px] text-[var(--burgundy)] shrink-0">
                    Always On
                  </span>
                </div>

                <label className="p-3.5 bg-[var(--white)] border border-[var(--line)] flex items-center justify-between gap-4 cursor-pointer">
                  <div>
                    <span className="editorial-label text-[11px] text-[var(--obsidian)] block">
                      Experience Preferences
                    </span>
                    <span className="editorial-small text-xs text-[var(--muted)] block mt-0.5">
                      Remembers preferred scent family filters on revisit.
                    </span>
                  </div>
                  <input
                    type="checkbox"
                    checked={analyticsEnabled}
                    onChange={(e) => setAnalyticsEnabled(e.target.checked)}
                    className="w-5 h-5 shrink-0 cursor-pointer"
                  />
                </label>
              </div>

              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <button
                  type="button"
                  onClick={() => {
                    setAnalyticsEnabled(true);
                    handleSaveCookies();
                  }}
                  className="editorial-btn editorial-btn-primary flex-1"
                >
                  Save &amp; Accept All
                </button>
                <button
                  type="button"
                  onClick={handleSaveCookies}
                  className="editorial-text-link px-3"
                >
                  Save Selection
                </button>
              </div>
            </Dialog.Content>
          </Dialog.Portal>
        </Dialog.Root>
      </div>
    );
  }
);
