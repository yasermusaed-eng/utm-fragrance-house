import React, { useState } from 'react';
import { CaretDown, Question } from '@phosphor-icons/react';
import { CHECKOUT_FAQS } from '../data/checkoutConfig';

export const CheckoutFaqBox: React.FC = () => {
  const [openFaqId, setOpenFaqId] = useState<string | null>(null);

  return (
    <div
      data-testid="checkout-faq-box"
      className="editorial-scope bg-[var(--cream)] border border-[var(--line)] p-4 space-y-2.5"
    >
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="editorial-label text-[10px] text-[var(--obsidian)] inline-flex items-center gap-1.5">
          <Question className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
          <span>Quick Answers</span>
        </span>
      </div>

      <div className="space-y-1.5">
        {CHECKOUT_FAQS.map((item) => {
          const isOpen = openFaqId === item.id;
          return (
            <div
              key={item.id}
              className="bg-[var(--white)] border border-[var(--line)] overflow-hidden"
            >
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenFaqId((prev) => (prev === item.id ? null : item.id))}
                className="w-full min-h-[44px] px-3 py-2 text-left flex items-center justify-between gap-2 text-xs font-semibold text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer"
              >
                <span>{item.question}</span>
                <CaretDown
                  className={`w-3.5 h-3.5 text-[var(--burgundy)] shrink-0 transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                    isOpen ? 'rotate-180' : ''
                  }`}
                  aria-hidden="true"
                />
              </button>
              {isOpen && (
                <p className="px-3 pb-3 pt-2 text-xs text-[var(--muted)] leading-relaxed border-t border-[var(--line)]">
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
