import React from 'react';
import {
  INTENSE_OIL_PERCENT,
  SIGNATURE_OIL_PERCENT,
  formatRM,
} from '../config/fragranceConfig';
import { MIN_BOTTLE_PRICE } from '../data/fragrances';
import { NUZA_BANNER_RESPONSIVE } from '../config/media';

interface HeroProps {
  onOpenOrder: () => void;
  onOpenCollection?: () => void;
}

export const Hero: React.FC<HeroProps> = React.memo(({
  onOpenOrder,
  onOpenCollection,
}) => {
  return (
    <section
      id="hero"
      data-testid="hero-section"
      className="editorial-scope relative w-full overflow-x-clip bg-[var(--white)] lg:bg-[var(--obsidian)] border-b border-[var(--line)] lg:border-b-0"
    >
      {/* Full-bleed desktop banner container / Mobile full-viewport compositional hero + bottom white panel */}
      <div className="relative w-full min-h-[calc(100svh-106px)] lg:min-h-[560px] lg:h-[clamp(560px,calc(100svh-223px),690px)] flex flex-col lg:block">
        {/* Real NUZA Bottle & Velvet Pouch Photography: Full-bleed right desktop; crisp 16:9 above text on mobile */}
        <div
          data-testid="hero-media-placeholder"
          className="relative w-full aspect-video lg:aspect-auto lg:absolute lg:inset-0 lg:h-full overflow-hidden bg-[var(--obsidian)]"
        >
          <picture className="block w-full h-full lg:w-[62%] lg:ml-auto">
            <source
              type="image/avif"
              srcSet={NUZA_BANNER_RESPONSIVE.avifSrcSet}
              sizes="(max-width: 1023px) 100vw, 62vw"
            />
            <source
              type="image/webp"
              srcSet={NUZA_BANNER_RESPONSIVE.webpSrcSet}
              sizes="(max-width: 1023px) 100vw, 62vw"
            />
            <img
              src={NUZA_BANNER_RESPONSIVE.src}
              alt="NUZA Fragrance House signature bottle and velvet pouch"
              width={NUZA_BANNER_RESPONSIVE.width}
              height={NUZA_BANNER_RESPONSIVE.height}
              loading="eager"
              fetchPriority="high"
              decoding="sync"
              style={{ objectPosition: '58% center' }}
              className="w-full h-full object-cover"
            />
          </picture>
        </div>

        {/* Contrast scrim for desktop overlay text legibility (left 58%) */}
        <div
          aria-hidden="true"
          className="hidden lg:block absolute inset-0 pointer-events-none"
          style={{
            background:
              'linear-gradient(90deg, var(--obsidian) 0%, var(--obsidian) 38%, color-mix(in srgb, var(--obsidian) 88%, transparent) 49%, color-mix(in srgb, var(--obsidian) 25%, transparent) 66%, transparent 100%)',
          }}
        />

        {/* Text Block Overlay (Desktop >=1024px) / Below Image on White (Mobile <1024px) */}
        <div className="relative z-10 w-full flex-1 flex items-center bg-[var(--white)] lg:bg-transparent lg:h-full">
          <div className="w-full max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 py-12 sm:py-16 lg:py-0">
            <div className="mx-auto lg:mx-0 max-w-xl text-center lg:text-left flex flex-col items-center lg:items-start gap-6">
              <h1
                data-testid="hero-headline"
                className="editorial-display uppercase font-bold text-[var(--obsidian)] lg:text-[var(--white)] break-words [overflow-wrap:anywhere] max-w-full"
              >
                Signature Scents.
                <span className="block mt-2">Compounded By NUZA.</span>
              </h1>

              <p className="editorial-body text-[var(--muted)] lg:text-[var(--cream)] max-w-[48ch]">
                European and Arabian extraits in {SIGNATURE_OIL_PERCENT}% Signature and{' '}
                {INTENSE_OIL_PERCENT}% Intense oils, from {formatRM(MIN_BOTTLE_PRICE)}.
              </p>

              <div className="w-full lg:w-auto pt-2 flex flex-col lg:flex-row lg:flex-wrap items-center lg:items-center gap-4 lg:gap-6">
                <button
                  type="button"
                  onClick={onOpenOrder}
                  data-testid="hero-order-cta"
                  className="editorial-btn editorial-btn-hero-primary w-full max-w-[320px] lg:w-auto lg:max-w-none"
                >
                  Order
                </button>

                {onOpenCollection && (
                  <a
                    href="#collection"
                    onClick={(e) => {
                      e.preventDefault();
                      onOpenCollection();
                    }}
                    data-testid="hero-secondary-cta"
                    className="editorial-text-link editorial-text-link-hero"
                  >
                    Explore 11 Scents
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
