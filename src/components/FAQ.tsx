import React, { useRef, useState } from 'react';
import { CaretDown } from '@phosphor-icons/react';
import {
  OIL_CONCENTRATION_LABEL,
  DROP_CONFIG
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
      `Each bottle uses ${OIL_CONCENTRATION_LABEL} for strong all-day hold. As with oil-rich extracts, humid or rainy heat can soften projection slightly faster, while cool air-conditioned rooms extend wear.`
  },
  {
    id: 'faq-1',
    question: 'Can I test and smell the perfumes before purchasing?',
    answer:
      'Yes. We bring tester strips and sample vials to all 3 pickup hubs (Arked Meranti, PSZ Library, and Melawis Apartment) so you can test on your skin before paying.'
  },
  {
    id: 'faq-3',
    question: 'How does physical campus fulfillment work?',
    answer:
      'Pickup is RM 0. Choose Arked Meranti, PSZ Library Foyer, or Melawis Apartment at checkout, and we message you on WhatsApp to confirm the time.'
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
    <section id="faq" className="py-10 sm:py-14 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="text-center mb-10">
        <span className="text-xs font-bold tracking-[0.2em] text-[#D4AF37] uppercase block mb-2.5">
          FAQ
        </span>
        <h2 className="font-cinzel text-fluid-h2 font-bold text-white mb-3">
          Frequently Asked Questions
        </h2>
        <p className="text-sm text-[#D4C4B4]">
          Oil strength, campus pickup hubs, payment methods, and Drop 01 limits.
        </p>
      </div>

      <div className="space-y-3">
        {FAQS.map((faq, index) => {
          const isOpen = openId === faq.id;
          const state = isOpen ? 'open' : 'closed';
          const triggerId = `faq-trigger-${faq.id}`;
          const panelId = `faq-panel-${faq.id}`;

          return (
            <div
              key={faq.id}
              data-state={state}
              className="surface-panel rounded-xl overflow-hidden border border-[#D4AF37]/25 data-[state=open]:border-[#D4AF37]"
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
                  className="group w-full min-h-[52px] px-5 py-4 text-left flex items-center justify-between gap-4 cursor-pointer hover:bg-[#1d050c] transition-colors"
                >
                  <span className="font-cinzel text-sm sm:text-base font-bold text-white group-hover:text-[#F6E3B4] transition-colors">
                    {faq.question}
                  </span>
                  <span className="w-8 h-8 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-[#D4AF37] flex items-center justify-center shrink-0">
                    <CaretDown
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
                  className="px-5 pb-5 pt-3 text-xs sm:text-sm text-[#D8C7B8] leading-relaxed border-t border-white/10"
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
