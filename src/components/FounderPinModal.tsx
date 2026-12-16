import React, { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { motion } from 'framer-motion';
import { DownloadSimple, Lock, ShieldCheck, WarningCircle, X } from '@phosphor-icons/react';
import { downloadOrdersBackupJson, getStoredOrders } from '../utils/orderTracker';
import { useOverlayLock } from '../utils/overlayManager';
import { EDITORIAL_FADE_TRANSITION, EDITORIAL_OVERLAY_TRANSITION } from './editorial/motion';
import {
  type DashboardSheetsPayload,
  fetchDashboardFromSheets,
  isSheetsConfigured,
  setFounderSessionToken,
} from '../utils/sheetsApi';

interface FounderPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (initialSheetData: DashboardSheetsPayload | null) => void;
}

export const FounderPinModal: React.FC<FounderPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [token, setToken] = useState('');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [statusNotice, setStatusNotice] = useState<string | null>(null);
  const [isVerifying, setIsVerifying] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useOverlayLock(isOpen, 'founder-pin-modal');

  const sheetsConfigured = isSheetsConfigured();
  const localOrdersCount = isOpen && !sheetsConfigured ? getStoredOrders().length : 0;

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setToken('');
      setErrorMsg(null);
      setStatusNotice(null);
      setIsVerifying(false);
      onClose();
    }
  };

  const handleExportLocalJson = () => {
    const count = downloadOrdersBackupJson();
    setStatusNotice(`Downloaded JSON backup (${count} stored order${count === 1 ? '' : 's'}).`);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetsConfigured || isVerifying) return;

    const trimmed = token.trim();
    if (!trimmed) {
      setErrorMsg('Please enter your Founder Dashboard token.');
      inputRef.current?.focus();
      return;
    }

    setIsVerifying(true);
    setErrorMsg(null);
    setStatusNotice(null);

    const res = await fetchDashboardFromSheets(trimmed);
    setIsVerifying(false);

    if (res.ok) {
      setFounderSessionToken(trimmed);
      setToken('');
      setErrorMsg(null);
      onSuccess(res);
      onClose();
      return;
    }

    setErrorMsg(
      res.unauthorized
        ? 'Invalid founder token. Check DASHBOARD_TOKEN in Apps Script Properties.'
        : res.error || 'Could not reach Google Sheets web app. Check your connection and try again.'
    );
    inputRef.current?.focus();
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      {isOpen && (
        <Dialog.Portal>
          <Dialog.Overlay asChild>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={EDITORIAL_OVERLAY_TRANSITION}
              className="fixed inset-0 z-50 bg-[var(--obsidian)]/40"
            />
          </Dialog.Overlay>
          <Dialog.Content
            asChild
            onOpenAutoFocus={(e) => {
              e.preventDefault();
              inputRef.current?.focus();
            }}
          >
            <motion.div
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              transition={EDITORIAL_FADE_TRANSITION}
              data-testid="founder-pin-modal"
              className="editorial-scope fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 bg-[var(--white)] text-[var(--obsidian)] border border-[var(--line)] p-6 sm:p-8 focus:outline-none"
            >
              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close founder access dialog"
                  className="absolute top-3.5 right-3.5 w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </Dialog.Close>

              <div className="mx-auto mb-4 w-12 h-12 bg-[var(--cream)] border border-[var(--line)] flex items-center justify-center text-[var(--burgundy)]">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>

              <Dialog.Title className="editorial-heading text-xl font-semibold uppercase tracking-[0.08em] text-[var(--obsidian)] text-center">
                Founder Vault Access
              </Dialog.Title>

              {sheetsConfigured ? (
                <>
                  <Dialog.Description className="mt-2 text-xs sm:text-sm text-[var(--muted)] text-center leading-relaxed">
                    Enter your Apps Script dashboard token to manage live Drop 01 orders and stock.
                  </Dialog.Description>

                  <form onSubmit={handleSubmit} className="mt-6 space-y-5">
                    <div className="editorial-float-field">
                      <input
                        id="founder-token-input"
                        data-testid="founder-token-input"
                        ref={inputRef}
                        type="password"
                        autoComplete="current-password"
                        maxLength={256}
                        value={token}
                        onChange={(e) => {
                          setToken(e.target.value);
                          if (errorMsg) setErrorMsg(null);
                        }}
                        placeholder="Enter founder token"
                        aria-invalid={Boolean(errorMsg)}
                        className="editorial-float-input font-mono text-sm"
                      />
                      <label htmlFor="founder-token-input" className="editorial-float-label">
                        Founder Dashboard Token
                      </label>
                    </div>

                    {errorMsg && (
                      <div
                        role="alert"
                        data-testid="founder-token-error"
                        className="flex items-start gap-2 text-xs font-medium text-[var(--burgundy)] bg-[var(--cream)] border border-[var(--burgundy)] py-2.5 px-3"
                      >
                        <WarningCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                        <span>{errorMsg}</span>
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={isVerifying}
                      data-testid="founder-unlock-button"
                      className="editorial-btn editorial-btn-primary w-full"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>{isVerifying ? 'Verifying with Google Sheets...' : 'Unlock Dashboard'}</span>
                    </button>
                  </form>
                </>
              ) : (
                <>
                  <Dialog.Description className="mt-2 text-xs sm:text-sm text-[var(--muted)] text-center leading-relaxed">
                    Google Sheets isn&apos;t connected yet. Orders are saved only in this browser, so export a backup regularly.
                  </Dialog.Description>

                  <div className="mt-5 space-y-3">
                    <div className="bg-[var(--cream)] border border-[var(--line)] px-3.5 py-2.5 text-xs text-[var(--obsidian)]">
                      Browser orders currently stored here:{' '}
                      <strong className="text-[var(--burgundy)] lining-nums">{localOrdersCount}</strong>
                    </div>

                    {statusNotice && (
                      <div
                        role="status"
                        className="text-xs text-[var(--obsidian)] bg-[var(--cream)] border border-[var(--obsidian)] py-2 px-3"
                      >
                        {statusNotice}
                      </div>
                    )}

                    <button
                      type="button"
                      onClick={handleExportLocalJson}
                      data-testid="founder-pin-export-json"
                      className="editorial-btn editorial-btn-primary w-full"
                    >
                      <DownloadSimple className="w-4 h-4" aria-hidden="true" />
                      <span>Export Stored Orders (JSON)</span>
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        onSuccess(null);
                        onClose();
                      }}
                      data-testid="founder-open-local-dashboard"
                      className="editorial-btn editorial-btn-secondary w-full"
                    >
                      <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                      <span>Open Browser-Only Dashboard</span>
                    </button>
                  </div>
                </>
              )}

              <p className="mt-5 text-center text-xs text-[var(--muted)]">
                {sheetsConfigured
                  ? 'Token stored for this browser tab only (sessionStorage).'
                  : 'Follow SETUP-SHEETS.md to enable server-verified access.'}
              </p>
            </motion.div>
          </Dialog.Content>
        </Dialog.Portal>
      )}
    </Dialog.Root>
  );
};
