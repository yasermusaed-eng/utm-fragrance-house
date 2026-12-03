import React from 'react';
import { InstagramLogo, MapPin, Phone, Sparkle } from '@phosphor-icons/react';
import {
  DROP_CONFIG,
  INTENSE_OIL_PERCENT,
  LINEUP_TIERS_LABEL,
  SIGNATURE_OIL_PERCENT,
  WHATSAPP_ORDER_PHONE,
  formatRM,
} from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';
import { usePublicStock } from '../context/StockContext';
import { WhatsAppIcon } from './WhatsAppIcon';

interface ContactPageProps {
  onOpenOrder: () => void;
}

export const ContactPage: React.FC<ContactPageProps> = React.memo(({ onOpenOrder }) => {
  const { stockBySize } = usePublicStock();
  const s30 = stockBySize['30ml'];
  const s50 = stockBySize['50ml'];
  const directWhatsappUrl = `https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodeURIComponent(
    `Hi NUZA Fragrance House! I have a question about ${DROP_CONFIG.dropNumber} before placing my order.`
  )}`;

  return (
    <section id="contact" className="surface-section py-10 sm:py-14">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
      {/* Direct Drop Inquiry Card */}
      <div className="surface-panel rounded-[10px] p-6 sm:p-8 text-left space-y-4">
        <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#240710] border border-[#D4AF37]/35 text-xs font-bold uppercase tracking-[0.12em] text-[#F6E3B4] lining-nums">
          <span>
            30ml: {s30.left <= 0 ? 'Sold out' : `${s30.left} of ${s30.total} left`} · 50ml:{' '}
            {s50.left <= 0 ? 'Sold out' : `${s50.left} of ${s50.total} left`}
          </span>
        </div>

        <h2 className="font-cinzel text-fluid-h2 font-bold text-white">
          Order or Ask on WhatsApp
        </h2>

        <p className="text-sm sm:text-base text-[#E2D4C6] leading-relaxed lining-nums">
          Available in <strong className="text-[#F6E3B4]">{LINEUP_TIERS_LABEL}</strong>{' '}
          <span className="text-xs sm:text-sm text-[#B8A79A]">({SIGNATURE_OIL_PERCENT}% &amp; {INTENSE_OIL_PERCENT}% oil)</span>{' '}
          from {formatRM(MIN_BOTTLE_PRICE)}. Smell-test at collection with {formatRM(0)} pickup at Arked Meranti, PSZ Library, or Melawis Apartment (Taman U).
        </p>

        <div className="pt-2 flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <a
            href={directWhatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn-gold-primary tactile-press px-6 py-3 rounded-lg text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2"
          >
            <WhatsAppIcon className="w-4 h-4" />
            <span>Ask on WhatsApp (+60 11-4009 7486)</span>
          </a>

          <button
            type="button"
            onClick={onOpenOrder}
            className="btn-gold-outline tactile-press px-6 py-3 rounded-lg text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkle className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
          </button>
        </div>
      </div>

      {/* Direct Channels & Campus Address */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-left">
        <a
          href={`https://wa.me/${WHATSAPP_ORDER_PHONE}`}
          target="_blank"
          rel="noopener noreferrer"
          className="surface-panel surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
            <Phone className="w-4 h-4" aria-hidden="true" />
            <span>Founder Direct WhatsApp</span>
          </div>
          <span className="text-sm font-bold text-[#F6E3B4] lining-nums">
            +60 11-4009 7486
          </span>
        </a>

        <a
          href="https://chat.whatsapp.com/LEKvUz1JPeC3hlmNBKosi3"
          target="_blank"
          rel="noopener noreferrer"
          className="surface-panel surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-emerald-300">
            <WhatsAppIcon className="w-4 h-4" />
            <span>Official WhatsApp Community</span>
          </div>
          <span className="text-sm font-bold text-white">
            WhatsApp VIP Channel
          </span>
        </a>

        <a
          href="https://www.instagram.com/utm.fragrance?vrfl=M2lzYzV2MGs5dmxk&utm_source=qr"
          target="_blank"
          rel="noopener noreferrer"
          className="surface-panel surface-panel-hover rounded-[10px] p-5 flex flex-col justify-between gap-2"
        >
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-[#D4AF37]">
            <InstagramLogo className="w-4 h-4" aria-hidden="true" />
            <span>Instagram</span>
          </div>
          <span className="text-sm font-bold text-[#F6E3B4]">
            @utm.fragrance
          </span>
        </a>
      </div>

      <div className="surface-panel rounded-[10px] p-5 flex items-start gap-3 text-left text-xs text-[#D8C7B8]">
        <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
        <div>
          <span className="text-[#F6E3B4] font-bold uppercase tracking-wider block mb-0.5">
            Campus Fulfillment
          </span>
          <span>Universiti Teknologi Malaysia (UTM), 81310 Skudai, Johor</span>
        </div>
      </div>
      </div>
    </section>
  );
});
