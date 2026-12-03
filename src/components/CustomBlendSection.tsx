import React, { useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  ShoppingBag,
  SlidersHorizontal,
  WarningCircle,
} from '@phosphor-icons/react';
import { PRODUCTS, type Product } from '../data/fragrances';
import {
  CUSTOM_BUDGET_PRESETS,
  MIN_BUDGET,
  RECOMMENDED_CUSTOM_BUDGET,
  formatRM,
} from '../config/fragranceConfig';
import { useCartActions } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { formatCustomBlendTitle } from '../types/cart';

type StepNumber = 1 | 2 | 3;

const SCENTS_PER_PAGE = 3;

function validateBudgetInput(rawValue: string): {
  isValid: boolean;
  value: number | null;
  error: string;
} {
  const trimmed = rawValue.trim();
  if (!trimmed) {
    return {
      isValid: false,
      value: null,
      error: 'Please enter a budget amount in RM.',
    };
  }

  if (!/^\d+$/.test(trimmed)) {
    return {
      isValid: false,
      value: null,
      error: 'Whole RM numbers only — decimals and symbols are not allowed.',
    };
  }

  const parsed = Number(trimmed);
  if (!Number.isInteger(parsed)) {
    return {
      isValid: false,
      value: null,
      error: 'Please enter a valid whole RM number.',
    };
  }

  if (parsed < MIN_BUDGET) {
    return {
      isValid: false,
      value: null,
      error: `Minimum custom budget is ${formatRM(MIN_BUDGET)}.`,
    };
  }

  return {
    isValid: true,
    value: parsed,
    error: '',
  };
}

export const CustomBlendSection: React.FC = React.memo(() => {
  const [step, setStep] = useState<StepNumber>(1);
  const [perfumePage, setPerfumePage] = useState<number>(0);
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [budgetRaw, setBudgetRaw] = useState<string>('50');
  const [budgetTouched, setBudgetTouched] = useState<boolean>(false);
  const [justAddedSummary, setJustAddedSummary] = useState<string | null>(null);

  const budgetInputRef = useRef<HTMLInputElement>(null);
  const { addCustomBlendItem, openDrawer, openCheckout } = useCartActions();
  const { customBlendUnavailable } = usePublicStock();

  const selectedProduct: Product = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0],
    [selectedProductId]
  );

  const totalPages = Math.max(1, Math.ceil(PRODUCTS.length / SCENTS_PER_PAGE));
  const safePage = Math.min(perfumePage, totalPages - 1);
  const visiblePerfumes = PRODUCTS.slice(
    safePage * SCENTS_PER_PAGE,
    safePage * SCENTS_PER_PAGE + SCENTS_PER_PAGE
  );

  const budgetValidation = useMemo(() => validateBudgetInput(budgetRaw), [budgetRaw]);
  const showBudgetError = budgetTouched && !budgetValidation.isValid;

  const handleSelectPreset = (amount: number) => {
    setBudgetRaw(String(amount));
    setBudgetTouched(true);
    setJustAddedSummary(null);
  };

  const handleBudgetChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setBudgetRaw(e.target.value);
    setBudgetTouched(true);
    setJustAddedSummary(null);
  };

  const handleContinueToReview = () => {
    setBudgetTouched(true);
    if (!budgetValidation.isValid) {
      budgetInputRef.current?.focus();
      return;
    }
    setStep(3);
  };

  const handleAddCustomToCart = () => {
    setBudgetTouched(true);
    if (!budgetValidation.isValid || budgetValidation.value === null) {
      setStep(2);
      return;
    }

    const addedTitle = formatCustomBlendTitle(selectedProduct.name, budgetValidation.value);
    addCustomBlendItem({
      product: selectedProduct,
      budget: budgetValidation.value,
    });
    setJustAddedSummary(addedTitle);
  };

  const handleResetBuilder = () => {
    setStep(1);
    setPerfumePage(0);
    setBudgetRaw('50');
    setBudgetTouched(false);
    setJustAddedSummary(null);
  };

  const steps = [
    { num: 1 as const, shortLabel: 'Perfume', label: 'Choose Perfume' },
    { num: 2 as const, shortLabel: 'Budget', label: 'Enter Budget' },
    { num: 3 as const, shortLabel: 'Review', label: 'Review & Add' },
  ];

  return (
    <section
      id="custom-blend"
      aria-labelledby="custom-blend-heading"
      className="surface-section py-10 sm:py-14"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
      <div className="surface-panel rounded-[10px] border border-[#D4AF37]/35 p-5 sm:p-8">
        {/* Header */}
        <div className="text-center max-w-2xl mx-auto mb-7 space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-lg bg-[#240710] border border-[#D4AF37]/40 text-xs font-bold uppercase tracking-[0.16em] text-[#F6E3B4]">
            <SlidersHorizontal className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Custom Budget Blend</span>
          </div>

          <h2 id="custom-blend-heading" className="font-cinzel text-fluid-h2 font-bold text-white">
            Custom Budget Blend{' '}
            <span className="text-[#D4AF37]">Tailored To You</span>
          </h2>

          <p className="text-sm sm:text-base text-[#E0D0C2] leading-relaxed">
            Tell us your budget and we are here to help YOU — you will get the exact perfume that you&apos;ve picked.
          </p>
        </div>

        {/* 3-Step Visual Stepper */}
        <nav aria-label="Custom blend progress" className="max-w-3xl mx-auto mb-7">
          <ol className="grid grid-cols-3 gap-2.5 sm:gap-3">
            {steps.map((s) => {
              const isCurrent = step === s.num;
              const isCompleted = step > s.num;
              const isClickable = s.num < step || (s.num === 3 && budgetValidation.isValid);

              return (
                <li key={s.num}>
                  <button
                    type="button"
                    disabled={!isClickable && !isCurrent}
                    onClick={() => {
                      if (isClickable) {
                        setJustAddedSummary(null);
                        setStep(s.num);
                      }
                    }}
                    aria-current={isCurrent ? 'step' : undefined}
                    className={`surface-box tactile-press w-full min-h-[48px] px-2.5 sm:px-4 py-2.5 rounded-[10px] border flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left gap-1.5 sm:gap-3 ${isCurrent
                        ? 'surface-panel-featured cursor-default'
                        : isCompleted
                          ? 'border-[#D4AF37]/50 hover:border-[#F6E3B4] cursor-pointer'
                          : 'border-[#D4AF37]/20 text-[#B8A79A] opacity-75 cursor-not-allowed'
                      }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-lg text-xs font-bold flex items-center justify-center shrink-0 lining-nums ${isCompleted
                          ? 'bg-emerald-950 border border-emerald-400/50 text-emerald-300'
                          : isCurrent
                            ? 'bg-[#D4AF37] text-[#140306]'
                            : 'bg-[#240710] border border-[#D4AF37]/30 text-[#F6E3B4]'
                        }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : s.num}
                    </span>
                    <div className="min-w-0">
                      <span className="text-xs uppercase tracking-wider text-[#B8A79A] block">
                        Step {s.num}
                      </span>
                      <span className="sm:hidden text-xs font-bold text-white block leading-tight">
                        {s.shortLabel}
                      </span>
                      <span className="hidden sm:block text-xs md:text-sm font-bold text-white leading-tight">
                        {s.label}
                      </span>
                    </div>
                  </button>
                </li>
              );
            })}
          </ol>
        </nav>

        {/* Step Panels */}
        <div className="surface-box max-w-4xl mx-auto rounded-[10px] border border-[#D4AF37]/25 p-5 sm:p-6">
          {step === 1 && (
            <div key="custom-step-1" className="animate-panel-enter space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="font-cinzel text-lg font-bold text-white">
                    1. Choose Your Base Perfume
                  </h3>
                  <p className="text-xs text-[#C5B3A3] mt-0.5">
                    Pick any of our {PRODUCTS.length} fragrances.
                  </p>
                </div>
                <span className="text-xs font-semibold text-[#F6E3B4]">
                  Selected: {selectedProduct.name}
                </span>
              </div>

              {/* Max 3 perfume choices visible at once */}
              <div
                role="group"
                aria-label="Choose perfume for custom budget blend"
                className="grid grid-cols-1 sm:grid-cols-3 gap-3"
              >
                {visiblePerfumes.map((product) => {
                  const isSelected = product.id === selectedProductId;
                  const isPopularPick = product.id === PRODUCTS[0].id;
                  return (
                    <button
                      key={product.id}
                      type="button"
                      aria-pressed={isSelected}
                      onClick={() => {
                        setSelectedProductId(product.id);
                        setJustAddedSummary(null);
                      }}
                      data-testid={`custom-perfume-${product.slug}`}
                      className={`surface-panel surface-panel-hover min-h-[76px] p-3.5 rounded-lg text-left cursor-pointer flex flex-col justify-between ${isSelected
                          ? 'surface-panel-featured'
                          : ''
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-xs font-semibold uppercase tracking-wider text-[#D4AF37]">
                          {product.house}
                        </span>
                        {isPopularPick ? (
                          <span className="text-xs px-2 py-0.5 rounded-lg bg-[#D4AF37] text-[#140306] font-bold">
                            Popular Pick
                          </span>
                        ) : (
                          <span className="text-xs px-2 py-0.5 rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-[#F6E3B4]">
                            {product.family}
                          </span>
                        )}
                            </div>
                            <div className="flex items-center justify-between gap-2 mt-2">
                              <strong className="font-cinzel text-sm font-bold text-white line-clamp-1">
                                {product.name}
                              </strong>
                              {isSelected && (
                                <span className="w-5 h-5 rounded-lg bg-[#D4AF37] text-[#140306] flex items-center justify-center shrink-0">
                                  <Check className="w-3.5 h-3.5" aria-hidden="true" />
                                </span>
                              )}
                            </div>
                          </button>
                        );
                })}
                      </div>

                      {/* Clean 3-at-a-time pagination */}
                      <div className="flex items-center justify-between gap-3 pt-2 border-t border-[#D4AF37]/15">
                        <button
                          type="button"
                          disabled={safePage === 0}
                          onClick={() => setPerfumePage((p) => Math.max(0, p - 1))}
                          className="btn-gold-outline tactile-press px-3.5 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <CaretLeft className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                          <span>Prev 3</span>
                        </button>

                        <span className="text-xs text-[#C5B3A3] lining-nums">
                          {safePage * SCENTS_PER_PAGE + 1}–{safePage * SCENTS_PER_PAGE + visiblePerfumes.length} of {PRODUCTS.length}
                        </span>

                        <button
                          type="button"
                          disabled={safePage >= totalPages - 1}
                          onClick={() => setPerfumePage((p) => Math.min(totalPages - 1, p + 1))}
                          className="btn-gold-outline tactile-press px-3.5 py-2 rounded-lg text-xs inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <span>Next 3</span>
                          <CaretRight className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                        </button>
                      </div>

                      <div className="flex justify-end pt-1">
                        <button
                          type="button"
                          onClick={() => setStep(2)}
                          className="btn-gold-primary tactile-press min-h-[44px] px-6 py-3 rounded-lg text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                        >
                          <span>Next: Enter Budget</span>
                          <ArrowRight className="w-4 h-4" aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                  )
                }

          { step === 2 && (
                    <div key="custom-step-2" className="animate-panel-enter space-y-5">
                      <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                        <div>
                          <h3 className="font-cinzel text-lg font-bold text-white">
                            2. Enter Your Budget (RM)
                          </h3>
                          <p className="text-xs text-[#C5B3A3] mt-0.5">
                            Tell us your budget and we are here to help YOU — you will get the exact{' '}
                            <strong className="text-[#F6E3B4]">{selectedProduct.name}</strong> perfume you&apos;ve picked.
                          </p>
                        </div>
                        <span className="text-xs px-3 py-1 rounded-lg bg-[#240710] border border-[#D4AF37]/35 text-[#F6E3B4] font-semibold">
                          {selectedProduct.name}
                        </span>
                      </div>

                      {/* Strictly 3 RM Budget Presets, RM 50 highlighted as Best Pick */}
                      <div>
                        <span className="text-xs font-bold uppercase tracking-wider text-[#F6E3B4] block mb-2.5">
                          Quick-Select Budget
                        </span>
                        <div
                          role="group"
                          aria-label="Quick select RM budget presets"
                          className="grid grid-cols-3 gap-2.5"
                        >
                          {CUSTOM_BUDGET_PRESETS.map((preset) => {
                            const isActive = budgetRaw.trim() === String(preset);
                            const isRecommended = preset === RECOMMENDED_CUSTOM_BUDGET;
                            return (
                              <button
                                key={preset}
                                type="button"
                                aria-pressed={isActive}
                                onClick={() => handleSelectPreset(preset)}
                                data-testid={`budget-chip-${preset}`}
                                className={`min-h-[48px] px-3 py-2 rounded-lg text-sm font-bold cursor-pointer lining-nums tactile-press flex flex-col items-center justify-center ${isActive
                                    ? 'btn-gold-active'
                                    : 'btn-gold-option hover:text-white'
                                  }`}
                              >
                                <span>{formatRM(preset)}</span>
                                {isRecommended && (
                                  <span className={`text-xs uppercase tracking-wider ${isActive ? 'text-[#140306]' : 'text-[#D4AF37]'}`}>
                                    Best Pick
                                  </span>
                                )}
                              </button>
                                );
                  })}
                              </div>
              </div>

                        {/* Custom Whole-Number RM Input (min RM 10) */}
                        <div>
                          <label
                            htmlFor="custom-budget-input"
                            className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2"
                          >
                            Or Enter Custom Budget (Whole RM Only)
                          </label>
                          <div className="relative max-w-sm">
                            <span
                              aria-hidden="true"
                              className="absolute left-4 top-1/2 -translate-y-1/2 font-cinzel text-sm font-bold text-[#D4AF37] pointer-events-none"
                            >
                              RM
                            </span>
                            <input
                              ref={budgetInputRef}
                              id="custom-budget-input"
                              type="number"
                              inputMode="numeric"
                              step={1}
                              min={MIN_BUDGET}
                              value={budgetRaw}
                              onChange={handleBudgetChange}
                              onBlur={() => setBudgetTouched(true)}
                              aria-invalid={showBudgetError}
                              aria-describedby={showBudgetError ? 'custom-budget-error' : 'custom-budget-hint'}
                              placeholder={`${MIN_BUDGET}+`}
                              className={`w-full min-h-[48px] pl-12 pr-4 py-2.5 bg-[#160408] border rounded-lg text-base font-bold text-white lining-nums placeholder-[#B8A79A]/70 placeholder:opacity-100 focus:outline-none [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none ${showBudgetError
                                  ? 'border-rose-500 focus:border-rose-400'
                                  : 'border-[#D4AF37]/40 focus:border-[#F6E3B4]'
                                }`}
                            />
                          </div>

                          {showBudgetError ? (
                            <p
                              id="custom-budget-error"
                              role="alert"
                              className="mt-2 text-xs text-rose-300 flex items-center gap-1.5"
                            >
                              <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                              <span>{budgetValidation.error}</span>
                            </p>
                          ) : (
                            <p id="custom-budget-hint" className="mt-2 text-xs text-[#B8A79A] lining-nums">
                              Enter a whole RM amount (minimum {formatRM(MIN_BUDGET)}).
                            </p>
                          )}
                        </div>

                        <div className="flex items-center justify-between gap-3 pt-2">
                          <button
                            type="button"
                            onClick={() => setStep(1)}
                            className="btn-gold-outline min-h-[44px] px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                          >
                            <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                            <span>Back</span>
                          </button>

                          <button
                            type="button"
                            onClick={handleContinueToReview}
                            className="btn-gold-primary min-h-[44px] px-6 py-3 rounded-lg text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                          >
                            <span>Next: Review &amp; Add</span>
                            <ArrowRight className="w-4 h-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>
          )}

                      {step === 3 && (
                        <div key="custom-step-3" className="animate-panel-enter space-y-5">
                          <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                            <div>
                              <h3 className="font-cinzel text-lg font-bold text-white">
                                3. Review &amp; Add to Cart
                              </h3>
                              <p className="text-xs text-[#C5B3A3] mt-0.5">
                                Tell us your budget and we are here to help YOU — you will get the exact perfume you&apos;ve picked.
                              </p>
                            </div>
                          </div>

                          <div className="surface-panel p-4 sm:p-5 rounded-[10px] border border-[#D4AF37]/40 space-y-2">
                            <span className="text-xs font-bold uppercase tracking-widest text-[#D4AF37] block">
                              Review Custom Order Line
                            </span>
                            <div className="flex flex-wrap items-baseline justify-between gap-2">
                              <strong
                                data-testid="custom-blend-preview-line"
                                className="font-cinzel text-base sm:text-lg font-bold text-white lining-nums"
                              >
                                {formatCustomBlendTitle(selectedProduct.name, budgetValidation.value ?? MIN_BUDGET)}
                              </strong>
                              <span className="font-cinzel text-xl font-bold text-[#F6E3B4] lining-nums">
                                {formatRM(budgetValidation.value ?? MIN_BUDGET)}
                              </span>
                            </div>
                            <p className="text-xs text-[#B8A79A]">
                              Compounded to your chosen perfume and RM budget.
                            </p>
                          </div>

                          {justAddedSummary && (
                            <div
                              role="status"
                              data-testid="custom-blend-added-banner"
                              className="p-4 rounded-[10px] bg-emerald-950/70 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3"
                            >
                              <div className="flex items-center gap-2.5 text-xs text-emerald-200">
                                <CheckCircle className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                                <span>Added to cart: <strong>{justAddedSummary}</strong></span>
                              </div>
                              <div className="flex flex-wrap items-center gap-2">
                                <button
                                  type="button"
                                  onClick={openCheckout}
                                  data-testid="custom-blend-checkout-now"
                                  className="min-h-[44px] px-4 py-2 rounded-lg btn-gold-primary tactile-press text-xs font-bold cursor-pointer"
                                >
                                  Checkout Now
                                </button>
                                <button
                                  type="button"
                                  onClick={openDrawer}
                                  className="btn-gold-outline min-h-[44px] px-4 py-2 rounded-lg text-xs cursor-pointer"
                                >
                                  View Cart
                                </button>
                                <button
                                  type="button"
                                  onClick={handleResetBuilder}
                                  className="btn-gold-outline min-h-[44px] px-4 py-2 rounded-lg text-xs cursor-pointer"
                                >
                                  Create Another
                                </button>
                              </div>
                            </div>
                          )}

                          <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                            <button
                              type="button"
                              onClick={() => setStep(2)}
                              className="btn-gold-outline min-h-[44px] px-5 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                            >
                              <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                              <span>Back</span>
                            </button>

                            <button
                              type="button"
                              disabled={customBlendUnavailable}
                              onClick={handleAddCustomToCart}
                              data-testid="custom-blend-add-to-cart"
                              className="btn-gold-primary min-h-[48px] px-7 py-3 rounded-lg text-xs uppercase tracking-wider font-bold flex items-center gap-2 cursor-pointer lining-nums disabled:opacity-45 disabled:cursor-not-allowed"
                            >
                              <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                              <span>
                                {customBlendUnavailable
                                  ? 'Currently Unavailable'
                                  : `Add to Cart · ${formatRM(budgetValidation.value ?? MIN_BUDGET)}`}
                              </span>
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
      </div>
      </div>
            </section>
          );
});
