import React, { useRef, useState } from 'react';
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
    question: 'How long do the perfumes last, and does weather affect them?',
    answer:
      `Because every bottle is compounded at verified ${OIL_CONCENTRATION_LABEL} with pure fine fragrance oils, longevity and projection stay strong throughout the day. Like any oil-rich fine extrait, scent projection naturally depends on climate—heavy rain or humid heat can soften diffusion slightly faster, while dry or air-conditioned rooms extend linger time.`
  },
  {
    id: 'faq-1',
    question: 'Can I test and smell the perfumes before purchasing?',
    answer:
      'Absolutely! We believe in 100% sensory confidence. Our founders carry official tester strips and sample vials at all physical pickup stations (Arked Meranti, PSZ Library, and Melawis Apartment, Taman U). You can spray, evaluate on your own skin chemistry, and confirm your purchase on the spot.'
  },
  {
    id: 'faq-2',
    question: `How does the ${SAMPLE_SET_VIAL_COUNT}-Scent Discovery Sample Set add-on work?`,
    answer:
      `Coming Soon — we are preparing our ${SAMPLE_SET_VIAL_COUNT} × ${SAMPLE_SET_VIAL_SIZE_ML}ml Discovery Sample Set (${formatRM(SAMPLE_SET_PRICE)}). Soon you will be able to pick ${SAMPLE_SET_VIAL_COUNT} scents in ${SAMPLE_SET_VIAL_SIZE_ML}ml pocket spray vials at ${OIL_CONCENTRATION_LABEL}.`
  },
  {
    id: 'faq-3',
    question: 'How does physical campus fulfillment work?',
    answer:
      'Zero shipping fees! Simply select your preferred campus hub when placing your order (Arked Meranti, PSZ Library Foyer, or Melawis Apartment, Taman U). When your batch serial is compounded, we coordinate with you via WhatsApp to align your pickup date and time.'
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

export const FAQ: React.FC = React.memo(() => {
  const [openId, setOpenId] = useState<string | null>('faq-0');
  const triggerRefs = useRef<Array<HTMLButtonElement | null>>([]);

  const handleToggle = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  const handleTriggerKeyDown = (e: React.KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (e.key === 'ArrowDown') {
      nextIndex = (index + 1) % FAQS.length;
    } else if (e.key === 'ArrowUp') {
      nextIndex = (index - 1 + FAQS.length) % FAQS.length;
    } else if (e.key === 'Home') {
      nextIndex = 0;
    } else if (e.key === 'End') {
      nextIndex = FAQS.length - 1;
    }
    if (nextIndex !== null) {
      e.preventDefault();
      triggerRefs.current[nextIndex]?.focus();
    }
  };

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

      {/* Accessible WAI-ARIA Accordion (zero initial getComputedStyle sync flush) */}
      <div className="space-y-3.5">
        {FAQS.map((faq, index) => {
          const isOpen = openId === faq.id;
          const state = isOpen ? 'open' : 'closed';
          const triggerId = `faq-trigger-${faq.id}`;
          const panelId = `faq-panel-${faq.id}`;

          return (
            <div
              key={faq.id}
              data-state={state}
              className="glass-panel glass-panel-hover rounded-2xl overflow-hidden border border-[#D4AF37]/25 data-[state=open]:border-[#D4AF37]/50"
            >
              <h3 className="m-0">
                <button
                  ref={(el) => {
                    triggerRefs.current[index] = el;
                  }}
                  id={triggerId}
                  type="button"
                  aria-expanded={isOpen}
                  aria-controls={panelId}
                  data-state={state}
                  onClick={() => handleToggle(faq.id)}
                  onKeyDown={(e) => handleTriggerKeyDown(e, index)}
                  className="group w-full min-h-[54px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-white/[0.03] transition-colors"
                >
                  <span className="font-cinzel text-sm sm:text-base font-bold text-white group-hover:text-[#F6E3B4] transition-colors">
                    {faq.question}
                  </span>
                  <span className="w-8 h-8 rounded-full bg-[#D4AF37]/15 border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center flex-shrink-0">
                    <ChevronDown
                      className="w-4 h-4 transition-transform duration-200 group-data-[state=open]:rotate-180"
                      aria-hidden="true"
                    />
                  </span>
                </button>
              </h3>

              {isOpen && (
                <div
                  id={panelId}
                  role="region"
                  aria-labelledby={triggerId}
                  data-state={state}
                  className="px-5 pb-5 pt-2 text-xs sm:text-sm text-[#D8C7B8] leading-relaxed border-t border-white/10"
                >
                  {faq.answer}
                </div>
              )}
            </div>
          );
        })}
      </div>

    </section>
  );
});
