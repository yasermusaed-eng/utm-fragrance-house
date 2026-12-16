import React from 'react';
import { NUZA_BANNER_RESPONSIVE } from '../../config/media';
import { EditorialImage } from './EditorialImage';
import { RevealBlock } from './Reveal';

interface EditorialBreakBandProps {
  onOpenCustomBlend?: () => void;
  eyebrow?: string;
  heading?: string;
  description?: string;
  ctaLabel?: string;
  background?: 'cream' | 'white';
  testId?: string;
}

/**
 * Shared full-width Custom Budget Blend promotional band reused across Home and Collection.
 */
export const EditorialBreakBand: React.FC<EditorialBreakBandProps> = ({
  onOpenCustomBlend,
  eyebrow: _eyebrow = 'Custom Budget',
  heading = 'Set Your Own RM Budget',
  description = 'Choose any Drop 01 scent and name your whole-ringgit budget from RM 10.',
  ctaLabel = 'Custom Blend',
  background = 'cream',
  testId = 'collection-editorial-break',
}) => {
  const isCream = background === 'cream';

  return (
    <section
      data-testid={testId}
      aria-label="Custom Budget Blend callout"
      className={`editorial-scope w-full border-y border-[var(--line)] ${
        isCream ? 'bg-[var(--cream)]' : 'bg-[var(--white)]'
      }`}
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 py-12 lg:py-16 grid grid-cols-1 md:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="w-full aspect-video bg-[var(--obsidian)] border border-[var(--line)] overflow-hidden editorial-photo-harmonize">
          <EditorialImage
            {...NUZA_BANNER_RESPONSIVE}
            alt="NUZA Fragrance House signature bottle and velvet pouch"
            sizes="(max-width: 767px) 92vw, 640px"
            loading="lazy"
            fit="cover"
            objectPosition="55% center"
          />
        </div>

        <RevealBlock className="flex flex-col items-center text-center md:items-start md:text-left">
          <h2 className="editorial-h2 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)] max-w-[20ch] mb-4">
            {heading}
          </h2>
          <p className="editorial-body font-normal text-[var(--muted)] max-w-[42ch] mb-8">
            {description}
          </p>
          <button
            type="button"
            onClick={() => {
              if (onOpenCustomBlend) {
                onOpenCustomBlend();
              } else {
                window.location.hash = 'custom-blend';
              }
            }}
            data-testid="editorial-break-cta"
            className="editorial-btn editorial-btn-primary"
          >
            <span>{ctaLabel}</span>
          </button>
        </RevealBlock>
      </div>
    </section>
  );
};
