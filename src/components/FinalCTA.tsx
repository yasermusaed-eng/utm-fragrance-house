import React from 'react';
import { Sparkles } from 'lucide-react';
import { DROP_CONFIG, OIL_CONCENTRATION_LABEL, WHATSAPP_ORDER_PHONE, formatRM } from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';
import { WhatsAppIcon } from './WhatsAppIcon';
import { useInViewReveal } from '../hooks/useInViewReveal';

interface FinalCTAProps {
  onOpenOrder: () => void;
}

export const FinalCTA: React.FC<FinalCTAProps> = React.memo(({ onOpenOrder }) => {
  const { ref: cardRevealRef, isVisible } = useInViewReveal<HTMLDivElement>({ amount: 0.2 });
  const remaining = Math.max(0, DROP_CONFIG.maxBottles - DROP_CONFIG.claimedBottles);
  const directWhatsappUrl = `https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodeURIComponent(
    `Hi NUZA Fragrance House! I have a question about ${DROP_CONFIG.dropNumber} before placing my order.`
  )}`;

  return (
    <section aria-label="Final Call to Action" className="py-16 sm:py-24 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div
        ref={cardRevealRef}
        className={`glass-panel glass-panel-hover relative overflow-hidden rounded-3xl border border-[#D4AF37]/45 p-8 sm:p-12 text-center shadow-2xl transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${
          isVisible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-5'
        }`}
      >
        <div
          className="absolute -top-14 left-1/2 -translate-x-1/2 w-[680px] h-[340px] bg-[radial-gradient(ellipse_at_50%_46%,rgba(212,175,55,0.14)_0%,rgba(212,175,55,0.05)_46%,transparent_74%)] pointer-events-none"
          aria-hidden="true"
        />

        <div className="relative z-10 max-w-2xl mx-auto space-y-5">
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#160408]/85 border border-[#D4AF37]/40 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6E3B4] lining-nums">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" aria-hidden="true" />
            <span>{remaining} of {DROP_CONFIG.maxBottles} Drop 01 Slots Remaining</span>
          </div>

          <h2 className="font-cinzel text-fluid-h2 font-bold text-white">
            Claim Your Numbered Bottle Today
          </h2>

          <p className="text-sm sm:text-base text-[#E2D4C6] leading-relaxed lining-nums">
            Freshly compounded at <strong className="text-[#F6E3B4]">{OIL_CONCENTRATION_LABEL}</strong> from {formatRM(MIN_BOTTLE_PRICE)}. Inspect on the spot with {formatRM(0)} pickup at Arked Meranti, PSZ Library, or Melawis Apartment (Taman U).
          </p>

          <div className="pt-3 flex flex-col sm:flex-row items-center justify-center gap-3 sm:gap-4">
            <button
              type="button"
              onClick={onOpenOrder}
              className="btn-gold-primary gold-shimmer w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2.5 cursor-pointer"
            >
              <Sparkles className="w-4 h-4" aria-hidden="true" />
              <span>Pre-Order {DROP_CONFIG.dropNumber}</span>
            </button>

            <a
              href={directWhatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-gold-outline w-full sm:w-auto px-8 py-3.5 rounded-xl text-xs sm:text-sm uppercase tracking-wider flex items-center justify-center gap-2"
            >
              <WhatsAppIcon className="w-4 h-4 text-[#D4AF37]" />
              <span>Ask on WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
});
