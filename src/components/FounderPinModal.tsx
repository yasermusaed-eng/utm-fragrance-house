import React, { useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AlertCircle, Lock, ShieldCheck, X } from 'lucide-react';

interface FounderPinModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: () => void;
}

const CORRECT_PIN = '1020';

export const FounderPinModal: React.FC<FounderPinModalProps> = ({
  isOpen,
  onClose,
  onSuccess,
}) => {
  const [pin, setPin] = useState('');
  const [error, setError] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleOpenChange = (open: boolean) => {
    if (!open) {
      setPin('');
      setError(false);
      onClose();
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (pin.trim() === CORRECT_PIN) {
      setPin('');
      setError(false);
      onSuccess();
      onClose();
    } else {
      setError(true);
      setPin('');
      inputRef.current?.focus();
    }
  };

  return (
    <Dialog.Root open={isOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070103]/82 backdrop-blur-[4px]" />
        <Dialog.Content
          onOpenAutoFocus={(e) => {
            e.preventDefault();
            inputRef.current?.focus();
          }}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-3xl glass-modal border border-[#D4AF37]/40 p-6 sm:p-8 shadow-[0_24px_70px_rgba(0,0,0,0.85)] focus:outline-none"
        >
          <Dialog.Close asChild>
            <button
              type="button"
              aria-label="Close founder access dialog"
              className="absolute top-3.5 right-3.5 w-11 h-11 flex items-center justify-center text-[#B8A79A] hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" aria-hidden="true" />
            </button>
          </Dialog.Close>

          <div className="mx-auto mb-4 w-12 h-12 rounded-2xl bg-[#D4AF37]/15 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4]">
            <Lock className="w-5 h-5" aria-hidden="true" />
          </div>

          <Dialog.Title className="font-cinzel text-xl font-bold text-[#F6E3B4] text-center tracking-wide">
            Founder Vault Access
          </Dialog.Title>
          <Dialog.Description className="mt-1.5 text-xs sm:text-sm text-[#D8C7B8] text-center leading-relaxed">
            Enter the operations PIN to manage Drop 01 allocations and stock.
          </Dialog.Description>

          <form onSubmit={handleSubmit} className="mt-6 space-y-4">
            <div>
              <label htmlFor="founder-pin-input" className="sr-only">
                Operations PIN
              </label>
              <input
                id="founder-pin-input"
                ref={inputRef}
                type="password"
                inputMode="numeric"
                autoComplete="one-time-code"
                maxLength={8}
                value={pin}
                onChange={(e) => {
                  setPin(e.target.value);
                  if (error) setError(false);
                }}
                placeholder="••••"
                aria-invalid={error}
                className={`w-full min-h-[48px] bg-[#1e060d] border ${
                  error
                    ? 'border-rose-500 shadow-[0_0_15px_rgba(244,63,94,0.3)]'
                    : 'border-[#D4AF37]/40 focus:border-[#F6E3B4]'
                } rounded-2xl py-3 px-4 text-center font-mono text-2xl tracking-[0.5em] text-white focus:outline-none transition-colors placeholder-[#B8A79A]/60 placeholder:opacity-100`}
              />
            </div>

            {error && (
              <div
                role="alert"
                className="flex items-center justify-center gap-2 text-xs font-medium text-rose-300 bg-rose-950/50 border border-rose-500/30 rounded-xl py-2.5 px-3"
              >
                <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>Incorrect PIN. Please check and try again.</span>
              </div>
            )}

            <button
              type="submit"
              className="btn-gold-primary w-full min-h-[44px] rounded-xl text-sm font-bold flex items-center justify-center gap-2"
            >
              <ShieldCheck className="w-4 h-4" aria-hidden="true" />
              <span>Unlock Dashboard</span>
            </button>
          </form>

          <p className="mt-5 text-center text-xs text-[#B8A79A]">
            Confidential NUZA Fragrance House Operations
          </p>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
