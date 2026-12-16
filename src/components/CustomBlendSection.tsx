import React, { useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Check,
  CheckCircle,
  ShoppingBag,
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
import { ProductMedia } from './ProductMedia';
import { RevealBlock } from './editorial/Reveal';
import { EDITORIAL_FADE_TRANSITION } from './editorial/motion';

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

export interface CustomBlendSectionProps {
  onCheckout?: () => void;
}

export const CustomBlendSection: React.FC<CustomBlendSectionProps> = React.memo(({ onCheckout }) => {
  const [step, setStep] = useState<StepNumber>(1);
  const [perfumePage, setPerfumePage] = useState<number>(0);
  const [selectedProductId, setSelectedProductId] = useState<string>(PRODUCTS[0].id);
  const [budgetRaw, setBudgetRaw] = useState<string>(String(RECOMMENDED_CUSTOM_BUDGET));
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
  const displayBudget = budgetValidation.value ?? MIN_BUDGET;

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
    setBudgetRaw(String(RECOMMENDED_CUSTOM_BUDGET));
    setBudgetTouched(false);
    setJustAddedSummary(null);
  };

  const steps: Array<{ num: StepNumber; shortLabel: string; label: string }> = [
    { num: 1, shortLabel: 'Scent', label: 'Choose Scent' },
    { num: 2, shortLabel: 'Budget', label: 'Enter Budget' },
    { num: 3, shortLabel: 'Review', label: 'Review & Add' },
  ];

  const handlePrimaryMobileAction = () => {
    if (step === 1) {
      setStep(2);
    } else if (step === 2) {
      handleContinueToReview();
    } else {
      handleAddCustomToCart();
    }
  };

  return (
    <section
      id="custom-blend"
      aria-labelledby="custom-blend-heading"
      className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] pb-16 sm:pb-24 border-b border-[var(--line)]"
    >
      <div className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 pt-6 sm:pt-10 space-y-8">
        {/* Guided Stepper Header + Thin Gold Hairline Progress */}
        <RevealBlock className="space-y-4">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <span
              id="custom-blend-heading"
              className="editorial-section-eyebrow text-[var(--burgundy)]"
            >
              Guided Custom Budget · Step {step} of {steps.length}
            </span>
            <span className="text-sm text-[var(--muted)]">
              Choose any scent and set your whole-ringgit budget.
            </span>
          </div>

          <nav aria-label="Custom budget progress">
            <ol className="grid grid-cols-3 gap-2 sm:gap-3">
              {steps.map((s) => {
                const isCurrent = step === s.num;
                const isCompleted = step > s.num;
                const isClickable = s.num < step || s.num <= 2 || (s.num === 3 && budgetValidation.isValid);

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
                      className={`w-full min-h-[52px] px-2 sm:px-4 py-2 border flex items-center justify-center sm:justify-start gap-2 transition-colors ${
                        isCurrent
                          ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)] cursor-default'
                          : isCompleted
                            ? 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--obsidian)] hover:bg-[var(--white)] cursor-pointer'
                            : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)] cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed'
                      }`}
                    >
                      <span
                        className={`w-5 h-5 text-[11px] font-bold flex items-center justify-center shrink-0 lining-nums ${
                          isCurrent
                            ? 'bg-[var(--white)] text-[var(--obsidian)]'
                            : isCompleted
                              ? 'bg-[var(--obsidian)] text-[var(--white)]'
                              : 'border border-[var(--line)] text-[var(--muted)]'
                        }`}
                      >
                        {isCompleted ? <Check className="w-3 h-3" aria-hidden="true" /> : s.num}
                      </span>
                      <span className="sm:hidden text-[11px] font-semibold uppercase tracking-[0.08em] truncate">
                        {s.shortLabel}
                      </span>
                      <span className="hidden sm:inline text-xs font-semibold uppercase tracking-[0.1em] truncate">
                        {s.label}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ol>

            {/* Thin Gold Hairline Progress Track */}
            <div
              aria-hidden="true"
              data-testid="custom-blend-progress-track"
              className="mt-3 w-full h-[1px] bg-[var(--line)] overflow-hidden"
            >
              <div
                data-testid="custom-blend-progress-fill"
                className="w-full h-full bg-[var(--gold)] origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                style={{
                  transform: `scaleX(${step / steps.length})`,
                }}
              />
            </div>
          </nav>
        </RevealBlock>

        {/* Main 2-Column Workspace: Guided Step Panel Left | Sticky Live Summary Right */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* Left: Step Content */}
          <div className="lg:col-span-8 bg-[var(--white)] border border-[var(--line)] p-5 sm:p-8 min-w-0">
            <AnimatePresence mode="wait" initial={false}>
              {step === 1 && (
                <motion.div
                  key="step-1"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={EDITORIAL_FADE_TRANSITION}
                  className="space-y-6"
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-2 pb-4 border-b border-[var(--line)]">
                    <div>
                      <h2 className="editorial-h3 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
                        1. Choose Your Perfume
                      </h2>
                      <p className="editorial-small text-[var(--muted)] mt-1">
                        Select any of our {PRODUCTS.length} Drop 01 scents.
                      </p>
                    </div>
                    <span className="editorial-label text-xs text-[var(--burgundy)]">
                      {selectedProduct.name}
                    </span>
                  </div>

                  <div
                    role="group"
                    aria-label="Choose fragrance for Custom Budget Blend"
                    className="grid grid-cols-1 sm:grid-cols-3 gap-4"
                  >
                    {visiblePerfumes.map((product) => {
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
                          className={`p-3 border text-left cursor-pointer flex flex-col justify-between gap-3 transition-colors ${
                            isSelected
                              ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                              : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                          }`}
                        >
                          <div className="w-full aspect-[4/5] bg-[var(--tile)] border border-[var(--line)] overflow-hidden">
                            <ProductMedia
                              src={product.image}
                              alt={product.name}
                              name={product.name}
                              family={product.family}
                              loading="lazy"
                              sizes="(max-width: 639px) 82vw, (max-width: 1023px) 30vw, 240px"
                              fit="cover"
                            />
                          </div>

                          <div className="w-full">
                            <span
                              className={`editorial-label text-xs font-normal block ${
                                isSelected ? 'text-[var(--white)]/75' : 'text-[var(--muted)]'
                              }`}
                            >
                              {product.house}
                            </span>

                            <div className="flex items-center justify-between gap-2 mt-1">
                              <strong className="editorial-heading text-sm font-semibold truncate">
                                {product.name}
                              </strong>
                              {isSelected && (
                                <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                              )}
                            </div>
                          </div>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-between gap-3 pt-4 border-t border-[var(--line)]">
                    <button
                      type="button"
                      disabled={safePage === 0}
                      onClick={() => setPerfumePage((p) => Math.max(0, p - 1))}
                      className="editorial-text-link"
                    >
                      <CaretLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Prev</span>
                    </button>

                    <span className="text-xs text-[var(--muted)] lining-nums">
                      {safePage * SCENTS_PER_PAGE + 1}–{safePage * SCENTS_PER_PAGE + visiblePerfumes.length} of {PRODUCTS.length}
                    </span>

                    <button
                      type="button"
                      disabled={safePage >= totalPages - 1}
                      onClick={() => setPerfumePage((p) => Math.min(totalPages - 1, p + 1))}
                      className="editorial-text-link"
                    >
                      <span>Next</span>
                      <CaretRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex justify-end pt-1">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      data-testid="custom-step-next-1"
                      className="editorial-btn editorial-btn-primary w-full sm:w-auto"
                    >
                      <span>Next: Enter Budget</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 2 && (
                <motion.div
                  key="step-2"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={EDITORIAL_FADE_TRANSITION}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-[var(--line)]">
                    <h2 className="editorial-h3 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
                      2. Enter Your Budget (RM)
                    </h2>
                    <p className="editorial-small text-[var(--muted)] mt-1">
                      Enter any whole-RM budget from {formatRM(MIN_BUDGET)}.
                    </p>
                  </div>

                  {/* Same Square Segmented Control Style as Quick View */}
                  <div>
                    <span className="editorial-label text-xs font-semibold uppercase tracking-[0.16em] text-[var(--obsidian)] block mb-2.5">
                      Quick Select Budget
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
                            className={`min-h-[54px] px-3 py-2.5 border text-left transition-colors cursor-pointer flex flex-col justify-center ${
                              isActive
                                ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                            }`}
                          >
                            <span className="flex items-center justify-between gap-1 text-xs font-semibold lining-nums">
                              <span>{formatRM(preset)}</span>
                              {isActive && <Check className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />}
                            </span>
                            <span
                              className={`text-xs font-normal mt-0.5 uppercase tracking-[0.12em] ${
                                isActive ? 'text-[var(--white)]/80' : 'text-[var(--muted)]'
                              }`}
                            >
                              {isRecommended ? 'Best Pick' : 'Preset'}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Custom Whole RM Underline Input */}
                  <div>
                    <label
                      htmlFor="custom-budget-input"
                      className="editorial-label text-xs font-semibold uppercase tracking-[0.16em] text-[var(--obsidian)] block mb-2"
                    >
                      Or Enter Custom Budget (Whole RM Only)
                    </label>
                    <div className="relative max-w-sm">
                      <span
                        aria-hidden="true"
                        className="editorial-heading absolute left-0 top-1/2 -translate-y-1/2 text-sm font-semibold text-[var(--burgundy)] pointer-events-none"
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
                        className="w-full bg-transparent border-0 border-b border-[var(--line)] focus:border-[var(--burgundy)] pl-9 py-2.5 text-base font-semibold text-[var(--obsidian)] lining-nums [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                      />
                    </div>

                    {showBudgetError ? (
                      <p
                        id="custom-budget-error"
                        role="alert"
                        className="mt-2 text-xs text-[var(--burgundy)] font-medium flex items-center gap-1.5"
                      >
                        <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                        <span>{budgetValidation.error}</span>
                      </p>
                    ) : (
                      <p id="custom-budget-hint" className="mt-2 text-xs text-[var(--muted)] lining-nums">
                        Minimum budget {formatRM(MIN_BUDGET)}. Whole RM numbers only.
                      </p>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(1)}
                      className="editorial-text-link"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>
                    <button
                      type="button"
                      onClick={handleContinueToReview}
                      data-testid="custom-step-next-2"
                      className="editorial-btn editorial-btn-primary"
                    >
                      <span>Next: Review Order</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </motion.div>
              )}

              {step === 3 && (
                <motion.div
                  key="step-3"
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  transition={EDITORIAL_FADE_TRANSITION}
                  className="space-y-6"
                >
                  <div className="pb-4 border-b border-[var(--line)]">
                    <h2 className="editorial-h3 uppercase font-semibold tracking-[0.06em] text-[var(--obsidian)]">
                      3. Review &amp; Add to Cart
                    </h2>
                    <p className="editorial-small text-[var(--muted)] mt-1">
                      Confirm your selected perfume and chosen RM budget below.
                    </p>
                  </div>

                  <div className="bg-[var(--cream)] p-5 flex flex-col sm:flex-row items-center gap-5">
                    <div className="w-20 aspect-[4/5] bg-[var(--tile)] shrink-0 overflow-hidden">
                      <ProductMedia
                        src={selectedProduct.image}
                        alt={selectedProduct.name}
                        name={selectedProduct.name}
                        family={selectedProduct.family}
                        loading="lazy"
                        sizes="80px"
                        fit="cover"
                      />
                    </div>
                    <div className="flex-1 w-full space-y-1.5 text-center sm:text-left">
                      <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block">
                        Custom Order Summary
                      </span>
                      <div className="flex flex-wrap items-baseline justify-between gap-2">
                        <strong
                          data-testid="custom-blend-preview-line"
                          className="editorial-heading text-base sm:text-lg font-semibold text-[var(--obsidian)] lining-nums"
                        >
                          {formatCustomBlendTitle(selectedProduct.name, displayBudget)}
                        </strong>
                        <span className="editorial-heading text-xl font-semibold text-[var(--burgundy)] lining-nums">
                          {formatRM(displayBudget)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {justAddedSummary && (
                    <div
                      role="status"
                      data-testid="custom-blend-added-banner"
                      className="p-4 bg-[var(--cream)] border border-[var(--obsidian)] flex flex-wrap items-center justify-between gap-3"
                    >
                      <div className="flex items-center gap-2.5 text-sm text-[var(--obsidian)]">
                        <CheckCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                        <span>
                          Added: <strong>{justAddedSummary}</strong>
                        </span>
                      </div>
                      <div className="flex flex-wrap items-center gap-4">
                        <button
                          type="button"
                          onClick={() => (onCheckout ? onCheckout() : openCheckout())}
                          data-testid="custom-blend-checkout-now"
                          className="editorial-btn editorial-btn-primary !min-h-[40px] !px-4 !py-2"
                        >
                          <span>Order</span>
                        </button>
                        <button
                          type="button"
                          onClick={openDrawer}
                          className="editorial-text-link"
                        >
                          <span>View Cart</span>
                        </button>
                        <button
                          type="button"
                          onClick={handleResetBuilder}
                          className="editorial-text-link"
                        >
                          <span>Reset</span>
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
                    <button
                      type="button"
                      onClick={() => setStep(2)}
                      className="editorial-text-link"
                    >
                      <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                      <span>Back</span>
                    </button>

                    <button
                      type="button"
                      disabled={customBlendUnavailable}
                      onClick={handleAddCustomToCart}
                      data-testid="custom-blend-add-to-cart"
                      className="editorial-btn editorial-btn-primary lining-nums"
                    >
                      <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                      <span>
                        {customBlendUnavailable
                          ? 'Currently Unavailable'
                          : `Custom Blend · ${formatRM(displayBudget)}`}
                      </span>
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          {/* Desktop Right: Sticky Live Summary Panel */}
          <aside
            aria-label="Live custom budget summary"
            data-testid="custom-blend-desktop-summary"
            className="hidden lg:block lg:col-span-4 lg:sticky lg:top-[88px] bg-[var(--cream)] border border-[var(--line)] p-6 space-y-5"
          >
            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line)]">
              <span className="editorial-label text-xs font-semibold text-[var(--burgundy)]">
                Live Budget Summary
              </span>
              <span className="text-xs text-[var(--muted)] lining-nums">
                Step {step} / {steps.length}
              </span>
            </div>

            <div className="flex items-start gap-4">
              <div className="w-16 aspect-[4/5] bg-[var(--tile)] border border-[var(--line)] shrink-0 overflow-hidden">
                <ProductMedia
                  src={selectedProduct.image}
                  alt={selectedProduct.name}
                  name={selectedProduct.name}
                  family={selectedProduct.family}
                  loading="lazy"
                  sizes="64px"
                  fit="cover"
                />
              </div>
              <div className="min-w-0">
                <span className="editorial-label text-xs font-normal text-[var(--muted)] block">
                  {selectedProduct.house}
                </span>
                <p className="editorial-heading text-base font-semibold text-[var(--obsidian)] mt-0.5">
                  {selectedProduct.name}
                </p>
                <p className="text-xs text-[var(--muted)] mt-0.5">{selectedProduct.family}</p>
              </div>
            </div>

            <div className="space-y-2 border-t border-b border-[var(--line)] py-4 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Selected Scent</span>
                <span className="font-semibold text-[var(--obsidian)]">{selectedProduct.name}</span>
              </div>
              <div className="flex items-center justify-between gap-2">
                <span className="text-[var(--muted)]">Order Format</span>
                <span className="font-semibold text-[var(--obsidian)]">Custom Budget</span>
              </div>
              <div className="flex items-baseline justify-between gap-2 pt-2 border-t border-[var(--line)]">
                <span className="editorial-label text-xs text-[var(--obsidian)]">Budget</span>
                <span
                  data-testid="custom-blend-summary-price"
                  className="editorial-heading text-xl font-semibold text-[var(--burgundy)] lining-nums"
                >
                  {formatRM(displayBudget)}
                </span>
              </div>
            </div>

          </aside>
        </div>

        {/* Mobile Bottom Live Summary Bar */}
        <div
          data-testid="custom-blend-mobile-summary"
          className="lg:hidden bg-[var(--cream)] border border-[var(--line)] p-4 flex items-center justify-between gap-3"
        >
          <div className="min-w-0">
            <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block">
              Custom Budget · Step {step}/{steps.length}
            </span>
            <p className="editorial-heading text-sm font-semibold text-[var(--obsidian)] truncate lining-nums">
              {selectedProduct.name} · {formatRM(displayBudget)}
            </p>
          </div>

          <button
            type="button"
            disabled={step === 3 && customBlendUnavailable}
            onClick={handlePrimaryMobileAction}
            className="editorial-btn editorial-btn-primary !min-h-[44px] !px-4 !py-2 shrink-0"
          >
            <span>{step < 3 ? 'Next' : 'Add'}</span>
            <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
});
