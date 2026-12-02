import React from 'react';
import { ArrowUp } from '@phosphor-icons/react';
import { OIL_CONCENTRATION_LABEL } from '../config/fragranceConfig';
import { MENU_NAV_ITEMS, type PageId } from '../config/navigation';

interface FooterProps {
  onNavigatePage: (page: PageId) => void;
}

export const Footer: React.FC<FooterProps> = React.memo(({ onNavigatePage }) => {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <footer className="bg-[#0b0103] border-t border-[#D4AF37]/25 pt-10 pb-24 md:pb-10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 pb-8 border-b border-white/10">
          {/* Brand Summary */}
          <div className="md:col-span-5 text-left space-y-3">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full overflow-hidden shrink-0 border border-[#D4AF37]/35">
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
                <span className="font-cinzel text-sm font-bold text-[#F6E3B4] block tracking-wider">
                  NUZA FRAGRANCE HOUSE
                </span>
                <span className="text-xs text-[#D4AF37] tracking-[0.16em] font-semibold uppercase block">
                  JOHOR BAHRU • MALAYSIA
                </span>
              </div>
            </div>

            <p className="text-xs text-[#C9B7A7] max-w-sm leading-relaxed">
              Independent fine fragrance compounders founded at Universiti Teknologi Malaysia ({OIL_CONCENTRATION_LABEL}).
            </p>
          </div>

          {/* Exact Same 6 Navigation Links as the Menu */}
          <div className="md:col-span-7 text-left">
            <h3 className="font-cinzel text-xs font-bold uppercase tracking-widest text-white mb-3">
              Menu
            </h3>
            <ul className="grid grid-cols-2 sm:grid-cols-3 gap-x-4 gap-y-1 text-xs text-[#C9B7A7]">
              {MENU_NAV_ITEMS.map((link) => (
                <li key={link.id}>
                  <a
                    href={link.href}
                    onClick={(e) => {
                      e.preventDefault();
                      onNavigatePage(link.id);
                    }}
                    className="inline-flex items-center min-h-[44px] hover:text-[#F6E3B4] transition-colors"
                  >
                    {link.label}
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Legal Line + Back to top */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-[#B8A79A]">
          <p className="text-center sm:text-left">
            © 2026 NUZA Fragrance House. All Rights Reserved. Independent student compounders; not affiliated with designer trademark holders.
          </p>

          <button
            type="button"
            onClick={scrollToTop}
            className="min-h-[44px] px-4 py-2 rounded-lg btn-ghost inline-flex items-center gap-1.5 text-[#D4AF37] hover:text-[#F6E3B4] cursor-pointer"
          >
            <span>Back to top</span>
            <ArrowUp className="w-4 h-4" aria-hidden="true" />
          </button>
        </div>
      </div>
    </footer>
  );
});
