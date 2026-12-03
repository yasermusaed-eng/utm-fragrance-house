import React, { useState } from 'react';
import { ArrowRight, CaretDown, Question } from '@phosphor-icons/react';
import { CHECKOUT_FAQS } from '../data/checkoutConfig';

export const CheckoutFaqBox: React.FC<{ onOpenFullFaq: () => void }> = ({ onOpenFullFaq }) => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  return (
    <div
      data-testid="checkout-faq-box"
      className="surface-box rounded-[10px] border border-[#D4AF37]/25 p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="text-xs font-bold uppercase tracking-wider text-[#F6E3B4] inline-flex items-center gap-1.5">
          <Question className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Quick Answers</span>
        </span>
        <button
          type="button"
          onClick={onOpenFullFaq}
          data-testid="checkout-full-faq-link"
          className="text-xs font-semibold text-[#D4AF37] hover:text-[#F6E3B4] underline inline-flex items-center gap-1 min-h-[44px] px-1 cursor-pointer"
        >
          <span>Full FAQ</span>
          <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-1.5">
        {CHECKOUT_FAQS.map((item) => {
          const isOpen = openFaqId === item.id;
          return (
            <div
              key={item.id}
              className="rounded-lg bg-[#160408] border border-[#D4AF37]/20 overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                className="w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 text-xs font-semibold text-[#E2D4C6] hover:text-[#F6E3B4] cursor-pointer"
              >
                <span>{item.question}</span>
                <CaretDown
                  className={`w-3.5 h-3.5 text-[#D4AF37] shrink-0 transition-transform duration-200 ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="px-3 pb-3 pt-1 text-xs text-[#C5B3A3] leading-relaxed border-t border-white/10">
                  {item.answer}
                </p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
};
