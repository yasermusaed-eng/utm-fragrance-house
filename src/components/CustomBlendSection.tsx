import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  ShoppingBag,
  Sliders,
} from 'lucide-react';
import { PRODUCTS, type Product } from '../data/fragrances';
import {
  CUSTOM_BUDGET_PRESETS,
  MAX_BUDGET,
  MIN_BUDGET,
  formatRM,
} from '../config/fragranceConfig';
import { useCart } from '../context/CartContext';
import { formatCustomBlendTitle } from '../types/cart';

type StepNumber = 1 | 2 | 3;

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

  if (parsed > MAX_BUDGET) {
    return {
      isValid: false,
      value: null,
      error: `Maximum custom budget is ${formatRM(MAX_BUDGET)}.`,
    };
  }

  return {
    isValid: true,
    value: parsed,
    error: '',
  };
}

export const CustomBlendSection: React.FC = () => {
  const [step, setStep] = useState<StepNumber>(1);
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [budgetRaw, setBudgetRaw] = useState<string>('50');
  const [budgetTouched, setBudgetTouched] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [justAddedSummary, setJustAddedSummary] = useState<string | null>(null);

  const budgetInputRef = useRef<HTMLInputElement>(null);
  const { addCustomBlendItem, openDrawer } = useCart();

  const selectedProduct: Product = useMemo(
    () => PRODUCTS.find((p) => p.id === selectedProductId) || PRODUCTS[0],
    [selectedProductId]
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
      notes: notes.trim() || undefined,
    });
    setJustAddedSummary(addedTitle);
  };

  const handleResetBuilder = () => {
    setStep(1);
    setNotes('');
    setBudgetRaw('50');
    setBudgetTouched(false);
    setJustAddedSummary(null);
  };

  const steps = [
    { num: 1 as const, shortLabel: 'Perfume', label: 'Choose Perfume' },
    { num: 2 as const, shortLabel: 'Budget', label: 'Enter Budget' },
    { num: 3 as const, shortLabel: 'Review', label: 'Notes & Review' },
  ];

  return (
    <section
      id="custom-blend"
      aria-labelledby="custom-blend-heading"
      className="scroll-mt-20 py-16 sm:py-20 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8"
    >
      <div className="relative overflow-hidden rounded-3xl border border-[#D4AF37]/35 bg-gradient-to-br from-[#320814] via-[#19040b] to-[#100205] p-6 sm:p-10 shadow-2xl">
        <div
          className="absolute -top-24 -right-24 w-72 h-72 rounded-full bg-[#D4AF37]/10 blur-3xl pointer-events-none"
          aria-hidden="true"
        />

        {/* Header */}
        <div className="relative z-10 text-center max-w-2xl mx-auto mb-8 sm:mb-10 space-y-3">
          <div className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full bg-[#24070f] border border-[#D4AF37]/45 text-[11px] font-bold uppercase tracking-[0.2em] text-[#F6E3B4]">
            <Sliders className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
            <span>Custom Budget Blend</span>
          </div>

          <h2 id="custom-blend-heading" className="font-cinzel text-fluid-h2 font-bold text-white">
            Custom Budget Blend{' '}
            <span className="gold-gradient-text">Tailored To You</span>
          </h2>

          <p className="text-sm sm:text-base text-[#E0D0C2] leading-relaxed">
            Tell us your budget and we are here to help YOU. Your oil percentage will be based on your budget — however, you will get the exact perfume that you&apos;ve picked.
          </p>
        </div>

        {/* 3-Step Visual Stepper */}
        <nav aria-label="Custom blend progress" className="relative z-10 max-w-3xl mx-auto mb-8">
          <ol className="grid grid-cols-3 gap-2 sm:gap-4">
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
                    className={`w-full min-h-[48px] px-2 sm:px-4 py-2.5 rounded-2xl border flex flex-col sm:flex-row items-center justify-center sm:justify-start text-center sm:text-left gap-1.5 sm:gap-3 transition-all ${
                      isCurrent
                        ? 'bg-[#2a070f] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/15 cursor-default'
                        : isCompleted
                        ? 'bg-[#1a050b] border-[#D4AF37]/45 hover:border-[#F6E3B4] cursor-pointer'
                        : 'bg-[#140307]/70 border-[#D4AF37]/20 text-[#B8A79A] opacity-75 cursor-not-allowed'
                    }`}
                  >
                    <span
                      className={`w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center shrink-0 lining-nums ${
                        isCompleted
                          ? 'bg-emerald-500/20 border border-emerald-400/50 text-emerald-300'
                          : isCurrent
                          ? 'bg-[#D4AF37] text-[#140306]'
                          : 'bg-[#25070f] border border-[#D4AF37]/30 text-[#F6E3B4]'
                      }`}
                    >
                      {isCompleted ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : s.num}
                    </span>
                    <div className="min-w-0">
                      <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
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
        <div className="relative z-10 max-w-4xl mx-auto rounded-2xl bg-[#130306]/90 border border-[#D4AF37]/25 p-5 sm:p-7">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="custom-step-1"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">
                      1. Choose Your Base Perfume
                    </h3>
                    <p className="text-xs text-[#C5B3A3] mt-0.5">
                      Pick any of our {PRODUCTS.length} signature inspirations as your starting accord.
                    </p>
                  </div>
                  <span className="text-xs font-semibold text-[#F6E3B4]">
                    Selected: {selectedProduct.name}
                  </span>
                </div>

                <div
                  role="group"
                  aria-label="Choose perfume for custom budget blend"
                  className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2.5"
                >
                  {PRODUCTS.map((product) => {
                    const isSelected = product.id === selectedProductId;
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
                        className={`min-h-[68px] p-3.5 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                          isSelected
                            ? 'bg-[#2c0812] border-[#D4AF37] shadow-md shadow-[#D4AF37]/15'
                            : 'bg-[#1a050b] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                        }`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#D4AF37]">
                            {product.house}
                          </span>
                          <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#24070f] border border-[#D4AF37]/30 text-[#F6E3B4]">
                            {product.family}
                          </span>
                        </div>
                        <div className="flex items-center justify-between gap-2 mt-1.5">
                          <strong className="font-cinzel text-sm font-bold text-white line-clamp-1">
                            {product.name}
                          </strong>
                          {isSelected && (
                            <span className="w-5 h-5 rounded-full bg-[#D4AF37] text-[#140306] flex items-center justify-center shrink-0">
                              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                            </span>
                          )}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex justify-end pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(2)}
                    className="btn-gold-primary gold-shimmer min-h-[44px] px-6 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <span>Next: Enter Budget</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="custom-step-2"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">
                      2. Enter Your Budget (RM)
                    </h3>
                    <p className="text-xs text-[#C5B3A3] mt-0.5">
                      Tell us your budget and we are here to help YOU. Oil percentage is based on your budget, and you will get the exact{' '}
                      <strong className="text-[#F6E3B4]">{selectedProduct.name}</strong> perfume you&apos;ve picked.
                    </p>
                  </div>
                  <span className="text-xs px-3 py-1 rounded-full bg-[#24070f] border border-[#D4AF37]/35 text-[#F6E3B4] font-semibold">
                    {selectedProduct.name}
                  </span>
                </div>

                {/* Quick-Select RM Chips */}
                <div>
                  <span className="text-xs font-bold uppercase tracking-wider text-[#F6E3B4] block mb-2.5">
                    Quick-Select Budget
                  </span>
                  <div
                    role="group"
                    aria-label="Quick select RM budget presets"
                    className="grid grid-cols-2 sm:grid-cols-4 gap-2.5"
                  >
                    {CUSTOM_BUDGET_PRESETS.map((preset) => {
                      const isActive = budgetRaw.trim() === String(preset);
                      return (
                        <button
                          key={preset}
                          type="button"
                          aria-pressed={isActive}
                          onClick={() => handleSelectPreset(preset)}
                          data-testid={`budget-chip-${preset}`}
                          className={`min-h-[44px] px-4 py-2.5 rounded-xl border text-sm font-bold transition-all cursor-pointer lining-nums ${
                            isActive
                              ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/25'
                              : 'bg-[#1c050b] text-[#E2D4C6] border-[#D4AF37]/30 hover:border-[#F6E3B4] hover:text-white'
                          }`}
                        >
                          {formatRM(preset)}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Whole-Number RM Input */}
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
                      max={MAX_BUDGET}
                      value={budgetRaw}
                      onChange={handleBudgetChange}
                      onBlur={() => setBudgetTouched(true)}
                      aria-invalid={showBudgetError}
                      aria-describedby={showBudgetError ? 'custom-budget-error' : 'custom-budget-hint'}
                      placeholder={`${MIN_BUDGET}–${MAX_BUDGET}`}
                      className={`w-full min-h-[48px] pl-12 pr-4 py-2.5 bg-[#1b050b] border rounded-xl text-base font-bold text-white lining-nums placeholder-[#B8A79A]/70 placeholder:opacity-100 focus:outline-none transition-colors ${
                        showBudgetError
                          ? 'border-rose-500 focus:border-rose-400'
                          : 'border-[#D4AF37]/40 focus:border-[#F6E3B4]'
                      }`}
                    />
                  </div>

                  {showBudgetError ? (
                    <p
                      id="custom-budget-error"
                      role="alert"
                      className="mt-2 text-xs font-medium text-rose-300 flex items-center gap-1.5"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                      <span>{budgetValidation.error}</span>
                    </p>
                  ) : (
                    <p id="custom-budget-hint" className="mt-2 text-xs text-[#B8A79A] lining-nums">
                      Enter a whole number between {formatRM(MIN_BUDGET)} and {formatRM(MAX_BUDGET)}.
                    </p>
                  )}
                </div>

                <div className="flex items-center justify-between gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="btn-gold-outline min-h-[44px] px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleContinueToReview}
                    className="btn-gold-primary gold-shimmer min-h-[44px] px-6 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <span>Next: Notes &amp; Review</span>
                    <ArrowRight className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="custom-step-3"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                <div className="flex flex-wrap items-center justify-between gap-3 pb-4 border-b border-[#D4AF37]/20">
                  <div>
                    <h3 className="font-cinzel text-lg font-bold text-white">
                      3. Optional Preferences &amp; Review
                    </h3>
                    <p className="text-xs text-[#C5B3A3] mt-0.5">
                      Tell us your budget and we are here to help YOU. Oil percentage is based on your budget — you will get the exact perfume you&apos;ve picked.
                    </p>
                  </div>
                </div>

                {/* Optional Preference Notes */}
                <div>
                  <label
                    htmlFor="custom-blend-notes"
                    className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2"
                  >
                    Preference Notes (Optional)
                  </label>
                  <textarea
                    id="custom-blend-notes"
                    rows={3}
                    maxLength={240}
                    value={notes}
                    onChange={(e) => {
                      setNotes(e.target.value);
                      setJustAddedSummary(null);
                    }}
                    placeholder="Stronger, lighter, sweeter...?"
                    className="w-full min-h-[92px] p-3.5 bg-[#1b050b] border border-[#D4AF37]/35 rounded-xl text-sm text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:border-[#F6E3B4] focus:outline-none transition-colors"
                  />
                </div>

                {/* Custom Line Review Box */}
                <div className="p-4 sm:p-5 rounded-2xl bg-[#1b050b] border border-[#D4AF37]/40 space-y-2.5">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#D4AF37] block">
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
                  {notes.trim() ? (
                    <p className="text-xs text-[#D8C7B8] italic">
                      Note: &ldquo;{notes.trim()}&rdquo;
                    </p>
                  ) : (
                    <p className="text-xs text-[#B8A79A]">
                      No extra notes — balanced house blend tailored to your budget.
                    </p>
                  )}
                </div>

                {justAddedSummary && (
                  <div
                    role="status"
                    data-testid="custom-blend-added-banner"
                    className="p-4 rounded-xl bg-emerald-950/50 border border-emerald-500/40 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div className="flex items-center gap-2.5 text-xs text-emerald-200">
                      <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
                      <span>Added to cart: <strong>{justAddedSummary}</strong></span>
                    </div>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={openDrawer}
                        className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D4AF37] text-[#140306] text-xs font-bold hover:brightness-110 transition-all cursor-pointer"
                      >
                        View Cart
                      </button>
                      <button
                        type="button"
                        onClick={handleResetBuilder}
                        className="min-h-[44px] px-4 py-2 rounded-xl border border-[#D4AF37]/40 text-[#F6E3B4] text-xs font-semibold hover:bg-white/5 transition-colors cursor-pointer"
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
                    className="btn-gold-outline min-h-[44px] px-5 py-2.5 rounded-xl text-xs uppercase tracking-wider flex items-center gap-2 cursor-pointer"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Back</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleAddCustomToCart}
                    data-testid="custom-blend-add-to-cart"
                    className="btn-gold-primary gold-shimmer min-h-[48px] px-7 py-3 rounded-xl text-xs uppercase tracking-wider font-bold flex items-center gap-2 cursor-pointer lining-nums"
                  >
                    <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                    <span>
                      Add to Cart · {formatRM(budgetValidation.value ?? MIN_BUDGET)}
                    </span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
};
