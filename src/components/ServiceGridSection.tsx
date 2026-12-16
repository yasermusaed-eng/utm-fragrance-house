import React from 'react';
import {
  Drop,
  Gift,
  SlidersHorizontal,
  Truck,
  type Icon,
} from '@phosphor-icons/react';
import { RevealBlock } from './editorial/Reveal';

interface ServiceItem {
  id: string;
  title: string;
  description: string;
  IconComponent: Icon;
}

const SERVICE_ITEMS: ServiceItem[] = [
  {
    id: 'velvet-pouch',
    title: 'Velvet Pouch With Order',
    description:
      'Every Drop 01 order includes a burgundy velvet pouch and compounding card.',
    IconComponent: Gift,
  },
  {
    id: 'extract-tiers',
    title: '30% & 50% Oil Tiers',
    description:
      'Pick 30% Signature for brighter projection or 50% Intense for longer close wear.',
    IconComponent: Drop,
  },
  {
    id: 'custom-blend',
    title: 'Custom Blend Budget',
    description:
      'Set your budget from RM 10 for any scent—we match the oil percentage to fit.',
    IconComponent: SlidersHorizontal,
  },
  {
    id: 'fulfillment',
    title: 'Campus & Hostel Dispatch',
    description:
      'RM 0 pickup at UTM hubs & Melawis, Desa Skudai, Melana, or RM 3 to UTM Hostels.',
    IconComponent: Truck,
  },
];

export const ServiceGridSection: React.FC = React.memo(() => {
  return (
    <section
      id="services"
      data-testid="service-grid-section"
      aria-labelledby="service-grid-heading"
      className="editorial-scope editorial-section bg-[var(--white)] text-[var(--obsidian)] border-b border-[var(--line)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7">
        <RevealBlock as="header" className="text-center max-w-2xl mx-auto mb-10 sm:mb-12">
          <h2
            id="service-grid-heading"
            data-testid="service-grid-heading"
            className="editorial-h2 uppercase font-semibold tracking-[0.14em] text-[var(--obsidian)]"
          >
            Every Detail Considered
          </h2>
          <div
            aria-hidden="true"
            className="w-12 h-[1px] bg-[var(--gold)] mx-auto mt-4"
          />
        </RevealBlock>

        <div
          data-testid="service-grid-cards"
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 lg:gap-6 items-stretch"
        >
          {SERVICE_ITEMS.map(({ id, title, description, IconComponent }, idx) => (
            <RevealBlock key={id} delayMs={idx * 70} className="h-full">
              <article
                data-testid={`service-card-${id}`}
                className="h-full flex flex-col items-center text-center bg-[var(--cream)] border border-[var(--line)] p-6 xl:p-7"
              >
                <div
                  aria-hidden="true"
                  data-testid={`service-icon-${id}`}
                  className="editorial-circle w-14 h-14 bg-[var(--white)] flex items-center justify-center shrink-0 mb-5"
                >
                  <IconComponent
                    weight="regular"
                    className="w-6 h-6 text-[var(--burgundy)]"
                  />
                </div>

                <h3
                  data-testid={`service-title-${id}`}
                  className="editorial-heading text-sm sm:text-base font-bold uppercase tracking-[0.12em] text-[var(--obsidian)] min-h-[2.75rem] flex items-center justify-center mb-2.5"
                >
                  {title}
                </h3>

                <p className="editorial-small text-[var(--muted)] leading-relaxed">
                  {description}
                </p>
              </article>
            </RevealBlock>
          ))}
        </div>
      </div>
    </section>
  );
});
