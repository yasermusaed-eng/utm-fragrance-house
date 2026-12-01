import React from 'react';
import * as Accordion from '@radix-ui/react-accordion';
import { ChevronDown } from 'lucide-react';
import {
  OIL_CONCENTRATION_LABEL,
  DROP_CONFIG,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_VIAL_COUNT,
  SAMPLE_SET_VIAL_SIZE_ML,
  formatRM
} from '../config/fragranceConfig';

interface FAQItem {
  id: string;
  question: string;
  answer: string;
}

const FAQS: FAQItem[] = [
  {
    id: 'faq-0',
    question: 'How long does the fragrance last in Malaysian humidity?',
    answer:
      `Because every bottle is compounded at a verified ${OIL_CONCENTRATION_LABEL} with pure fine fragrance oils, it delivers 8–12+ hours on skin and lingers on clothing all day. Fresh blends (like YSL Y & Creed Silver Mountain Water) stay crisp for 8–10 hours, while richer Amber & Oud creations (like MFK Baccarat Rouge 540, LV Ombre Nomade & Surrati Black Oud) project well past 12+ hours.`
  },
  {
    id: 'faq-1',
    question: 'Can I test and smell the perfumes before purchasing?',
    answer:
      'Absolutely! We believe in 100% sensory confidence. Our founders carry official tester strips and sample vials at all physical pickup stations (Arked Meranti and PSZ Library). You can spray, evaluate on your own skin chemistry, and confirm your purchase on the spot.'
  },
  {
    id: 'faq-2',
    question: `How does the ${SAMPLE_SET_VIAL_COUNT}-Scent Discovery Sample Set add-on work?`,
    answer:
      `When placing your order, you can opt into a Discovery Set for ${formatRM(SAMPLE_SET_PRICE)}. You select exactly ${SAMPLE_SET_VIAL_COUNT} different perfumes from our debut lineup, each freshly compounded into a ${SAMPLE_SET_VIAL_SIZE_ML} ml pocket spray atomizer at ${OIL_CONCENTRATION_LABEL}—ideal for travel, lecture bags, or testing before buying a full bottle.`
  },
  {
    id: 'faq-3',
    question: 'How does physical campus fulfillment work?',
    answer:
      'Zero shipping fees! Simply select your preferred campus hub when placing your order (Arked Meranti, PSZ Library Foyer, or Taman Universiti). When your batch serial is compounded, we coordinate with you via WhatsApp to hand your bottle over during station hours.'
  },
  {
    id: 'faq-4',
    question: 'What payment methods do you accept at collection?',
    answer:
      'We accept DuitNow QR (instant bank transfer from any Malaysian bank / Touch n Go eWallet) as well as exact cash upon collection at our campus stations.'
  },
  {
    id: 'faq-5',
    question: `What is the "${DROP_CONFIG.dropNumber} · ${DROP_CONFIG.editionLabel}"?`,
    answer:
      `${DROP_CONFIG.dropNumber} is our official campus debut, capped at exactly ${DROP_CONFIG.maxBottles} numbered bottles (#01/${DROP_CONFIG.maxBottles} to #${DROP_CONFIG.maxBottles}/${DROP_CONFIG.maxBottles}). Every bottle in this drop includes physical compounding certification and access to future community refills.`
  }
];

export const FAQ: React.FC = () => {
  return (
    <section id="faq" className="py-16 sm:py-20 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      
      {/* Section Header */}
      <div className="text-center mb-12">
        <span className="text-xs font-bold tracking-[0.25em] text-[#D4AF37] uppercase block mb-3">
          Got Questions?
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-3">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-[#D4C4B4]">
          Everything you need to know about our formulations, campus pickups, and orders.
        </p>
      </div>

      {/* Accessible WAI-ARIA Radix Accordion */}
      <Accordion.Root
        type="single"
        collapsible
        defaultValue="faq-0"
        className="space-y-3.5"
      >
        {FAQS.map(faq => (
          <Accordion.Item
            key={faq.id}
            value={faq.id}
            className="glass-panel rounded-2xl overflow-hidden border border-[#D4AF37]/25 data-[state=open]:border-[#D4AF37]/50 transition-colors"
          >
            <Accordion.Header className="m-0">
              <Accordion.Trigger className="group w-full min-h-[54px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.03] transition-colors">
                <span className="font-cinzel text-sm sm:text-base font-bold text-white group-hover:text-[#F6E3B4] transition-colors">
                  {faq.question}
                </span>
                <span className="w-8 h-8 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center flex-shrink-0">
                  <ChevronDown
                    className="w-4 h-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
                    aria-hidden="true"
                  />
                </span>
              </Accordion.Trigger>
            </Accordion.Header>

            <Accordion.Content className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#D8C7B8] leading-relaxed border-t border-white/10">
              {faq.answer}
            </Accordion.Content>
          </Accordion.Item>
        ))}
      </Accordion.Root>

    </section>
  );
};
