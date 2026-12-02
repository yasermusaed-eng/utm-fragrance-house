import React from 'react';
import { ArrowUp } from 'lucide-react';
import { PRODUCTS } from '../data/fragrances';
import { OIL_CONCENTRATION_LABEL, WHATSAPP_ORDER_PHONE } from '../config/fragranceConfig';
import { WhatsAppIcon } from './WhatsAppIcon';

export const Footer: React.FC = React.memo(() => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0b0103] border-t border-[#D4AF37]/25 pt-16 pb-24 md:pb-12">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        
        <div className="grid grid-cols-1 md:grid-cols-4 gap-10 pb-12 border-b border-white/10">
          
          {/* Brand Info */}
          <div className="md:col-span-2 text-left">
            <div className="flex items-center gap-3 mb-4">
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
                <picture className="block w-full h-full">
                  <source
                    type="image/avif"
                    srcSet="/logo-88.avif 88w, /logo-128.avif 128w, /logo-256.avif 256w"
                    sizes="40px"
                  />
                  <source
                    type="image/webp"
                    srcSet="/logo-88.webp 88w, /logo-128.webp 128w, /logo-256.webp 256w"
                    sizes="40px"
                  />
                  <img
                    src="/logo-128.webp"
                    onError={(e) => {
                      e.currentTarget.src = '/logo.jpg';
                    }}
                    alt="NUZA Fragrance House"
                    width={40}
                    height={40}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover rounded-full"
                  />
                </picture>
              </div>
              <div>
                <span className="font-cinzel text-base font-bold text-[#F6E3B4] block tracking-wider">
                  NUZA FRAGRANCE HOUSE
                </span>
                <span className="text-[10px] text-[#D4AF37] tracking-[0.25em] font-semibold uppercase block">
                  JOHOR BAHRU • MALAYSIA
                </span>
              </div>
            </div>

            <p className="text-xs text-[#C9B7A7] max-w-sm leading-relaxed mb-6">
              Independent fine fragrance compounders founded at Universiti Teknologi Malaysia. Dedicated to bringing high-potency ({OIL_CONCENTRATION_LABEL}) perfumes to university students at honest prices.
            </p>

            {/* Official Social Links (min 44px height) */}
            <div className="flex flex-wrap items-center gap-3">
              <a
                href="https://www.instagram.com/utm.fragrance?vrfl=M2lzYzV2MGs5dmxk&utm_source=qr"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] group flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#20060d] border border-[#D4AF37]/40 hover:border-[#F6E3B4] hover:bg-[#340b15] transition-[background-color,border-color,color] shadow-md"
                title="Instagram @utm.fragrance"
              >
                <div className="w-6 h-6 rounded-lg bg-gradient-to-tr from-[#f09433] via-[#dc2743] to-[#bc1888] flex items-center justify-center p-1 text-white shadow-sm">
                  <svg className="w-full h-full" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                  </svg>
                </div>
                <span className="text-xs font-semibold text-[#F6E3B4] group-hover:text-white transition-colors">
                  @utm.fragrance
                </span>
              </a>

              <a
                href="https://chat.whatsapp.com/LEKvUz1JPeC3hlmNBKosi3"
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] group flex items-center gap-2.5 px-4 py-2 rounded-xl bg-[#20060d] border border-[#25D366]/45 hover:border-[#25D366] hover:bg-[#0c2414] transition-[background-color,border-color,color] shadow-md"
                title="Official WhatsApp Community Channel"
              >
                <div className="w-6 h-6 rounded-lg bg-[#25D366] flex items-center justify-center text-[#140306]">
                  <WhatsAppIcon className="w-4 h-4" />
                </div>
                <span className="text-xs font-semibold text-[#25D366] group-hover:text-emerald-300 transition-colors">
                  WhatsApp VIP
                </span>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div className="text-left">
            <h3 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white mb-4">
              Navigation
            </h3>
            <ul className="space-y-0.5 text-xs text-[#C9B7A7]">
              <li>
                <a href="#scents" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  Debut Scents ({PRODUCTS.length} Formulations)
                </a>
              </li>
              <li>
                <a href="#custom-blend" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  Custom Budget Blend
                </a>
              </li>
              <li>
                <a href="#pricing" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  Bottle Pricing &amp; Spray Counts
                </a>
              </li>
              <li>
                <a href="#craft" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  {OIL_CONCENTRATION_LABEL} Standards
                </a>
              </li>
              <li>
                <a href="#pickup" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  Arked Meranti, PSZ &amp; Melawis (Taman U)
                </a>
              </li>
              <li>
                <a href="#faq" className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors">
                  Frequently Asked Questions
                </a>
              </li>
            </ul>
          </div>

          {/* Direct Contact */}
          <div className="text-left">
            <h3 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white mb-4">
              Direct Inquiries
            </h3>
            <div className="space-y-2 text-xs text-[#C9B7A7]">
              <p>Founder Direct WhatsApp:</p>
              <a
                href={`https://wa.me/${WHATSAPP_ORDER_PHONE}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#F6E3B4] hover:underline font-semibold inline-flex items-center min-h-[44px]"
              >
                +60 11-4009 7486
              </a>
              <p className="pt-2">Campus Fulfillment:</p>
              <span className="text-[#D8C7B8] block leading-relaxed">
                Universiti Teknologi Malaysia (UTM), 81310 Skudai, Johor
              </span>
            </div>
          </div>

        </div>

        {/* Bottom Bar */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8A79A]">
          <p className="text-center sm:text-left">
            © 2026 NUZA Fragrance House. All Rights Reserved. Independent student compounders; not affiliated with designer trademark holders.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="min-h-[44px] px-4 py-2 rounded-xl btn-ghost inline-flex items-center gap-1.5 text-[#D4AF37] hover:text-[#F6E3B4] cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>

      </div>
    </footer>
  );
});
