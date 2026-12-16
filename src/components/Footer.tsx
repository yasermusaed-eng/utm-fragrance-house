import React, { useState } from 'react';
import {
  ArrowRight,
  InstagramLogo,
  QrCode,
  ShieldCheck,
  Wallet,
  WhatsappLogo,
  type Icon,
} from '@phosphor-icons/react';
import { BrandEmblem } from './BrandEmblem';
import { LINEUP_TIERS_WITH_OIL } from '../config/fragranceConfig';
import { PAYMENT_METHOD_LABEL } from '../config/pricing';

interface FooterProps {
  onOpenCookiePreferences: () => void;
}

const PAYMENT_BADGES: Array<{ id: string; label: string; IconComponent: Icon }> = [
  { id: 'qr', label: PAYMENT_METHOD_LABEL.toUpperCase(), IconComponent: QrCode },
  { id: 'ewallet', label: 'TNG EWALLET', IconComponent: Wallet },
  { id: 'cashless', label: 'CASHLESS PICKUP', IconComponent: ShieldCheck },
];

export const Footer: React.FC<FooterProps> = React.memo(({ onOpenCookiePreferences }) => {
  const [email, setEmail] = useState('');
  const [preparedDispatchEmail, setPreparedDispatchEmail] = useState<string | null>(null);

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = email.trim();
    if (!trimmed) return;
    const waText = encodeURIComponent(
      `Hi NUZA Fragrance House, please add my email (${trimmed}) to Drop restock alerts.`
    );
    window.open(`https://wa.me/601140097486?text=${waText}`, '_blank', 'noopener,noreferrer');
    setPreparedDispatchEmail(trimmed);
    setEmail('');
  };

  return (
    <footer
      data-testid="global-footer"
      className="editorial-scope bg-[var(--cream)] text-[var(--obsidian)] border-t border-[var(--line)] pt-12 sm:pt-14 pb-[calc(7.5rem+env(safe-area-inset-bottom))] md:pb-24"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
        {/* 1. Top Row: Brand Lockup & WhatsApp Alerts / Community Channels (no main nav repeat) */}
        <div
          data-testid="footer-top-row"
          className="pb-10 border-b border-[var(--line)] grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start lg:items-end"
        >
          <div className="lg:col-span-5 space-y-3">
            <div className="flex items-center gap-3.5">
              <BrandEmblem
                alt="NUZA Fragrance House"
                loading="lazy"
                size={52}
                className="h-[52px] w-auto"
              />
              <div className="translate-y-[8px]">
                <span className="editorial-heading text-base font-bold tracking-[0.2em] uppercase text-[var(--obsidian)] block">
                  NUZA FRAGRANCE HOUSE
                </span>
                <span className="editorial-label text-xs text-[var(--burgundy)] block mt-0.5">
                  Johor Bahru · Malaysia
                </span>
              </div>
            </div>
            <p className="editorial-small text-sm text-[var(--muted)] max-w-sm leading-relaxed">
              Independent fine fragrance compounders at UTM ({LINEUP_TIERS_WITH_OIL}).
            </p>
          </div>

          <div className="lg:col-span-4 w-full max-w-md">
            <label htmlFor="footer-newsletter-email" className="editorial-label text-xs text-[var(--burgundy)] block mb-2">
              WhatsApp Drop Alerts
            </label>
            <form onSubmit={handleSubscribe} className="flex flex-col sm:flex-row sm:items-end gap-3">
              <input
                id="footer-newsletter-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter email for restock alerts"
                data-testid="footer-newsletter-input"
                className="flex-1 min-h-[44px] px-0 py-2 bg-transparent text-[var(--obsidian)] placeholder:text-[var(--muted)] border-0 border-b border-[var(--line)] focus:border-[var(--obsidian)] text-sm"
              />
              <button
                type="submit"
                data-testid="footer-subscribe-button"
                className="editorial-text-link shrink-0 !text-[var(--obsidian)]"
              >
                <span>Request Alerts</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            </form>
            {preparedDispatchEmail && (
              <p
                role="status"
                data-testid="footer-subscribe-status"
                className="editorial-small text-xs text-[var(--burgundy)] mt-2"
              >
                Drafted alert message for {preparedDispatchEmail} — send in WhatsApp.
              </p>
            )}
          </div>

          <div className="lg:col-span-3 flex flex-col items-start lg:items-end gap-3">
            <span className="editorial-label text-xs text-[var(--obsidian)]">
              Direct Channels
            </span>
            <div className="flex flex-wrap items-center gap-2.5">
              <a
                href="https://instagram.com/nuzafh"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUZA Fragrance House on Instagram"
                className="w-11 h-11 border border-[var(--line)] text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--cream)] hover:border-[var(--obsidian)] inline-flex items-center justify-center transition-colors"
              >
                <InstagramLogo className="w-5 h-5" aria-hidden="true" />
              </a>
              <a
                href="https://wa.me/601140097486"
                target="_blank"
                rel="noopener noreferrer"
                aria-label="NUZA Fragrance House on WhatsApp"
                className="w-11 h-11 border border-[var(--line)] text-[var(--obsidian)] hover:bg-[var(--obsidian)] hover:text-[var(--cream)] hover:border-[var(--obsidian)] inline-flex items-center justify-center transition-colors"
              >
                <WhatsappLogo className="w-5 h-5" aria-hidden="true" />
              </a>
              <a
                href="https://chat.whatsapp.com/LEKvUz1JPeC3hlmNBKosi3"
                target="_blank"
                rel="noopener noreferrer"
                className="editorial-text-link text-xs"
              >
                VIP WhatsApp Group
              </a>
            </div>
          </div>
        </div>

        {/* 2. Concise Bottom Bar: Copyright, Cookies & Cashless Badges */}
        <div className="pt-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="space-y-2">
            <p className="editorial-small text-sm text-[var(--muted)] leading-relaxed max-w-xl">
              © 2026 NUZA Fragrance House. All Rights Reserved. Independent student compounders; not affiliated with designer trademark holders.
            </p>
            <div className="flex flex-wrap items-center gap-5">
              <a
                href="https://wa.me/601140097486?text=Hi%20NUZA%20Fragrance%20House%2C%20I%20would%20like%20help%20with%20an%20order."
                target="_blank"
                rel="noopener noreferrer"
                data-testid="footer-chat-link"
                className="editorial-text-link !min-h-[44px] text-xs text-[var(--muted)]"
              >
                Chat with us
              </a>
              <button
                type="button"
                onClick={onOpenCookiePreferences}
                data-testid="footer-cookie-button"
                className="editorial-text-link !min-h-[44px] text-xs text-[var(--muted)]"
              >
                Cookie Preferences
              </button>
              <button
                type="button"
                onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
                className="editorial-text-link !min-h-[44px] text-xs text-[var(--muted)]"
              >
                Back to Top
              </button>
            </div>
          </div>

          <div
            data-testid="footer-payment-badges"
            aria-label="Accepted cashless payment methods"
            className="flex flex-wrap lg:justify-end gap-2"
          >
            {PAYMENT_BADGES.map(({ id, label, IconComponent }) => (
              <div
                key={id}
                role="img"
                data-testid={`payment-badge-${id}`}
                aria-label={label}
                className="h-9 px-3 bg-[var(--white)] border border-[var(--line)] inline-flex items-center justify-center gap-1.5 text-[var(--obsidian)]"
              >
                <IconComponent
                  weight="regular"
                  className="w-4 h-4 text-[var(--burgundy)] shrink-0"
                  aria-hidden="true"
                />
                <span className="text-xs font-semibold tracking-[0.08em] uppercase text-[var(--obsidian)] whitespace-nowrap">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
});
