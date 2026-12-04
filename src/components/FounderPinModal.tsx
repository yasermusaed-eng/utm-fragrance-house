import React, { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { DownloadSimple, Lock, ShieldCheck, WarningCircle, X } from '@phosphor-icons/react';
import { downloadOrdersBackupJson, getStoredOrders } from '../utils/orderTracker';
import { useOverlayLock } from '../utils/overlayManager';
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
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-black/80" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-[10px] surface-modal border border-[#D4AF37]/40 p-6 sm:p-7 focus:outline-none"
        >
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Close founder access dialog"
              className="btn-ghost absolute top-3.5 right-3.5 w-11 h-11 flex items-center justify-center rounded-lg cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </Dialog.Close>

          <div className="mx-auto mb-4 w-12 h-12 rounded-lg bg-[#240710] border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <Dialog.Title className="font-cinzel text-xl font-bold text-[#F6E3B4] text-center tracking-wide">
            Founder Vault Access
          </Dialog.Title>

          {sheetsConfigured ? (
            <>
              <Dialog.Description className="mt-1.5 text-xs sm:text-sm text-[#D8C7B8] text-center leading-relaxed">
                Enter your Apps Script dashboard token to manage live Drop 01 orders and stock.
              </Dialog.Description>

              <form onSubmit={handleSubmit} className="mt-6 space-y-4">
                <div>
                  <label htmlFor="founder-token-input" className="sr-only">
                    Founder Dashboard Token
                  </label>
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
                    className={`w-full min-h-[48px] bg-[#1d050c] border ${
                      errorMsg
                        ? 'border-rose-500'
                        : 'border-[#D4AF37]/40 focus:border-[#F6E3B4]'
                    } rounded-lg py-3 px-4 text-sm font-mono text-white focus:outline-none placeholder-[#B8A79A]/60 placeholder:opacity-100`}
                  />
                </div>

                {errorMsg && (
                  <div
                    role="alert"
                    data-testid="founder-token-error"
                    className="flex items-start gap-2 text-xs font-medium text-rose-300 bg-rose-950/60 border border-rose-500/35 rounded-lg py-2.5 px-3"
                  >
                    <WarningCircle className="w-4 h-4 shrink-0 mt-0.5" aria-hidden="true" />
                    <span>{errorMsg}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isVerifying}
                  data-testid="founder-unlock-button"
                  className="btn-gold-primary w-full min-h-[44px] rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>{isVerifying ? 'Verifying with Google Sheets...' : 'Unlock Dashboard'}</span>
                </button>
              </form>
            </>
          ) : (
            <>
              <Dialog.Description className="mt-1.5 text-xs sm:text-sm text-[#D8C7B8] text-center leading-relaxed">
                Google Sheets isn&apos;t connected yet. Orders are saved only in this browser, so export a backup regularly.
              </Dialog.Description>

              <div className="mt-5 space-y-3">
                <div className="rounded-lg bg-[#1d050c] border border-[#D4AF37]/25 px-3.5 py-2.5 text-xs text-[#E8D5C4]">
                  Browser orders currently stored here:{' '}
                  <strong className="text-[#F6E3B4]">{localOrdersCount}</strong>
                </div>

                {statusNotice && (
                  <div
                    role="status"
                    className="text-xs text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 rounded-lg py-2 px-3"
                  >
                    {statusNotice}
                  </div>
                )}

                <button
                  type="button"
                  onClick={handleExportLocalJson}
                  data-testid="founder-pin-export-json"
                  className="btn-gold-primary w-full min-h-[44px] rounded-lg text-sm font-bold flex items-center justify-center gap-2 cursor-pointer"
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
                  className="btn-gold-outline w-full min-h-[44px] rounded-lg text-xs font-semibold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <ShieldCheck className="w-4 h-4" aria-hidden="true" />
                  <span>Open Browser-Only Dashboard</span>
                </button>
              </div>
            </>
          )}

          <p className="mt-5 text-center text-xs text-[#B8A79A]">
            {sheetsConfigured
              ? 'Token stored for this browser tab only (sessionStorage).'
              : 'Follow SETUP-SHEETS.md to enable server-verified access.'}
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
