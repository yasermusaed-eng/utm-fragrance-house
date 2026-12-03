import React from 'react';
import { ArrowRight, MapPin, Phone, ShieldCheck } from '@phosphor-icons/react';
import { WHATSAPP_ORDER_PHONE, formatRM } from '../config/fragranceConfig';

interface TrustStripSectionProps {
  onOpenDelivery: () => void;
}

export const TrustStripSection: React.FC<TrustStripSectionProps> = React.memo(({ onOpenDelivery }) => {
  return (
    <section
      id="trust"
      aria-label="Delivery, payment, and contact summary"
      className="surface-section py-8 sm:py-10 border-b border-[#D4AF37]/15"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="surface-panel rounded-[10px] overflow-hidden">
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-[#D4AF37]/18 text-left">
          {/* Delivery */}
          <div className="p-5 flex items-start gap-3">
            <MapPin className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-xs font-semibold text-[#F6E3B4]">
                Campus Pickup ({formatRM(0)})
              </h2>
              <p className="text-xs sm:text-sm text-[#D8C7B8] mt-1 leading-relaxed">
                Arked Meranti, PSZ Library &amp; Melawis Apartment (Taman U).
              </p>
            </div>
          </div>

          {/* Payment */}
          <div className="p-5 flex items-start gap-3">
            <ShieldCheck className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-xs font-semibold text-[#F6E3B4]">
                QR Payment Only
              </h2>
              <p className="text-xs sm:text-sm text-[#D8C7B8] mt-1 leading-relaxed">
                Payment is by DuitNow QR only. Instant transfer from any Malaysian bank or eWallet.
              </p>
            </div>
          </div>

          {/* Contact */}
          <div className="p-5 flex items-start gap-3">
            <Phone className="w-4 h-4 text-[#D4AF37] shrink-0 mt-1" aria-hidden="true" />
            <div className="min-w-0">
              <h2 className="text-xs font-semibold text-[#F6E3B4]">
                WhatsApp Support
              </h2>
              <a
                href={`https://wa.me/${WHATSAPP_ORDER_PHONE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs sm:text-sm font-semibold text-white hover:text-[#F6E3B4] underline inline-flex items-center min-h-[44px] px-2 -mx-2 rounded-lg menu-item-interactive lining-nums"
              >
                +60 11-4009 7486
              </a>
            </div>
          </div>
        </div>

        <div className="px-5 py-2.5 border-t border-[#D4AF37]/18 flex justify-end">
          <button
            type="button"
            onClick={onOpenDelivery}
            className="min-h-[44px] px-3 py-2 rounded-lg text-xs font-semibold text-[#E2D4C6] btn-ghost inline-flex items-center gap-1.5 cursor-pointer"
          >
            <span>Pickup Hubs &amp; Policies</span>
            <ArrowRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          </button>
        </div>
      </div>
      </div>
    </section>
  );
});
