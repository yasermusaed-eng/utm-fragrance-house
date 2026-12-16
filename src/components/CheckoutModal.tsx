import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import {
  ArrowLeft,
  ArrowRight,
  CaretLeft,
  CaretRight,
  Check,
  Envelope,
  MapPin,
  Medal,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  Sparkle,
  Tag,
  Trash,
  User,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import {
  EDITORIAL_FADE_TRANSITION,
  EDITORIAL_OVERLAY_TRANSITION,
} from './editorial/motion';
import {
  DROP_CONFIG,
  OIL_CONCENTRATION,
  OIL_CONCENTRATION_HIGH,
  OIL_CONCENTRATION_OPTIONS,
  TIER_NAMES,
  formatRM,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
} from '../config/fragranceConfig';
import {
  DELIVERY_AREA_OPTIONS,
  FREE_DELIVERY_BADGE_TEXT,
  FULFILLMENT_CHECKOUT_HINT,
  HOSTEL_DELIVERY_BADGE_TEXT,
  OTHER_DELIVERY_AREA,
  PAYMENT_METHOD_LABEL,
  UTM_HOSTEL_COLLEGES,
  UTM_HOSTELS_DELIVERY_FEE,
  VOUCHER_CODE_PLACEHOLDER,
  getDeliveryFeeRM,
  getDeliveryStatusLabel,
  isDeliveryArea,
  isFreeDeliveryArea,
  isUtmHostelDeliveryArea,
  normalizeDeliveryArea,
  type DeliveryAreaOption,
} from '../config/pricing';
import { type PageId } from '../config/navigation';
import {
  PRODUCTS,
  SIZE_OPTIONS,
  getProductById,
  getProductPrice,
} from '../data/fragrances';
import { validateVoucherInSheets, type DiscountCode } from '../utils/sheetsApi';
import { useCart } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import {
  cartItemToOrderItem,
  saveMultiItemOrder,
  submitOrderWithResilientSync,
  type OrderRecord,
} from '../utils/orderTracker';
import {
  getCartCapacityError,
  sanitizeServerCapacityError,
  validateMalaysianPhone,
  validateOptionalEmail,
} from '../utils/checkoutValidation';
import {
  clearSavedCustomerPrefs,
  getSavedCustomerPrefs,
  saveCustomerPrefs,
  type HubId,
} from '../utils/customerPreferences';
import {
  disposeConfettiBurst,
  fireManagedConfetti,
} from '../utils/confettiBurst';
import { useIsMobileViewport } from '../hooks/useIsMobileViewport';
import { MobileOrderSheet } from './MobileOrderSheet';
import { CHECKOUT_HUBS } from '../data/checkoutConfig';
import { CheckoutFaqBox } from './checkoutShared';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useOverlayLock } from '../utils/overlayManager';

const ReceiptView = lazyWithRetry(
  () => import('./ReceiptView').then((m) => ({ default: m.ReceiptView })),
  'ReceiptView'
);

interface CheckoutModalProps {
  onNavigatePage?: (page: PageId, param?: string) => void;
}

const SCENTS_PER_PAGE = 3;

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  capacity?: string;
}

export const CheckoutModal: React.FC<CheckoutModalProps> = ({ onNavigatePage }) => {
  const isMobile = useIsMobileViewport();
  if (isMobile) {
    return <MobileOrderSheet onNavigatePage={onNavigatePage} />;
  }
  return <DesktopCheckoutModal onNavigatePage={onNavigatePage} />;
};

const DesktopCheckoutModal: React.FC<CheckoutModalProps> = ({ onNavigatePage }) => {
  const {
    items,
    totalItems,
    subtotal,
    isCheckoutOpen,
    checkoutStep,
    checkoutPreferredSize,
    setCheckoutStep,
    setCheckoutOpen,
    addStandardItem,
    updateQuantity,
    updateStandardSize,
    updateStandardOilPercent,
    removeItem,
    clearCart,
  } = useCart();

  const {
    stockBySize,
    soldOut30ml,
    soldOut50ml,
    refreshPublicStock,
    applyServerStockSnapshot,
  } = usePublicStock();

  useEffect(() => {
    if (isCheckoutOpen) {
      void refreshPublicStock();
    }
  }, [isCheckoutOpen, refreshPublicStock]);

  const [scentPage, setScentPage] = useState(0);
  const [name, setName] = useState(() => getSavedCustomerPrefs()?.name ?? '');
  const [phone, setPhone] = useState(() => getSavedCustomerPrefs()?.phone ?? '');
  const [email, setEmail] = useState(() => getSavedCustomerPrefs()?.email ?? '');
  const [selectedHubId, setSelectedHubId] = useState<HubId>(() => getSavedCustomerPrefs()?.hubId ?? 'meranti');
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAreaOption>(
    () => getSavedCustomerPrefs()?.deliveryArea ?? OTHER_DELIVERY_AREA
  );
  const [selectedHostel, setSelectedHostel] = useState<string>(
    () => getSavedCustomerPrefs()?.collegeHostel || UTM_HOSTEL_COLLEGES[0]
  );
  const [hasRememberedPrefs, setHasRememberedPrefs] = useState<boolean>(
    () => Boolean(getSavedCustomerPrefs()?.name || getSavedCustomerPrefs()?.phone)
  );
  const [notes, setNotes] = useState('');
  const [promoInput, setPromoInput] = useState('');
  const [appliedPromo, setAppliedPromo] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState('');
  const [promoSuccess, setPromoSuccess] = useState('');
  const [isApplyingPromo, setIsApplyingPromo] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);
  const [websiteHp, setWebsiteHp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmittingRef = useRef(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const inStockProducts = useMemo(
    () => PRODUCTS.filter((p) => p.inStock !== false),
    []
  );
  const totalScentPages = Math.max(1, Math.ceil(inStockProducts.length / SCENTS_PER_PAGE));
  const safeScentPage = Math.min(scentPage, totalScentPages - 1);
  const visibleScentChoices = inStockProducts.slice(
    safeScentPage * SCENTS_PER_PAGE,
    safeScentPage * SCENTS_PER_PAGE + SCENTS_PER_PAGE
  );

  const remainingSlots = stockBySize['30ml'].left + stockBySize['50ml'].left;

  const selectedHub = useMemo(
    () => CHECKOUT_HUBS.find((h) => h.id === selectedHubId) || CHECKOUT_HUBS[0],
    [selectedHubId]
  );

  const preDiscountTotal = subtotal;
  const discountAmount = appliedPromo
    ? Math.round(preDiscountTotal * (appliedPromo.discountPercent / 100))
    : 0;
  const deliveryFee = getDeliveryFeeRM(deliveryArea);
  const isDelivery = isDeliveryArea(deliveryArea);
  const grandTotal = Math.max(0, preDiscountTotal - discountAmount) + deliveryFee;

  useEffect(() => {
    if (modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [submittedOrder, checkoutStep]);

  useEffect(() => () => {
    disposeConfettiBurst();
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
  }, []);

  const navigateOrHash = (page: PageId, param?: string) => {
    setCheckoutOpen(false);
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      if (onNavigatePage) {
        onNavigatePage(page, param);
      } else {
        window.location.hash = param || page;
      }
    }, 120);
  };

  const handleGoToCustomBlend = () => navigateOrHash('custom-blend');

  const handleOpenChange = (open: boolean) => {
    setCheckoutOpen(open);
    if (!open) {
      disposeConfettiBurst();
      setSubmittedOrder(null);
      setErrors({});
    }
  };

  const handleValidatePhoneBlur = () => {
    if (!phone.trim()) return;
    const res = validateMalaysianPhone(phone);
    setErrors((prev) => ({ ...prev, phone: res.isValid ? undefined : res.error }));
  };

  const handleValidateEmailBlur = () => {
    const res = validateOptionalEmail(email);
    setErrors((prev) => ({ ...prev, email: res.isValid ? undefined : res.error }));
  };

  const handleClearRemembered = () => {
    clearSavedCustomerPrefs();
    setName('');
    setPhone('');
    setEmail('');
    setSelectedHubId('meranti');
    setDeliveryArea(OTHER_DELIVERY_AREA);
    setSelectedHostel(UTM_HOSTEL_COLLEGES[0]);
    setHasRememberedPrefs(false);
    setErrors({});
    nameInputRef.current?.focus();
  };

  const handleApplyPromo = async () => {
    if (isApplyingPromo) return;
    setPromoError('');
    setPromoSuccess('');
    if (!promoInput.trim()) {
      setPromoError('Please enter a survey discount code.');
      return;
    }
    setIsApplyingPromo(true);
    try {
      const result = await validateVoucherInSheets(promoInput);
      if (!result.isValid || !result.discount) {
        setAppliedPromo(null);
        setPromoError(result.message);
        return;
      }
      setAppliedPromo(result.discount);
      const savedRm = Math.round(preDiscountTotal * (result.discount.discountPercent / 100));
      setPromoSuccess(
        `Survey Discount Applied (${result.discount.discountPercent}% off · -${formatRM(savedRm)})`
      );
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleContinueFromStep1 = () => {
    const nextErrors: FieldErrors = {};
    if (items.length === 0) {
      nextErrors.capacity = 'Select at least one fragrance bottle to continue.';
    }
    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      return;
    }
    setErrors({});
    setCheckoutStep(2);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || submittedOrder) return;

    const nextErrors: FieldErrors = {};

    if (!name.trim()) {
      nextErrors.name = 'Please enter your full name.';
    }

    const phoneResult = validateMalaysianPhone(phone);
    if (!phoneResult.isValid) {
      nextErrors.phone = phoneResult.error;
    }

    const emailResult = validateOptionalEmail(email);
    if (!emailResult.isValid) {
      nextErrors.email = emailResult.error;
    }

    const hasCustom = items.some((i) => i.type === 'custom');
    const capacityError = getCartCapacityError(items, stockBySize);
    if (capacityError) {
      nextErrors.capacity = capacityError;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.capacity && items.length === 0) {
        setCheckoutStep(1);
      } else if (nextErrors.name) {
        nameInputRef.current?.focus();
      } else if (nextErrors.phone) {
        phoneInputRef.current?.focus();
      } else if (nextErrors.email) {
        emailInputRef.current?.focus();
      }
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      const orderItems = items.map(cartItemToOrderItem);
      const localSaved = saveMultiItemOrder({
        studentName: name.trim(),
        studentPhone: phoneResult.normalized,
        studentEmail: email.trim() || undefined,
        collegeHostel: isUtmHostelDeliveryArea(deliveryArea) ? selectedHostel : 'Campus Hub',
        items: orderItems,
        originalPrice: preDiscountTotal,
        discountCode: appliedPromo?.code,
        discountAmount,
        totalPrice: grandTotal,
        pickupStation: isUtmHostelDeliveryArea(deliveryArea)
          ? selectedHostel
          : isFreeDeliveryArea(deliveryArea)
            ? deliveryArea
            : selectedHub.name,
        deliveryArea,
        notes: notes.trim(),
      });

      const syncedOrder = await submitOrderWithResilientSync(localSaved, websiteHp);
      if (syncedOrder.stockRejected) {
        applyServerStockSnapshot(syncedOrder.serverStockBySize);
        void refreshPublicStock();
        setErrors({
          capacity: sanitizeServerCapacityError(syncedOrder.rejectionMessage, hasCustom),
        });
        return;
      }
      if (syncedOrder.voucherRejected) {
        setAppliedPromo(null);
        setPromoSuccess('');
        setPromoError(syncedOrder.rejectionMessage || 'This code has already been used');
        return;
      }
      if (syncedOrder.serverStockBySize) {
        applyServerStockSnapshot(syncedOrder.serverStockBySize);
      }

      saveCustomerPrefs({
        name: name.trim(),
        phone: phoneResult.normalized,
        email: email.trim(),
        hubId: selectedHubId,
        deliveryArea,
        ...(isUtmHostelDeliveryArea(deliveryArea) ? { collegeHostel: selectedHostel } : {}),
      });
      setHasRememberedPrefs(true);

      clearCart();
      setAppliedPromo(null);
      setPromoInput('');
      setPromoSuccess('');
      setNotes('');
      setSubmittedOrder(syncedOrder);

      void fireManagedConfetti();
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const handleCloseDone = () => {
    disposeConfettiBurst();
    setCheckoutOpen(false);
    setSubmittedOrder(null);
    setErrors({});
    setNotes('');
    setAppliedPromo(null);
    setPromoInput('');
    setPromoSuccess('');
  };

  const currentPhase: 1 | 2 | 3 = submittedOrder ? 3 : checkoutStep;
  useOverlayLock(isCheckoutOpen, 'checkout-modal');

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={isCheckoutOpen} onOpenChange={handleOpenChange}>
        {isCheckoutOpen && (
          <Dialog.Portal>
            <Dialog.Overlay asChild>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={EDITORIAL_OVERLAY_TRANSITION}
                className="no-print fixed inset-0 z-50 bg-black/35 backdrop-blur-[2px]"
              />
            </Dialog.Overlay>
            <Dialog.Content asChild>
              <motion.div
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                transition={EDITORIAL_FADE_TRANSITION}
                  data-testid="checkout-modal-content"
                  className="editorial-scope editorial-dialog-frame fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 print:static print:left-auto print:top-auto print:translate-x-0 print:translate-y-0 print:w-full print:max-w-full print:max-h-none print:overflow-visible print:border-0 print:bg-[var(--white)] bg-[var(--white)] text-[var(--obsidian)] border border-[var(--line)] overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
                >
                  {/* Header + 3-Tab Stepper */}
                  <div className="no-print px-5 py-4 sm:px-7 sm:py-5 bg-[var(--white)] border-b border-[var(--line)] space-y-4 shrink-0">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3.5 min-w-0">
                        <div className="w-10 h-10 bg-[var(--cream)] border border-[var(--line)] flex items-center justify-center text-[var(--obsidian)] shrink-0">
                          <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                        </div>
                        <div className="min-w-0">
                          <Dialog.Title className="editorial-heading text-lg sm:text-xl font-semibold tracking-tight text-[var(--obsidian)] leading-tight">
                            {submittedOrder
                              ? 'Order Confirmation & Receipt'
                              : currentPhase === 1
                                ? 'Select Your Bottles'
                                : isDelivery
                                  ? 'Campus Delivery Checkout'
                                  : 'Campus Pickup Checkout'}
                          </Dialog.Title>
                          <Dialog.Description className="text-xs text-[var(--muted)] mt-0.5">
                            {submittedOrder
                              ? `Order ${submittedOrder.id} · ${getDeliveryStatusLabel(submittedOrder.deliveryArea)} · ${PAYMENT_METHOD_LABEL}`
                              : `${DROP_CONFIG.dropNumber} · ${getDeliveryStatusLabel(deliveryArea)} · ${PAYMENT_METHOD_LABEL}`}
                          </Dialog.Description>
                        </div>
                      </div>

                      <Dialog.Close asChild>
                        <button
                          type="button"
                          aria-label="Close checkout dialog"
                          className="w-11 h-11 border border-[var(--line)] bg-[var(--white)] text-[var(--obsidian)] hover:border-[var(--obsidian)] hover:text-[var(--burgundy)] flex items-center justify-center cursor-pointer shrink-0 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                        >
                          <X className="w-5 h-5" aria-hidden="true" />
                        </button>
                      </Dialog.Close>
                    </div>

                    {/* 3-Tab Stepper */}
                    <ol
                      aria-label="Checkout progress"
                      data-testid="checkout-progress"
                      className="grid grid-cols-3 gap-2.5 text-xs"
                    >
                      {[
                        { step: 1 as const, shortLabel: 'Scents', label: '1. Select Scents' },
                        {
                          step: 2 as const,
                          shortLabel: isDelivery ? 'Delivery' : 'Pickup',
                          label: isDelivery ? '2. Delivery Details' : '2. Pickup Details',
                        },
                        { step: 3 as const, shortLabel: 'Receipt', label: '3. Confirmed Receipt' },
                      ].map((phase) => {
                        const isDone = currentPhase > phase.step;
                        const isActive = currentPhase === phase.step;
                        const canClickTab = !submittedOrder && phase.step !== 3;
                        const stepClass = `relative w-full min-h-[42px] px-3 py-2 border flex items-center justify-center sm:justify-start gap-2 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${isActive
                          ? 'bg-[var(--obsidian)] border-[var(--obsidian)] text-[var(--white)]'
                          : isDone
                            ? 'bg-[var(--cream)] border-[var(--obsidian)]/30 text-[var(--obsidian)] hover:border-[var(--obsidian)]'
                            : 'bg-[var(--white)] border-[var(--line)] text-[var(--muted)]'
                          }`;

                        const badge = (
                          <span
                            className={`w-5 h-5 text-xs font-bold flex items-center justify-center shrink-0 lining-nums ${isDone
                              ? 'bg-[var(--burgundy)] text-[var(--white)]'
                              : isActive
                                ? 'bg-[var(--gold)] text-[var(--obsidian)]'
                                : 'bg-[var(--cream)] text-[var(--muted)] border border-[var(--line)]'
                              }`}
                          >
                            {isDone ? <Check className="w-3.5 h-3.5" aria-hidden="true" /> : phase.step}
                          </span>
                        );

                        return (
                          <li key={phase.step}>
                            {canClickTab ? (
                              <button
                                type="button"
                                onClick={() => {
                                  if (phase.step === 1) {
                                    setErrors({});
                                    setCheckoutStep(1);
                                  } else {
                                    handleContinueFromStep1();
                                  }
                                }}
                                aria-current={isActive ? 'step' : undefined}
                                className={`${stepClass} cursor-pointer`}
                              >
                                {badge}
                                <span className="sm:hidden font-semibold">{phase.shortLabel}</span>
                                <span className="hidden sm:inline font-semibold">{phase.label}</span>
                              </button>
                            ) : (
                              <div aria-current={isActive ? 'step' : undefined} className={stepClass}>
                                {badge}
                                <span className="sm:hidden font-semibold">{phase.shortLabel}</span>
                                <span className="hidden sm:inline font-semibold">{phase.label}</span>
                              </div>
                            )}
                          </li>
                        );
                      })}
                    </ol>
                  </div>

                  {/* Modal Body */}
                  <div ref={modalBodyRef} className="p-5 sm:p-7 overflow-y-auto flex-1 bg-[var(--white)]">
                    <AnimatePresence mode="wait">
                      {submittedOrder ? (
                        <motion.div
                          key="checkout-tab-receipt"
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -14 }}
                          transition={EDITORIAL_FADE_TRANSITION}
                        >
                          <Suspense fallback={null}>
                            <ReceiptView order={submittedOrder} onDone={handleCloseDone} />
                          </Suspense>
                        </motion.div>
                      ) : checkoutStep === 1 ? (
                        <motion.div
                          key="checkout-tab-1"
                          initial={{ opacity: 0, x: -14 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: 14 }}
                          transition={EDITORIAL_FADE_TRANSITION}
                          className="space-y-5"
                        >
                          {errors.capacity && (
                            <div
                              role="alert"
                              className="p-3.5 bg-[var(--cream)] border border-[var(--burgundy)] text-xs text-[var(--burgundy)] flex items-center gap-2"
                            >
                              <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                              <span>{errors.capacity}</span>
                            </div>
                          )}

                          {/* Quick-Add Perfume Grid (Max 3 bottles visible at once) */}
                          <div className="space-y-3">
                            <div>
                              <h3 className="editorial-label text-[11px] text-[var(--obsidian)]">
                                Tap Any Perfume to Select or Remove
                              </h3>
                              <p className="text-xs text-[var(--muted)] mt-0.5">
                                Tap once to add — tap an active card again to remove, or customize size &amp; oil below.
                              </p>
                            </div>

                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                              {visibleScentChoices.map((product) => {
                                const matchingStandardLines = items.filter(
                                  (i) => i.type === 'standard' && i.productId === product.id
                                );
                                const inCartCount = matchingStandardLines.reduce(
                                  (s, i) => s + i.quantity,
                                  0
                                );
                                const isSelected = inCartCount > 0;
                                const isTopPick = product.id === inStockProducts[0]?.id;
                                const price30 = getProductPrice(product, '30ml');
                                const price50 = getProductPrice(product, '50ml');

                                return (
                                  <button
                                    key={product.id}
                                    type="button"
                                    aria-pressed={isSelected}
                                    aria-label={
                                      isSelected
                                        ? `Remove ${product.name} from order`
                                        : `Add ${product.name} to order`
                                    }
                                    onClick={() => {
                                      setErrors((prev) => ({ ...prev, capacity: undefined }));
                                      if (isSelected) {
                                        matchingStandardLines.forEach((line) => removeItem(line.id));
                                      } else {
                                        addStandardItem(
                                          product,
                                          checkoutPreferredSize,
                                          1,
                                          OIL_CONCENTRATION
                                        );
                                      }
                                    }}
                                    className={`group min-h-[76px] p-3.5 border text-left cursor-pointer flex flex-col justify-between transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${isSelected
                                      ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                      : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                      }`}
                                  >
                                    <div className="flex items-center justify-between gap-1">
                                      <span className={`editorial-label text-[10px] truncate ${isSelected ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>
                                        {isTopPick ? `${product.family} · Top Pick` : product.family}
                                      </span>
                                      {isSelected && (
                                        <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[var(--gold)] text-[var(--obsidian)] text-xs font-bold lining-nums">
                                          <span>{inCartCount}</span>
                                          <X className="w-3 h-3" aria-hidden="true" />
                                        </span>
                                      )}
                                    </div>
                                    <strong className={`editorial-heading text-xs font-bold line-clamp-1 mt-0.5 ${isSelected ? 'text-[var(--white)]' : 'text-[var(--obsidian)]'}`}>
                                      {product.name}
                                    </strong>
                                    <span className={`text-xs font-semibold mt-1 lining-nums ${isSelected ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'}`}>
                                      {isSelected
                                        ? 'Selected · Tap to remove'
                                        : `30ml ${formatRM(price30)} · 50ml ${formatRM(price50)}`}
                                    </span>
                                  </button>
                                );
                              })}
                            </div>

                            {totalScentPages > 1 && (
                              <div className="flex items-center justify-between gap-2 pt-1">
                                <button
                                  type="button"
                                  disabled={safeScentPage === 0}
                                  onClick={() => setScentPage((p) => Math.max(0, p - 1))}
                                  className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3 !py-1.5"
                                >
                                  <CaretLeft className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Prev 3</span>
                                </button>
                                <span className="text-xs text-[var(--muted)] lining-nums">
                                  {safeScentPage * SCENTS_PER_PAGE + 1}–{safeScentPage * SCENTS_PER_PAGE + visibleScentChoices.length} of {inStockProducts.length} scents
                                </span>
                                <button
                                  type="button"
                                  disabled={safeScentPage >= totalScentPages - 1}
                                  onClick={() => setScentPage((p) => Math.min(totalScentPages - 1, p + 1))}
                                  className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3 !py-1.5"
                                >
                                  <span>Next 3</span>
                                  <CaretRight className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            )}
                          </div>

                          {/* Selected Bottles Configuration */}
                          {items.length > 0 && (
                            <div className="space-y-3">
                              <h3 className="editorial-label text-[11px] text-[var(--obsidian)]">
                                Your Selected Bottles ({totalItems})
                              </h3>
                              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                                {items.map((item) => {
                                  const lineTotal = item.unitPrice * item.quantity;
                                  if (item.type === 'custom') {
                                    return (
                                      <div
                                        key={item.id}
                                        data-item-type="custom"
                                        className="bg-[var(--cream)] p-4 border border-[var(--line)] flex flex-col justify-between gap-3"
                                      >
                                        <div className="flex items-start justify-between gap-2">
                                          <div className="min-w-0">
                                            <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block">
                                              Custom Budget
                                            </span>
                                            <strong className="text-sm font-bold text-[var(--obsidian)] block mt-0.5 break-words [overflow-wrap:anywhere]">
                                              {item.name}
                                            </strong>
                                            {item.notes && (
                                              <p className="text-xs font-normal text-[var(--muted)] italic mt-1 break-words [overflow-wrap:anywhere]">
                                                Note: &ldquo;{item.notes}&rdquo;
                                              </p>
                                            )}
                                          </div>
                                          <strong className="editorial-heading text-base font-bold text-[var(--burgundy)] lining-nums shrink-0">
                                            {formatRM(lineTotal)}
                                          </strong>
                                        </div>

                                        <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                                          <div className="flex items-center gap-1.5">
                                            <button
                                              type="button"
                                              onClick={() => updateQuantity(item.id, -1)}
                                              disabled={item.quantity <= 1}
                                              aria-label={`Decrease quantity for ${item.name}`}
                                              className="w-11 h-11 bg-[var(--white)] border border-[var(--line)] text-[var(--obsidian)] hover:border-[var(--obsidian)] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                                            >
                                              <Minus className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                            <span className="w-6 text-center text-xs font-bold text-[var(--obsidian)] lining-nums">
                                              {item.quantity}
                                            </span>
                                            <button
                                              type="button"
                                              onClick={() => updateQuantity(item.id, 1)}
                                              aria-label={`Increase quantity for ${item.name}`}
                                              className="w-11 h-11 bg-[var(--white)] border border-[var(--line)] text-[var(--obsidian)] hover:border-[var(--obsidian)] flex items-center justify-center cursor-pointer"
                                            >
                                              <Plus className="w-4 h-4" aria-hidden="true" />
                                            </button>
                                          </div>
                                          <button
                                            type="button"
                                            onClick={() => removeItem(item.id)}
                                            aria-label={`Remove ${item.name}`}
                                            className="min-h-[44px] px-3 text-xs text-[var(--burgundy)] hover:text-[var(--obsidian)] inline-flex items-center gap-1 cursor-pointer"
                                          >
                                            <Trash className="w-4 h-4" aria-hidden="true" />
                                            <span>Remove</span>
                                          </button>
                                        </div>
                                      </div>
                                    );
                                  }

                                  const prod = getProductById(item.productId);
                                  const intenseDelta = getIntenseUpgradeDelta(item.productId, item.size);

                                  return (
                                    <div
                                      key={item.id}
                                      data-item-type="standard"
                                      className="bg-[var(--cream)] p-4 border border-[var(--line)] space-y-3"
                                    >
                                      <div className="flex items-start justify-between gap-2">
                                        <div>
                                          <strong className="text-sm font-bold text-[var(--obsidian)] block">
                                            {item.name}
                                          </strong>
                                          <span className="text-xs text-[var(--muted)] block">
                                            {item.house} · {item.size} ·{' '}
                                            <span className="text-[var(--obsidian)] font-medium">
                                              {item.tierName || getTierName(item.oilPercent === 50 ? 50 : 30)}
                                            </span>{' '}
                                            ({item.oilPercent}% oil)
                                          </span>
                                        </div>
                                        <strong className="editorial-heading text-base font-bold text-[var(--burgundy)] lining-nums shrink-0">
                                          {formatRM(lineTotal)}
                                        </strong>
                                      </div>

                                      <div className="grid grid-cols-2 gap-2">
                                        {SIZE_OPTIONS.map((opt) => {
                                          const isSizeSoldOut = opt.size === '30ml' ? soldOut30ml : soldOut50ml;
                                          const isSelectedSize = item.size === opt.size;
                                          return (
                                            <button
                                              key={opt.size}
                                              type="button"
                                              disabled={isSizeSoldOut && !isSelectedSize}
                                              onClick={() => updateStandardSize(item.id, opt.size)}
                                              aria-pressed={isSelectedSize}
                                              className={`min-h-[44px] px-2.5 py-2 border text-xs font-bold cursor-pointer active:translate-y-[1px] lining-nums disabled:opacity-40 disabled:cursor-not-allowed flex flex-col items-center justify-center leading-tight transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                                isSelectedSize
                                                  ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                                  : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                              }`}
                                            >
                                              <span>
                                                {opt.size}
                                                {isSizeSoldOut
                                                  ? ' · Sold out'
                                                  : prod
                                                    ? ` · ${formatRM(getCatalogPrice(prod.id, opt.size, item.oilPercent === 50 ? 50 : 30))}`
                                                    : ''}
                                              </span>
                                              {opt.badge && !isSizeSoldOut && (
                                                <span
                                                  className={`text-[10px] font-semibold uppercase tracking-[0.08em] mt-0.5 ${
                                                    isSelectedSize ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'
                                                  }`}
                                                >
                                                  {opt.badge}
                                                </span>
                                              )}
                                            </button>
                                          );
                                        })}
                                      </div>

                                      <div className="grid grid-cols-2 gap-2">
                                        {OIL_CONCENTRATION_OPTIONS.map((conc) => {
                                          const isSelectedConc = item.oilPercent === conc;
                                          return (
                                            <button
                                              key={conc}
                                              type="button"
                                              onClick={() => updateStandardOilPercent(item.id, conc)}
                                              aria-pressed={isSelectedConc}
                                              className={`min-h-[44px] px-2.5 py-2 border text-xs font-bold cursor-pointer active:translate-y-[1px] flex flex-col items-center justify-center leading-tight lining-nums transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                                isSelectedConc
                                                  ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                                  : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                              }`}
                                            >
                                              <span>
                                                {conc === OIL_CONCENTRATION_HIGH
                                                  ? `${TIER_NAMES.intense} (+${formatRM(intenseDelta)})`
                                                  : TIER_NAMES.signature}
                                              </span>
                                              <span className={`text-[11px] font-medium inline-flex items-center gap-1 ${isSelectedConc ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>
                                                <span>{conc}% oil</span>
                                                {conc === OIL_CONCENTRATION && (
                                                  <span className={`text-[10px] font-semibold uppercase tracking-[0.06em] ${isSelectedConc ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'}`}>
                                                    · Best Pick
                                                  </span>
                                                )}
                                              </span>
                                            </button>
                                          );
                                        })}
                                      </div>

                                      <div className="flex items-center justify-between pt-2 border-t border-[var(--line)]">
                                        <div className="flex items-center gap-1.5">
                                          <button
                                            type="button"
                                            onClick={() => updateQuantity(item.id, -1)}
                                            disabled={item.quantity <= 1}
                                            aria-label={`Decrease quantity for ${item.name} ${item.size}`}
                                            className="w-11 h-11 bg-[var(--white)] border border-[var(--line)] text-[var(--obsidian)] hover:border-[var(--obsidian)] flex items-center justify-center disabled:opacity-40 cursor-pointer"
                                          >
                                            <Minus className="w-4 h-4" aria-hidden="true" />
                                          </button>
                                          <span className="w-6 text-center text-xs font-bold text-[var(--obsidian)] lining-nums">
                                            {item.quantity}
                                          </span>
                                          <button
                                            type="button"
                                            onClick={() => updateQuantity(item.id, 1)}
                                            aria-label={`Increase quantity for ${item.name} ${item.size}`}
                                            className="w-11 h-11 bg-[var(--white)] border border-[var(--line)] text-[var(--obsidian)] hover:border-[var(--obsidian)] flex items-center justify-center cursor-pointer"
                                          >
                                            <Plus className="w-4 h-4" aria-hidden="true" />
                                          </button>
                                        </div>
                                        <button
                                          type="button"
                                          onClick={() => removeItem(item.id)}
                                          aria-label={`Remove ${item.name} ${item.size}`}
                                          className="min-h-[44px] px-3 text-xs text-[var(--burgundy)] hover:text-[var(--obsidian)] inline-flex items-center gap-1 cursor-pointer"
                                        >
                                          <Trash className="w-4 h-4" aria-hidden="true" />
                                          <span>Remove</span>
                                        </button>
                                      </div>
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          <CheckoutFaqBox />

                          {/* Step 1 Footer Bar */}
                          <div className="pt-4 border-t border-[var(--line)] flex flex-wrap items-center justify-between gap-3">
                            <button
                              type="button"
                              onClick={handleGoToCustomBlend}
                              className="min-h-[44px] text-xs text-[var(--burgundy)] hover:text-[var(--obsidian)] underline cursor-pointer text-left"
                            >
                              Want a custom bottle crafted to your own RM budget? Open Custom Budget Blend →
                            </button>

                            <div className="flex items-center gap-4 ml-auto">
                              <div className="text-right">
                                <span className="editorial-label text-[10px] text-[var(--muted)] block">
                                  Subtotal
                                </span>
                                <strong className="editorial-heading text-xl font-bold text-[var(--obsidian)] lining-nums">
                                  {formatRM(preDiscountTotal)}
                                </strong>
                              </div>
                              <button
                                type="button"
                                onClick={handleContinueFromStep1}
                                className="editorial-btn editorial-btn-primary !min-h-[48px]"
                              >
                                <span>Continue to Pickup &amp; Delivery</span>
                                <ArrowRight className="w-4 h-4" aria-hidden="true" />
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        /* TAB 2: Pickup Details & Final Order Submission */
                        <motion.form
                          key="checkout-tab-2"
                          initial={{ opacity: 0, x: 14 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, x: -14 }}
                          transition={EDITORIAL_FADE_TRANSITION}
                          onSubmit={handleSubmit}
                          noValidate
                          className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start"
                        >
                          <input
                            type="text"
                            name="websiteHp"
                            value={websiteHp}
                            onChange={(e) => setWebsiteHp(e.target.value)}
                            tabIndex={-1}
                            autoComplete="off"
                            aria-hidden="true"
                            className="sr-only"
                          />
                          <div className="lg:col-span-7 space-y-5">
                            {errors.capacity && (
                              <div
                                role="alert"
                                className="p-3.5 bg-[var(--cream)] border border-[var(--burgundy)] text-xs text-[var(--burgundy)] flex items-center gap-2"
                              >
                                <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                                <span>{errors.capacity}</span>
                              </div>
                            )}

                            {/* Full Name */}
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <label
                                  htmlFor="checkout-name"
                                  className="editorial-label text-[11px] text-[var(--obsidian)] block"
                                >
                                  Full Name <span className="text-[var(--burgundy)]">*</span>
                                </label>
                                {hasRememberedPrefs && (
                                  <button
                                    type="button"
                                    onClick={handleClearRemembered}
                                    data-testid="checkout-clear-saved-prefs"
                                    className="text-[11px] font-medium text-[var(--burgundy)] hover:text-[var(--obsidian)] underline underline-offset-2 cursor-pointer"
                                  >
                                    Clear saved
                                  </button>
                                )}
                              </div>
                              <div className="relative">
                                <User
                                  className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                  aria-hidden="true"
                                />
                                <input
                                  ref={nameInputRef}
                                  id="checkout-name"
                                  type="text"
                                  autoComplete="name"
                                  maxLength={80}
                                  required
                                  value={name}
                                  onChange={(e) => {
                                    setName(e.target.value);
                                    if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                                  }}
                                  aria-invalid={Boolean(errors.name)}
                                  aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                                  placeholder="e.g. Ahmad Syafiq"
                                  className={`editorial-input !pl-10 ${errors.name
                                    ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]'
                                    : ''
                                    }`}
                                />
                              </div>
                              {errors.name && (
                                <p
                                  id="checkout-name-error"
                                  role="alert"
                                  className="mt-1.5 text-xs text-[var(--burgundy)] flex items-center gap-1.5"
                                >
                                  <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>{errors.name}</span>
                                </p>
                              )}
                            </div>

                            {/* Malaysian WhatsApp Phone */}
                            <div>
                              <label
                                htmlFor="checkout-phone"
                                className="editorial-label text-[11px] text-[var(--obsidian)] block mb-1.5"
                              >
                                Malaysian WhatsApp Number (+60) <span className="text-[var(--burgundy)]">*</span>
                              </label>
                              <div className="relative">
                                <Phone
                                  className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                  aria-hidden="true"
                                />
                                <input
                                  ref={phoneInputRef}
                                  id="checkout-phone"
                                  type="tel"
                                  autoComplete="tel"
                                  inputMode="tel"
                                  maxLength={24}
                                  required
                                  value={phone}
                                  onChange={(e) => {
                                    setPhone(e.target.value);
                                    if (errors.phone) setErrors((p) => ({ ...p, phone: undefined }));
                                  }}
                                  onBlur={handleValidatePhoneBlur}
                                  aria-invalid={Boolean(errors.phone)}
                                  aria-describedby={errors.phone ? 'checkout-phone-error' : 'checkout-phone-hint'}
                                  placeholder="e.g. +6012-345 6789 or 011-12345678"
                                  className={`editorial-input !pl-10 lining-nums ${errors.phone
                                    ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]'
                                    : ''
                                    }`}
                                />
                              </div>
                              {errors.phone ? (
                                <p
                                  id="checkout-phone-error"
                                  role="alert"
                                  className="mt-1.5 text-xs text-[var(--burgundy)] flex items-center gap-1.5"
                                >
                                  <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>{errors.phone}</span>
                                </p>
                              ) : (
                                <p id="checkout-phone-hint" className="mt-1.5 text-xs text-[var(--muted)]">
                                  Requires a valid Malaysian mobile number (+60 / 01X).
                                </p>
                              )}
                            </div>

                            {/* Optional Email */}
                            <div>
                              <label
                                htmlFor="checkout-email"
                                className="editorial-label text-[11px] text-[var(--obsidian)] block mb-1.5"
                              >
                                Email Address <span className="text-[var(--muted)] font-normal">(Optional)</span>
                              </label>
                              <div className="relative">
                                <Envelope
                                  className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                  aria-hidden="true"
                                />
                                <input
                                  ref={emailInputRef}
                                  id="checkout-email"
                                  type="email"
                                  autoComplete="email"
                                  inputMode="email"
                                  maxLength={254}
                                  value={email}
                                  onChange={(e) => {
                                    setEmail(e.target.value);
                                    if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                                  }}
                                  onBlur={handleValidateEmailBlur}
                                  aria-invalid={Boolean(errors.email)}
                                  aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                                  placeholder="e.g. student@graduate.utm.my"
                                  className={`editorial-input !pl-10 ${errors.email
                                    ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]'
                                    : ''
                                    }`}
                                />
                              </div>
                              {errors.email && (
                                <p
                                  id="checkout-email-error"
                                  role="alert"
                                  className="mt-1.5 text-xs text-[var(--burgundy)] flex items-center gap-1.5"
                                >
                                  <WarningCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
                                  <span>{errors.email}</span>
                                </p>
                              )}
                            </div>

                            {/* Optional VIP Voucher Code */}
                            <div>
                              <label
                                htmlFor="checkout-promo"
                                className="editorial-label text-[11px] text-[var(--obsidian)] block mb-1.5"
                              >
                                Discount Code from Survey <span className="text-[var(--muted)] font-normal">(Optional)</span>
                              </label>
                              <div className="flex gap-2">
                                <div className="relative flex-1">
                                  <Tag
                                    className="w-4 h-4 text-[var(--muted)] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                                    aria-hidden="true"
                                  />
                                  <input
                                    id="checkout-promo"
                                    type="text"
                                    autoCapitalize="characters"
                                    autoComplete="off"
                                    maxLength={32}
                                    value={promoInput}
                                    onChange={(e) => {
                                      setPromoInput(e.target.value.toUpperCase());
                                      setPromoError('');
                                    }}
                                    onKeyDown={(e) => {
                                      if (e.key === 'Enter') {
                                        e.preventDefault();
                                        handleApplyPromo();
                                      }
                                    }}
                                    placeholder={VOUCHER_CODE_PLACEHOLDER}
                                    className="editorial-input !pl-10 uppercase"
                                  />
                                </div>
                                <button
                                  type="button"
                                  onClick={() => void handleApplyPromo()}
                                  disabled={isApplyingPromo}
                                  className="editorial-btn editorial-btn-secondary !min-h-[46px] !px-4 shrink-0"
                                >
                                  {isApplyingPromo ? 'Checking...' : 'Apply'}
                                </button>
                              </div>
                              {promoError && (
                                <p className="mt-1.5 text-xs text-[var(--burgundy)]">{promoError}</p>
                              )}
                              {promoSuccess && (
                                <p className="mt-1.5 text-xs text-[var(--obsidian)] font-semibold">{promoSuccess}</p>
                              )}
                            </div>

                            {/* Delivery Area Selector (Dropdown) */}
                            <div>
                              <div className="flex items-center justify-between gap-2 mb-1.5">
                                <label
                                  htmlFor="checkout-delivery-area"
                                  className="editorial-label text-[11px] text-[var(--obsidian)] block"
                                >
                                  Delivery Area
                                </label>
                                {isFreeDeliveryArea(deliveryArea) ? (
                                  <span
                                    data-testid="checkout-delivery-status"
                                    className="text-xs font-semibold text-[var(--burgundy)]"
                                  >
                                    {FREE_DELIVERY_BADGE_TEXT}
                                  </span>
                                ) : isUtmHostelDeliveryArea(deliveryArea) ? (
                                  <span
                                    data-testid="checkout-delivery-status"
                                    className="text-xs font-semibold text-[var(--burgundy)]"
                                  >
                                    {HOSTEL_DELIVERY_BADGE_TEXT}
                                  </span>
                                ) : null}
                              </div>
                              <select
                                id="checkout-delivery-area"
                                data-testid="delivery-area-select"
                                value={deliveryArea}
                                onChange={(e) => setDeliveryArea(normalizeDeliveryArea(e.target.value))}
                                className="editorial-input cursor-pointer"
                              >
                                {DELIVERY_AREA_OPTIONS.map((area) => (
                                  <option key={area} value={area}>
                                    {isFreeDeliveryArea(area)
                                      ? `${area} (Free delivery)`
                                      : isUtmHostelDeliveryArea(area)
                                        ? `${area} (+${formatRM(UTM_HOSTELS_DELIVERY_FEE)} per delivery)`
                                        : 'Other area (Campus pickup only)'}
                                  </option>
                                ))}
                              </select>
                              <p className="text-xs text-[var(--muted)] mt-1.5">
                                {FULFILLMENT_CHECKOUT_HINT}
                              </p>
                            </div>

                            {isUtmHostelDeliveryArea(deliveryArea) && (
                              <div>
                                <label
                                  htmlFor="checkout-utm-hostel"
                                  className="editorial-label text-[11px] text-[var(--obsidian)] block mb-1.5"
                                >
                                  Select UTM Hostel (Kolej Kediaman)
                                </label>
                                <select
                                  id="checkout-utm-hostel"
                                  data-testid="utm-hostel-select"
                                  value={selectedHostel}
                                  onChange={(e) => setSelectedHostel(e.target.value)}
                                  className="editorial-input cursor-pointer"
                                >
                                  {UTM_HOSTEL_COLLEGES.map((college) => (
                                    <option key={college} value={college}>
                                      {college}
                                    </option>
                                  ))}
                                  <option value="Other UTM Hostel">
                                    Other UTM Hostel (specify in notes)
                                  </option>
                                </select>
                              </div>
                            )}

                            {/* Campus Hub Selection (Strictly 3 hubs, shown when using campus pickup) */}
                            {!isDelivery && (
                            <div>
                              <span className="editorial-label text-[11px] text-[var(--obsidian)] block mb-2">
                                Campus Pickup Hub <span className="text-[var(--burgundy)] normal-case font-medium">(RM 0)</span>
                              </span>
                              <div
                                role="radiogroup"
                                aria-label="Choose campus pickup hub"
                                className="grid grid-cols-1 sm:grid-cols-2 gap-3"
                              >
                                {CHECKOUT_HUBS.map((hub) => {
                                  const isChecked = selectedHubId === hub.id;
                                  return (
                                    <label
                                      key={hub.id}
                                      className={`min-h-[44px] p-3.5 border cursor-pointer flex items-start gap-2.5 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${isChecked
                                        ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                        : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                        }`}
                                    >
                                      <input
                                        type="radio"
                                        name="checkout-hub"
                                        value={hub.id}
                                        checked={isChecked}
                                        onChange={() => setSelectedHubId(hub.id)}
                                        className="mt-1 w-4 h-4 accent-[var(--gold)] cursor-pointer shrink-0"
                                      />
                                      <div className="text-xs min-w-0">
                                        <div className="flex items-center gap-1.5 flex-wrap">
                                          <strong className={`font-bold ${isChecked ? 'text-[var(--white)]' : 'text-[var(--obsidian)]'}`}>{hub.name}</strong>
                                          {hub.recommended && (
                                            <span className="text-[10px] uppercase tracking-wider px-1.5 py-0.5 bg-[var(--gold)] text-[var(--obsidian)] font-bold">
                                              Recommended
                                            </span>
                                          )}
                                        </div>
                                        <span className={`block mt-0.5 text-xs ${isChecked ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>{hub.location}</span>
                                        <span className={`block mt-1 text-xs font-medium ${isChecked ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'}`}>{hub.hours}</span>
                                      </div>
                                    </label>
                                  );
                                })}
                              </div>
                            </div>
                            )}

                            {/* Contextual Buyer Doubts FAQ Accordion */}
                            <CheckoutFaqBox />

                            {/* Notes */}
                            <div>
                              <label
                                htmlFor="checkout-notes"
                                className="editorial-label text-[11px] text-[var(--obsidian)] block mb-1.5"
                              >
                                Order Notes <span className="text-[var(--muted)] font-normal">(Optional)</span>
                              </label>
                              <textarea
                                id="checkout-notes"
                                rows={2}
                                maxLength={250}
                                value={notes}
                                onChange={(e) => setNotes(e.target.value)}
                                placeholder="Optional notes for your order..."
                                className="editorial-input !min-h-[76px]"
                              />
                            </div>
                          </div>

                          {/* Right Column: Order Summary */}
                          <aside
                            aria-label="Checkout order summary"
                            className="lg:col-span-5 lg:sticky lg:top-0 bg-[var(--cream)] border border-[var(--line)] p-5 space-y-4"
                          >
                            <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--line)] flex-wrap">
                              <h3 className="editorial-heading text-base font-bold text-[var(--obsidian)]">
                                Order Summary
                              </h3>
                              <span className="text-xs font-semibold text-[var(--burgundy)] lining-nums">
                                {totalItems} item{totalItems === 1 ? '' : 's'}
                              </span>
                            </div>

                            <div className="p-3 bg-[var(--white)] border border-[var(--line)] flex items-start gap-2.5 text-xs">
                              <Medal className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
                              <div className="text-[var(--muted)] leading-relaxed">
                                Includes official <strong className="text-[var(--obsidian)]">{DROP_CONFIG.dropNumber} Compounding Certificate</strong>{' '}
                                &amp; pressurized crimped silver atomizers (complimentary velvet pouch per order).
                              </div>
                            </div>

                            <ul className="space-y-2.5 max-h-64 overflow-y-auto pr-1" data-testid="checkout-summary-items">
                              {items.map((item) => {
                                const lineTotal = item.unitPrice * item.quantity;
                                if (item.type === 'custom') {
                                  return (
                                    <li
                                      key={item.id}
                                      data-item-type="custom"
                                      className="p-3 bg-[var(--white)] border border-[var(--line)] flex items-start justify-between gap-2 text-xs"
                                    >
                                      <div className="min-w-0">
                                        <strong className="text-[var(--obsidian)] block font-semibold break-words [overflow-wrap:anywhere]">{item.name}</strong>
                                        {item.notes && (
                                          <p className="text-[11px] text-[var(--muted)] italic mt-0.5 break-words [overflow-wrap:anywhere]">
                                            Note: &ldquo;{item.notes}&rdquo;
                                          </p>
                                        )}
                                        {item.quantity > 1 && (
                                          <span className="text-xs text-[var(--muted)] block lining-nums">
                                            Qty {item.quantity}
                                          </span>
                                        )}
                                      </div>
                                      <strong className="editorial-heading text-sm font-bold text-[var(--burgundy)] shrink-0 lining-nums">
                                        {formatRM(lineTotal)}
                                      </strong>
                                    </li>
                                  );
                                }

                                const intenseDelta = getIntenseUpgradeDelta(item.productId, item.size);
                                const itemConc = item.oilPercent === 50 ? 50 : 30;
                                return (
                                  <li
                                    key={item.id}
                                    data-item-type="standard"
                                    className="p-3 bg-[var(--white)] border border-[var(--line)] space-y-2 text-xs"
                                  >
                                    <div className="flex items-start justify-between gap-2">
                                      <div className="min-w-0">
                                        <strong className="text-[var(--obsidian)] block font-semibold">{item.name}</strong>
                                        <span className="text-xs text-[var(--muted)] block lining-nums">
                                          <span className="text-[var(--obsidian)] font-medium">
                                            {item.tierName || getTierName(itemConc)}
                                          </span>{' '}
                                          · {item.size} ({item.oilPercent}% oil) · ×{item.quantity}
                                        </span>
                                      </div>
                                      <strong className="editorial-heading text-sm font-bold text-[var(--burgundy)] shrink-0 lining-nums">
                                        {formatRM(lineTotal)}
                                      </strong>
                                    </div>

                                    <div className="grid grid-cols-2 gap-1.5 pt-1" role="group" aria-label={`Blend tier for ${item.name} ${item.size}`}>
                                      <button
                                        type="button"
                                        onClick={() => updateStandardOilPercent(item.id, OIL_CONCENTRATION)}
                                        aria-pressed={item.oilPercent === OIL_CONCENTRATION}
                                        className={`min-h-[44px] px-2 py-1.5 border text-xs font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                          item.oilPercent === OIL_CONCENTRATION
                                            ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                            : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                        }`}
                                      >
                                        <span>{TIER_NAMES.signature}</span>
                                        <span className={`text-[11px] font-medium inline-flex items-center gap-1 ${item.oilPercent === OIL_CONCENTRATION ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>
                                          <span>{OIL_CONCENTRATION}% oil</span>
                                          <span className={`text-[10px] font-semibold uppercase tracking-[0.06em] ${item.oilPercent === OIL_CONCENTRATION ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'}`}>
                                            · Best Pick
                                          </span>
                                        </span>
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => updateStandardOilPercent(item.id, OIL_CONCENTRATION_HIGH)}
                                        aria-pressed={item.oilPercent === OIL_CONCENTRATION_HIGH}
                                        className={`min-h-[44px] px-2 py-1.5 border text-xs font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer lining-nums transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                          item.oilPercent === OIL_CONCENTRATION_HIGH
                                            ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                            : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                        }`}
                                      >
                                        <span>{TIER_NAMES.intense} (+{formatRM(intenseDelta)})</span>
                                        <span className={`text-[11px] font-medium ${item.oilPercent === OIL_CONCENTRATION_HIGH ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>
                                          {OIL_CONCENTRATION_HIGH}% oil
                                        </span>
                                      </button>
                                    </div>
                                  </li>
                                );
                              })}
                            </ul>

                            <button
                              type="button"
                              onClick={handleGoToCustomBlend}
                              className="w-full text-left p-3 bg-[var(--white)] border border-[var(--line)] hover:border-[var(--obsidian)] text-xs text-[var(--muted)] cursor-pointer min-h-[44px] transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                            >
                              Want a fragrance compounded to your own RM budget?{' '}
                              <span className="text-[var(--burgundy)] font-semibold underline">Open Custom Budget →</span>
                            </button>

                            <div className="pt-3 border-t border-[var(--line)] space-y-2 text-xs">
                              {discountAmount > 0 && (
                                <div className="flex items-center justify-between text-[var(--burgundy)] lining-nums">
                                  <span>VIP Discount ({appliedPromo?.code})</span>
                                  <span className="font-semibold">-{formatRM(discountAmount)}</span>
                                </div>
                              )}

                              {isFreeDeliveryArea(deliveryArea) ? (
                                <div className="flex items-center justify-between text-[var(--muted)]">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                                    <span>{deliveryArea}</span>
                                  </span>
                                  <span className="text-[var(--burgundy)] font-semibold">{FREE_DELIVERY_BADGE_TEXT}</span>
                                </div>
                              ) : isUtmHostelDeliveryArea(deliveryArea) ? (
                                <div className="flex items-center justify-between text-[var(--muted)]">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                                    <span>{deliveryArea} ({selectedHostel})</span>
                                  </span>
                                  <span className="text-[var(--obsidian)] font-semibold lining-nums">+{formatRM(deliveryFee)}</span>
                                </div>
                              ) : (
                                <div className="flex items-center justify-between text-[var(--muted)]">
                                  <span className="flex items-center gap-1">
                                    <MapPin className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                                    <span>Pickup ({selectedHub.name})</span>
                                  </span>
                                  <span className="text-[var(--burgundy)] font-semibold">{formatRM(0)}</span>
                                </div>
                              )}

                              <div className="flex items-baseline justify-between pt-2 border-t border-[var(--line)]">
                                <span className="text-xs font-bold uppercase tracking-wider text-[var(--obsidian)]">
                                  Grand Total
                                </span>
                                <strong
                                  data-testid="checkout-summary-total"
                                  className="editorial-heading text-2xl font-bold text-[var(--burgundy)] lining-nums"
                                >
                                  {formatRM(grandTotal)}
                                </strong>
                              </div>
                            </div>

                            <div className="flex flex-col gap-2">
                              <button
                                type="submit"
                                disabled={isSubmitting || items.length === 0 || (items.length > 0 && remainingSlots <= 0)}
                                data-testid="checkout-submit-button"
                                className="editorial-btn editorial-btn-primary w-full !min-h-[48px]"
                              >
                                <Sparkle className="w-4 h-4" aria-hidden="true" />
                                <span>{isSubmitting ? 'Submitting Order...' : 'Complete Order & Get Receipt'}</span>
                              </button>

                              <button
                                type="button"
                                onClick={() => setCheckoutStep(1)}
                                className="editorial-btn editorial-btn-secondary w-full !min-h-[44px]"
                              >
                                <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                                <span>Back to Select Bottles</span>
                              </button>
                            </div>
                          </aside>
                        </motion.form>
                      )}
                    </AnimatePresence>
                  </div>
              </motion.div>
            </Dialog.Content>
          </Dialog.Portal>
        )}
      </Dialog.Root>
    </MotionConfig>
  );
};
