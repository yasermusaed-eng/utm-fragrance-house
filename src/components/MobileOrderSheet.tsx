import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  CaretDown,
  Check,
  Minus,
  Plus,
  Sparkle,
  Tag,
  Trash,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { MotionConfig, motion } from 'framer-motion';
import {
  INTENSE_OIL_PERCENT,
  OIL_CONCENTRATION,
  SIGNATURE_OIL_PERCENT,
  TIER_NAMES,
  formatRM,
  getCatalogPrice,
  getIntenseUpgradeDelta,
  getTierName,
} from '../config/fragranceConfig';
import {
  DELIVERY_SELECTABLE_AREAS,
  FREE_DELIVERY_BADGE_TEXT,
  HOSTEL_DELIVERY_BADGE_TEXT,
  OTHER_DELIVERY_AREA,
  UTM_HOSTEL_COLLEGES,
  UTM_HOSTELS_DELIVERY_FEE,
  getDeliveryFeeRM,
  isDeliveryArea,
  isFreeDeliveryArea,
  isUtmHostelDeliveryArea,
  normalizeDeliveryArea,
  type DeliveryAreaOption,
} from '../config/pricing';
import { type PageId } from '../config/navigation';
import { useCart } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { CHECKOUT_HUBS } from '../data/checkoutConfig';
import { validateVoucherInSheets, type DiscountCode } from '../utils/sheetsApi';
import { PRODUCTS, SIZE_OPTIONS, type BottleSize } from '../data/fragrances';
import { validateMalaysianPhone, validateOptionalEmail } from '../utils/checkoutValidation';
import { disposeConfettiBurst, fireManagedConfetti } from '../utils/confettiBurst';
import {
  clearSavedCustomerPrefs,
  getSavedCustomerPrefs,
  saveCustomerPrefs,
  type HubId,
} from '../utils/customerPreferences';
import {
  cartItemToOrderItem,
  saveMultiItemOrder,
  submitOrderWithResilientSync,
  type OrderItem,
  type OrderRecord,
} from '../utils/orderTracker';
import { CheckoutFaqBox } from './checkoutShared';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { useOverlayLock } from '../utils/overlayManager';

const ReceiptView = lazyWithRetry(
  () => import('./ReceiptView').then((m) => ({ default: m.ReceiptView })),
  'ReceiptView'
);

interface MobileOrderSheetProps {
  onNavigatePage?: (page: PageId) => void;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  capacity?: string;
}

export const MobileOrderSheet: React.FC<MobileOrderSheetProps> = ({ onNavigatePage }) => {
  const { isCheckoutOpen, setCheckoutOpen } = useCart();

  useOverlayLock(isCheckoutOpen, 'mobile-order-sheet');
  useEffect(() => () => disposeConfettiBurst(), []);

  const handleOpenChange = (open: boolean) => {
    setCheckoutOpen(open);
    if (!open) {
      disposeConfettiBurst();
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <Dialog.Root open={isCheckoutOpen} onOpenChange={handleOpenChange}>
        {isCheckoutOpen && (
          <MobileOrderSheetContent
            onClose={() => handleOpenChange(false)}
            onNavigatePage={onNavigatePage}
          />
        )}
      </Dialog.Root>
    </MotionConfig>
  );
};

interface MobileOrderSheetContentProps {
  onClose: () => void;
  onNavigatePage?: (page: PageId) => void;
}

const MobileOrderSheetContent: React.FC<MobileOrderSheetContentProps> = ({
  onClose,
  onNavigatePage,
}) => {
  const {
    items,
    totalItems,
    subtotal,
    checkoutPreferredSize,
    updateQuantity,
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
    void refreshPublicStock();
  }, [refreshPublicStock]);

  const inStockProducts = useMemo(
    () => PRODUCTS.filter((p) => p.inStock !== false),
    []
  );

  const [draftProductId, setDraftProductId] = useState<string>(
    () => inStockProducts[0]?.id ?? PRODUCTS[0].id
  );
  const [draftSize, setDraftSize] = useState<BottleSize>(() => checkoutPreferredSize || '50ml');
  const [draftOil, setDraftOil] = useState<30 | 50>(OIL_CONCENTRATION);
  const [draftQty, setDraftQty] = useState<number>(1);

  // Hydrate remembered customer preferences freshly on each open
  const [name, setName] = useState<string>(() => getSavedCustomerPrefs()?.name ?? '');
  const [phone, setPhone] = useState<string>(() => getSavedCustomerPrefs()?.phone ?? '');
  const [email, setEmail] = useState<string>(() => getSavedCustomerPrefs()?.email ?? '');
  const [selectedHubId, setSelectedHubId] = useState<HubId>(
    () => getSavedCustomerPrefs()?.hubId ?? 'meranti'
  );
  const [deliveryArea, setDeliveryArea] = useState<DeliveryAreaOption>(
    () => getSavedCustomerPrefs()?.deliveryArea ?? OTHER_DELIVERY_AREA
  );
  const [selectedHostel, setSelectedHostel] = useState<string>(
    () => getSavedCustomerPrefs()?.collegeHostel || UTM_HOSTEL_COLLEGES[0]
  );
  const [fulfillmentMode, setFulfillmentMode] = useState<'pickup' | 'delivery'>(() =>
    isDeliveryArea(getSavedCustomerPrefs()?.deliveryArea ?? OTHER_DELIVERY_AREA)
      ? 'delivery'
      : 'pickup'
  );
  const [viewportHeight, setViewportHeight] = useState<number | null>(() =>
    typeof window !== 'undefined' && window.visualViewport ? window.visualViewport.height : null
  );
  const [hasRememberedPrefs, setHasRememberedPrefs] = useState<boolean>(
    () => Boolean(getSavedCustomerPrefs()?.name || getSavedCustomerPrefs()?.phone)
  );

  const [showExtras, setShowExtras] = useState<boolean>(false);
  const [notes, setNotes] = useState<string>('');
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState<string>('');
  const [promoSuccess, setPromoSuccess] = useState<string>('');
  const [isApplyingPromo, setIsApplyingPromo] = useState<boolean>(false);

  const [touched, setTouched] = useState<{ name: boolean; phone: boolean; email: boolean }>({
    name: false,
    phone: false,
    email: false,
  });
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);
  const [websiteHp, setWebsiteHp] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const isSubmittingRef = useRef<boolean>(false);
  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const navTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const emailFocusTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = 0;
    }
  }, [submittedOrder]);

  useEffect(() => {
    const vv = typeof window !== 'undefined' ? window.visualViewport : null;
    if (!vv) return;
    let rafId: number | null = null;
    const syncHeight = () => {
      if (rafId !== null) return;
      rafId = requestAnimationFrame(() => {
        rafId = null;
        const nextHeight = Math.round(vv.height);
        setViewportHeight((prev) => (prev === nextHeight ? prev : nextHeight));
      });
    };
    syncHeight();
    vv.addEventListener('resize', syncHeight, { passive: true });
    vv.addEventListener('scroll', syncHeight, { passive: true });
    return () => {
      if (rafId !== null) cancelAnimationFrame(rafId);
      vv.removeEventListener('resize', syncHeight);
      vv.removeEventListener('scroll', syncHeight);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (navTimerRef.current) clearTimeout(navTimerRef.current);
      if (emailFocusTimerRef.current) clearTimeout(emailFocusTimerRef.current);
    };
  }, []);

  const isCartEmpty = items.length === 0;
  const draftProduct = useMemo(
    () => inStockProducts.find((p) => p.id === draftProductId) ?? inStockProducts[0] ?? PRODUCTS[0],
    [inStockProducts, draftProductId]
  );

  const effectiveDraftSize: BottleSize =
    draftSize === '30ml' && soldOut30ml && !soldOut50ml
      ? '50ml'
      : draftSize === '50ml' && soldOut50ml && !soldOut30ml
        ? '30ml'
        : draftSize;

  const draftUnitPrice = getCatalogPrice(draftProduct.id, effectiveDraftSize, draftOil);
  const draftIntenseDelta = getIntenseUpgradeDelta(draftProduct.id, effectiveDraftSize);
  const isFreeDelivery = isFreeDeliveryArea(deliveryArea);
  const isHostelDelivery = isUtmHostelDeliveryArea(deliveryArea);
  const deliveryFee = getDeliveryFeeRM(deliveryArea);
  const effectiveQty = isCartEmpty ? draftQty : totalItems;
  const preDiscountTotal = isCartEmpty ? draftUnitPrice * draftQty : subtotal;
  const discountAmount = appliedPromo
    ? Math.round(preDiscountTotal * (appliedPromo.discountPercent / 100))
    : 0;
  const grandTotal = Math.max(0, preDiscountTotal - discountAmount) + deliveryFee;

  const remainingSlots = stockBySize['30ml'].left + stockBySize['50ml'].left;

  const selectedHub = useMemo(
    () => CHECKOUT_HUBS.find((h) => h.id === selectedHubId) ?? CHECKOUT_HUBS[0],
    [selectedHubId]
  );

  const normalizeQuickOrderPhone = (raw: string) => {
    const trimmed = raw.trim();
    if (!trimmed) return validateMalaysianPhone('');
    const compact = trimmed.replace(/[\s\u00A0().\-\u2010-\u2015\u2212]/g, '');
    return validateMalaysianPhone(/^1\d{8,9}$/.test(compact) ? `+60${compact}` : trimmed);
  };

  const phoneLiveCheck = useMemo(() => {
    if (!phone.trim()) return null;
    return normalizeQuickOrderPhone(phone);
  }, [phone]);

  const navigateOrHash = (page: PageId) => {
    onClose();
    if (navTimerRef.current) clearTimeout(navTimerRef.current);
    navTimerRef.current = setTimeout(() => {
      if (onNavigatePage) {
        onNavigatePage(page);
      } else {
        window.location.hash = page;
      }
    }, 120);
  };

  const handleNameChange = (value: string) => {
    setName(value);
    if (touched.name || errors.name) {
      setErrors((prev) => ({
        ...prev,
        name: value.trim() ? undefined : 'Please enter your full name.',
      }));
    }
  };

  const handleNameBlur = () => {
    setTouched((prev) => ({ ...prev, name: true }));
    if (!name.trim()) {
      setErrors((prev) => ({ ...prev, name: 'Please enter your full name.' }));
    }
  };

  const handlePhoneChange = (value: string) => {
    setPhone(value);
    if (touched.phone || errors.phone) {
      if (!value.trim()) {
        setErrors((prev) => ({
          ...prev,
          phone: 'Please enter a valid Malaysian WhatsApp number (e.g. +60 12-3456789).',
        }));
      } else {
        const res = normalizeQuickOrderPhone(value);
        setErrors((prev) => ({ ...prev, phone: res.isValid ? undefined : res.error }));
      }
    }
  };

  const handlePhoneBlur = () => {
    setTouched((prev) => ({ ...prev, phone: true }));
    if (!phone.trim()) {
      setErrors((prev) => ({
        ...prev,
        phone: 'Please enter a valid Malaysian WhatsApp number (e.g. 12-3456789).',
      }));
      return;
    }
    const res = normalizeQuickOrderPhone(phone);
    if (res.isValid) {
      setPhone(res.normalized.replace(/^\+60/, ''));
      setErrors((prev) => ({ ...prev, phone: undefined }));
    } else {
      setErrors((prev) => ({ ...prev, phone: res.error }));
    }
  };

  const handleEmailChange = (value: string) => {
    setEmail(value);
    if (touched.email || errors.email) {
      const res = validateOptionalEmail(value);
      setErrors((prev) => ({ ...prev, email: res.isValid ? undefined : res.error }));
    }
  };

  const handleEmailBlur = () => {
    setTouched((prev) => ({ ...prev, email: true }));
    const res = validateOptionalEmail(email);
    setErrors((prev) => ({ ...prev, email: res.isValid ? undefined : res.error }));
  };

  const handleClearRemembered = () => {
    clearSavedCustomerPrefs();
    setName('');
    setPhone('');
    setEmail('');
    setSelectedHubId('meranti');
    setHasRememberedPrefs(false);
    setErrors({});
    setTouched({ name: false, phone: false, email: false });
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
        `Applied (${result.discount.discountPercent}% off · -${formatRM(savedRm)})`
      );
    } finally {
      setIsApplyingPromo(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmittingRef.current || submittedOrder) return;

    const nextErrors: FieldErrors = {};
    const cleanName = name.trim();

    if (!cleanName) {
      nextErrors.name = 'Please enter your full name.';
    }

    const phoneResult = normalizeQuickOrderPhone(phone);
    if (!phoneResult.isValid) {
      nextErrors.phone = phoneResult.error;
    }

    const emailResult = validateOptionalEmail(email);
    if (!emailResult.isValid) {
      nextErrors.email = emailResult.error;
    }

    const need30 = isCartEmpty
      ? (effectiveDraftSize === '30ml' ? draftQty : 0)
      : items.reduce((s, i) => s + (i.type === 'custom' || i.size === '30ml' ? i.quantity : 0), 0);
    const need50 = isCartEmpty
      ? (effectiveDraftSize === '50ml' ? draftQty : 0)
      : items.reduce((s, i) => s + (i.type === 'standard' && i.size === '50ml' ? i.quantity : 0), 0);
    const hasCustomInCart = !isCartEmpty && items.some((i) => i.type === 'custom');

    if (need30 > stockBySize['30ml'].left) {
      nextErrors.capacity =
        hasCustomInCart && stockBySize['30ml'].left === 0
          ? 'Custom Budget Blend is currently unavailable for Drop 01.'
          : stockBySize['30ml'].left === 0
            ? '30ml bottles are sold out for Drop 01.'
            : `Only ${stockBySize['30ml'].left} bottle(s) of 30ml left.`;
    } else if (need50 > stockBySize['50ml'].left) {
      nextErrors.capacity =
        stockBySize['50ml'].left === 0
          ? '50ml bottles are sold out for Drop 01.'
          : `Only ${stockBySize['50ml'].left} bottle(s) of 50ml left.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      setTouched({ name: true, phone: true, email: Boolean(email.trim()) });
      if (nextErrors.name) {
        nameInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        nameInputRef.current?.focus();
      } else if (nextErrors.phone) {
        phoneInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        phoneInputRef.current?.focus();
      } else if (nextErrors.email) {
        setShowExtras(true);
        if (emailFocusTimerRef.current) clearTimeout(emailFocusTimerRef.current);
        emailFocusTimerRef.current = setTimeout(() => {
          emailInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
          emailInputRef.current?.focus();
        }, 40);
      }
      return;
    }

    isSubmittingRef.current = true;
    setIsSubmitting(true);
    setErrors({});

    try {
      const orderItems: OrderItem[] = isCartEmpty
        ? [
            {
              type: 'standard',
              fragranceId: draftProduct.id,
              fragranceName: draftProduct.name,
              fullName: draftProduct.name,
              brand: draftProduct.house,
              size: effectiveDraftSize,
              tierName: getTierName(draftOil),
              concentration: draftOil,
              price: draftUnitPrice,
              quantity: draftQty,
            },
          ]
        : items.map(cartItemToOrderItem);

      const localSaved = saveMultiItemOrder({
        studentName: cleanName,
        studentPhone: phoneResult.normalized,
        studentEmail: email.trim() || undefined,
        collegeHostel: isHostelDelivery ? selectedHostel : 'Campus Hub',
        items: orderItems,
        originalPrice: preDiscountTotal,
        discountCode: appliedPromo?.code,
        discountAmount,
        totalPrice: grandTotal,
        pickupStation: isHostelDelivery
          ? selectedHostel
          : isFreeDelivery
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
          capacity: syncedOrder.rejectionMessage || 'Selected bottle size has run out.',
        });
        return;
      }
      if (syncedOrder.voucherRejected) {
        setAppliedPromo(null);
        setPromoSuccess('');
        setPromoError(syncedOrder.rejectionMessage || 'This code has already been used');
        setShowExtras(true);
        return;
      }
      if (syncedOrder.serverStockBySize) {
        applyServerStockSnapshot(syncedOrder.serverStockBySize);
      }

      saveCustomerPrefs({
        name: cleanName,
        phone: phoneResult.normalized,
        email: email.trim(),
        hubId: selectedHubId,
        deliveryArea,
        ...(isHostelDelivery ? { collegeHostel: selectedHostel } : {}),
      });
      setHasRememberedPrefs(true);

      if (!isCartEmpty) {
        clearCart();
      }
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

  const slotCapError = errors.capacity || '';

  return (
    <Dialog.Portal>
      <Dialog.Overlay asChild>
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.18 }}
          className="no-print fixed inset-0 z-50 bg-black/82"
        />
      </Dialog.Overlay>
      <Dialog.Content asChild>
        <motion.div
          initial={{ y: '100%' }}
          animate={{ y: 0 }}
          transition={{ duration: 0.2, ease: 'easeOut' }}
          data-testid="mobile-order-sheet"
          style={{
            maxHeight: viewportHeight ? `${Math.round(viewportHeight * 0.92)}px` : '92dvh',
          }}
          className="fixed inset-x-0 bottom-0 z-50 w-full max-h-[92dvh] print:static print:max-h-none print:overflow-visible print:border-0 print:bg-white surface-modal rounded-t-[10px] border-t border-[#D4AF37]/35 overflow-hidden flex flex-col focus:outline-none"
        >
          {/* Drag Handle + Compact Header */}
          <div className="no-print bg-[#1d050c] border-b border-[#D4AF37]/20 shrink-0">
            <div className="w-10 h-1 rounded-full bg-[#D4AF37]/40 mx-auto mt-2 mb-0.5" aria-hidden="true" />
            <div className="px-4 py-1.5 flex items-center justify-between gap-2">
              <div className="min-w-0">
                <Dialog.Title className="font-cinzel text-base font-bold text-white leading-tight truncate">
                  {submittedOrder ? 'Order Confirmation' : 'Quick Order'}
                </Dialog.Title>
                <Dialog.Description className="sr-only">
                  Single-screen mobile order form with pickup or delivery details and instant receipt.
                </Dialog.Description>
              </div>

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close order sheet"
                  data-testid="mobile-sheet-close"
                  className="min-w-[44px] min-h-[44px] -mr-2 rounded-lg text-[#D8C7B8] hover:text-white hover:bg-[#240710] flex items-center justify-center cursor-pointer shrink-0 tactile-press"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>
          </div>

          {/* Body */}
          {submittedOrder ? (
            <div
              ref={bodyRef}
              data-testid="mobile-sheet-body"
              className="flex-1 overflow-y-auto overscroll-contain px-3.5 sm:px-4 py-3.5 print:p-0 print:overflow-visible"
            >
              <Suspense
                fallback={
                  <div className="py-12 text-center text-sm text-[#D4AF37]">
                    Generating your NUZA order confirmation...
                  </div>
                }
              >
                <ReceiptView order={submittedOrder} onDone={onClose} />
              </Suspense>
            </div>
          ) : (
            <>
              <form
                id="mobile-checkout-form"
                onSubmit={handleSubmit}
                noValidate
                ref={(el) => {
                  bodyRef.current = el as unknown as HTMLDivElement | null;
                }}
                data-testid="mobile-sheet-body"
                className="flex-1 min-h-0 overflow-y-auto overscroll-contain px-4 py-3 space-y-3"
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
                {slotCapError && (
                  <div
                    role="alert"
                    className="p-2.5 rounded-lg bg-rose-950/80 border border-rose-500/40 text-rose-200 text-xs flex items-center gap-2 break-words [overflow-wrap:anywhere]"
                  >
                    <WarningCircle className="w-4 h-4 text-rose-400 shrink-0" aria-hidden="true" />
                    <span>{slotCapError}</span>
                  </div>
                )}

                {/* Step 1: Item & Quantity Section */}
                <div className="text-[11px] uppercase tracking-[0.14em] font-bold text-[#D4AF37]">
                  1 · Your Order
                </div>
                {isCartEmpty ? (
                  <div
                    data-testid="mobile-draft-item"
                    className="surface-box rounded-[10px] p-2 space-y-1.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <select
                        aria-label="Choose fragrance"
                        data-testid="mobile-draft-scent-select"
                        value={draftProduct.id}
                        onChange={(e) => setDraftProductId(e.target.value)}
                        className="min-h-[44px] flex-1 min-w-0 bg-[#160408] border border-[#D4AF37]/30 rounded-lg px-2.5 text-base sm:text-sm font-semibold text-white focus:outline-none focus:border-[#D4AF37]"
                      >
                        {inStockProducts.map((product) => (
                          <option key={product.id} value={product.id}>
                            {product.name}
                          </option>
                        ))}
                      </select>

                      <div
                        className="flex items-center rounded-lg bg-[#160408] border border-[#D4AF37]/30 shrink-0"
                        role="group"
                        aria-label="Order quantity"
                      >
                        <button
                          type="button"
                          onClick={() => setDraftQty((q) => Math.max(1, q - 1))}
                          disabled={draftQty <= 1}
                          aria-label="Decrease quantity"
                          data-testid="mobile-qty-decrease"
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#D4AF37] disabled:opacity-40 cursor-pointer"
                        >
                          <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                        <span
                          data-testid="mobile-qty-value"
                          className="w-5 text-center text-xs font-bold text-white lining-nums"
                        >
                          {draftQty}
                        </span>
                        <button
                          type="button"
                          onClick={() => setDraftQty((q) => Math.min(remainingSlots || 10, q + 1))}
                          disabled={draftQty >= remainingSlots}
                          aria-label="Increase quantity"
                          data-testid="mobile-qty-increase"
                          className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#D4AF37] disabled:opacity-40 cursor-pointer"
                        >
                          <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-2">
                      {SIZE_OPTIONS.map((opt) => {
                        const isSizeSoldOut = opt.size === '30ml' ? soldOut30ml : soldOut50ml;
                        const unitPrice = getCatalogPrice(draftProduct.id, opt.size, draftOil);
                        const isSelected = effectiveDraftSize === opt.size && !isSizeSoldOut;
                        return (
                          <button
                            key={opt.size}
                            type="button"
                            disabled={isSizeSoldOut}
                            onClick={() => setDraftSize(opt.size)}
                            aria-pressed={isSelected}
                            data-testid={`mobile-size-${opt.size}`}
                            className={`min-h-[54px] px-2.5 py-2 rounded-lg text-xs font-semibold flex flex-col justify-between gap-1 cursor-pointer tactile-press lining-nums disabled:opacity-45 disabled:cursor-not-allowed ${
                              isSelected
                                ? 'btn-gold-active'
                                : 'btn-gold-option hover:text-white'
                            }`}
                          >
                            <div className="w-full flex items-baseline justify-between gap-1">
                              <span className="font-bold text-sm">{opt.size}</span>
                              <span className={`font-bold whitespace-nowrap ${isSizeSoldOut ? 'text-rose-300' : ''}`}>
                                {isSizeSoldOut ? 'Sold out' : formatRM(unitPrice)}
                              </span>
                            </div>
                            <div className="w-full flex items-baseline justify-between gap-1 text-[11px] font-medium">
                              <span className={isSelected ? 'text-[#140306]/85' : 'text-[#D8C7B8]'}>
                                {opt.sprayEstimate}
                              </span>
                              {opt.badge && !isSizeSoldOut && (
                                <span className={isSelected ? 'text-[#140306]/80 font-semibold' : 'text-[#D4AF37]'}>
                                  Popular
                                </span>
                              )}
                            </div>
                          </button>
                        );
                      })}
                    </div>

                    {/* Visible Strength Segmented Control */}
                    <div
                      role="group"
                      aria-label="Concentration strength"
                      className="grid grid-cols-2 gap-2"
                    >
                      <button
                        type="button"
                        aria-pressed={draftOil === SIGNATURE_OIL_PERCENT}
                        onClick={() => setDraftOil(SIGNATURE_OIL_PERCENT)}
                        data-testid="mobile-tier-signature"
                        className={`min-h-[44px] px-2.5 py-1.5 rounded-lg text-xs font-semibold flex flex-col items-center justify-center leading-tight cursor-pointer tactile-press ${
                          draftOil === SIGNATURE_OIL_PERCENT
                            ? 'btn-gold-active'
                            : 'btn-gold-option hover:text-white'
                        }`}
                      >
                        <span className="font-bold">{TIER_NAMES.signature}</span>
                        <span className={`text-[11px] ${draftOil === SIGNATURE_OIL_PERCENT ? 'text-[#140306]/80' : 'text-[#D8C7B8]'}`}>
                          {SIGNATURE_OIL_PERCENT}% oil
                        </span>
                      </button>
                      <button
                        type="button"
                        aria-pressed={draftOil === INTENSE_OIL_PERCENT}
                        onClick={() => setDraftOil(INTENSE_OIL_PERCENT)}
                        data-testid="mobile-tier-intense"
                        className={`min-h-[44px] px-2.5 py-1.5 rounded-lg text-xs font-semibold flex flex-col items-center justify-center leading-tight lining-nums cursor-pointer tactile-press ${
                          draftOil === INTENSE_OIL_PERCENT
                            ? 'btn-gold-active'
                            : 'btn-gold-option hover:text-white'
                        }`}
                      >
                        <span className="font-bold">{TIER_NAMES.intense}</span>
                        <span className={`text-[11px] ${draftOil === INTENSE_OIL_PERCENT ? 'text-[#140306]/80' : 'text-[#D8C7B8]'}`}>
                          {INTENSE_OIL_PERCENT}% oil +{formatRM(draftIntenseDelta)}
                        </span>
                      </button>
                    </div>
                  </div>
                ) : (
                  <ul
                    data-testid="mobile-cart-items"
                    className="space-y-1.5"
                  >
                    {items.map((item) => {
                      const lineTotal = item.unitPrice * item.quantity;
                      const isCustom = item.type === 'custom';
                      return (
                        <li
                          key={item.id}
                          data-testid={`mobile-cart-item-${item.type}`}
                          data-item-type={item.type}
                          className="surface-box rounded-[10px] px-3 py-2 flex items-center justify-between gap-2"
                        >
                          <div className="min-w-0 flex-1">
                            <strong className="text-xs font-bold text-white leading-snug block break-words [overflow-wrap:anywhere]">
                              {item.name}
                            </strong>
                            {isCustom ? (
                              <span className="text-xs text-[#F6E3B4] font-semibold lining-nums block">
                                {formatRM(lineTotal)}
                              </span>
                            ) : (
                              <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-xs text-[#C5B3A3] lining-nums">
                                <span className="text-white font-medium">
                                  {item.tierName || getTierName(item.oilPercent === 50 ? 50 : 30)} · {item.size}
                                </span>
                                <span className="text-[#B8A79A]">({item.oilPercent}% oil)</span>
                                <span className="text-[#F6E3B4] font-semibold">
                                  {formatRM(lineTotal)}
                                </span>
                              </div>
                            )}
                          </div>

                          <div className="flex items-center gap-1 shrink-0">
                            <div className="flex items-center rounded-lg bg-[#160408] border border-[#D4AF37]/25">
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, -1)}
                                disabled={item.quantity <= 1}
                                aria-label={`Decrease quantity of ${item.name}`}
                                data-testid="mobile-qty-decrease"
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#D4AF37] disabled:opacity-40 cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                              <span
                                data-testid="mobile-qty-value"
                                className="w-5 text-center text-xs font-bold text-white lining-nums"
                              >
                                {item.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQuantity(item.id, 1)}
                                disabled={effectiveQty >= remainingSlots}
                                aria-label={`Increase quantity of ${item.name}`}
                                data-testid="mobile-qty-increase"
                                className="min-w-[44px] min-h-[44px] flex items-center justify-center text-[#D4AF37] disabled:opacity-40 cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                              </button>
                            </div>
                            <button
                              type="button"
                              onClick={() => removeItem(item.id)}
                              aria-label={`Remove ${item.name}`}
                              data-testid="mobile-remove-item"
                              className="min-w-[44px] min-h-[44px] rounded-lg bg-[#160408] border border-[#D4AF37]/25 flex items-center justify-center text-[#B8A79A] hover:text-rose-300 cursor-pointer"
                            >
                              <Trash className="w-3.5 h-3.5" aria-hidden="true" />
                            </button>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Step 2: Essential Fields: Name, WhatsApp */}
                <div className="pt-1 text-[11px] uppercase tracking-[0.14em] font-bold text-[#D4AF37]">
                  2 · Contact Details
                </div>
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1">
                    <label
                      htmlFor="mobile-checkout-name"
                      className="text-xs font-semibold text-[#F6E3B4]"
                    >
                      Full Name <span className="text-[#D4AF37]">*</span>
                    </label>
                    {hasRememberedPrefs && (
                      <button
                        type="button"
                        onClick={handleClearRemembered}
                        data-testid="mobile-clear-saved-details"
                        className="min-h-[36px] px-2.5 rounded-lg text-xs font-semibold text-emerald-300 bg-emerald-950/60 border border-emerald-500/35 hover:text-white cursor-pointer shrink-0"
                      >
                        Saved · Clear
                      </button>
                    )}
                  </div>
                  <input
                    id="mobile-checkout-name"
                    ref={nameInputRef}
                    type="text"
                    name="name"
                    autoComplete="name"
                    inputMode="text"
                    enterKeyHint="next"
                    maxLength={80}
                    required
                    value={name}
                    onChange={(e) => handleNameChange(e.target.value)}
                    onBlur={handleNameBlur}
                    aria-invalid={Boolean(errors.name)}
                    aria-describedby={errors.name ? 'mobile-checkout-name-error' : undefined}
                    placeholder="e.g. Aina Syafiqah"
                    className={`w-full min-h-[48px] px-3 rounded-lg bg-[#160408] border text-base text-white placeholder-[#9C8A7D] focus:outline-none ${
                      errors.name
                        ? 'border-rose-400 focus:border-rose-400'
                        : 'border-[#D4AF37]/30 focus:border-[#D4AF37]'
                    }`}
                  />
                  {errors.name && (
                    <p
                      id="mobile-checkout-name-error"
                      role="alert"
                      className="text-xs text-rose-300 mt-1 flex items-center gap-1 break-words"
                    >
                      <WarningCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.name}</span>
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="mobile-checkout-phone"
                    className="text-xs font-semibold text-[#F6E3B4] block mb-1"
                  >
                    WhatsApp <span className="text-[#D4AF37]">*</span>
                  </label>
                  <div
                    className={`flex items-center min-h-[48px] rounded-lg bg-[#160408] border overflow-hidden ${
                      errors.phone
                        ? 'border-rose-400 focus-within:border-rose-400'
                        : 'border-[#D4AF37]/30 focus-within:border-[#D4AF37]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className="px-3 text-base font-semibold text-[#F6E3B4] border-r border-[#D4AF37]/25 bg-[#1d050c] self-stretch flex items-center shrink-0 lining-nums"
                    >
                      +60
                    </span>
                    <input
                      id="mobile-checkout-phone"
                      ref={phoneInputRef}
                      type="tel"
                      name="tel-national"
                      autoComplete="tel-national"
                      inputMode="tel"
                      enterKeyHint="done"
                      maxLength={24}
                      required
                      value={phone}
                      onChange={(e) => handlePhoneChange(e.target.value)}
                      onBlur={handlePhoneBlur}
                      aria-invalid={Boolean(errors.phone)}
                      aria-describedby={errors.phone ? 'mobile-checkout-phone-error' : undefined}
                      placeholder="12-3456789"
                      className="flex-1 min-w-0 min-h-[48px] px-3 bg-transparent text-base text-white placeholder-[#9C8A7D] focus:outline-none lining-nums"
                    />
                    {touched.phone && phoneLiveCheck?.isValid && !errors.phone && (
                      <span
                        data-testid="mobile-phone-valid-icon"
                        aria-label="Valid WhatsApp number"
                        className="pr-3 text-emerald-400 flex items-center shrink-0"
                      >
                        <Check className="w-4 h-4" aria-hidden="true" />
                      </span>
                    )}
                  </div>
                  {errors.phone && (
                    <p
                      id="mobile-checkout-phone-error"
                      role="alert"
                      className="text-xs text-rose-300 mt-1 flex items-center gap-1 break-words"
                    >
                      <WarningCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>{errors.phone}</span>
                    </p>
                  )}
                </div>

                {/* Receiving the Order: Campus Pickup | Delivery Segmented Control */}
                <div className="space-y-2">
                  <span className="text-xs font-semibold text-[#F6E3B4] block">
                    Receiving Order
                  </span>
                  <div
                    role="group"
                    aria-label="Receiving method"
                    className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#160408] border border-[#D4AF37]/25"
                  >
                    <button
                      type="button"
                      data-testid="mobile-mode-pickup"
                      aria-pressed={fulfillmentMode === 'pickup'}
                      onClick={() => {
                        setFulfillmentMode('pickup');
                        setDeliveryArea(OTHER_DELIVERY_AREA);
                      }}
                      className={`min-h-[44px] px-3 rounded-lg text-xs font-bold cursor-pointer tactile-press ${
                        fulfillmentMode === 'pickup'
                          ? 'btn-gold-active'
                          : 'text-[#D8C7B8] hover:text-white'
                      }`}
                    >
                      Campus pickup
                    </button>
                    <button
                      type="button"
                      data-testid="mobile-mode-delivery"
                      aria-pressed={fulfillmentMode === 'delivery'}
                      onClick={() => {
                        setFulfillmentMode('delivery');
                        if (!isDeliveryArea(deliveryArea)) {
                          setDeliveryArea('Melawis Apartments');
                        }
                      }}
                      className={`min-h-[44px] px-3 rounded-lg text-xs font-bold cursor-pointer tactile-press ${
                        fulfillmentMode === 'delivery'
                          ? 'btn-gold-active'
                          : 'text-[#D8C7B8] hover:text-white'
                      }`}
                    >
                      Delivery
                    </button>
                  </div>

                  {fulfillmentMode === 'pickup' ? (
                    <div
                      role="radiogroup"
                      aria-label="Campus pickup station"
                      className="grid grid-cols-3 gap-1.5"
                    >
                      {CHECKOUT_HUBS.map((hub) => {
                        const isSelected = selectedHubId === hub.id;
                        return (
                          <button
                            key={hub.id}
                            type="button"
                            role="radio"
                            aria-checked={isSelected}
                            data-testid={`mobile-hub-${hub.id}`}
                            onClick={() => setSelectedHubId(hub.id)}
                            className={`min-h-[48px] px-1.5 py-1.5 rounded-lg text-center flex flex-col items-center justify-center leading-tight cursor-pointer tactile-press min-w-0 ${
                              isSelected
                                ? 'btn-gold-active'
                                : 'btn-gold-option hover:text-white'
                            }`}
                          >
                            <span className="text-xs font-semibold truncate max-w-full">
                              {hub.shortName}
                            </span>
                            {hub.recommended && (
                              <span
                                className={`text-[11px] font-semibold tracking-tight truncate max-w-full mt-0.5 ${
                                  isSelected ? 'text-[#240710]' : 'text-[#D4AF37]'
                                }`}
                              >
                                Recommended
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  ) : (
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <label
                          htmlFor="mobile-delivery-area"
                          className="text-xs font-medium text-[#D8C7B8]"
                        >
                          Delivery Area
                        </label>
                        {isFreeDelivery ? (
                          <span
                            data-testid="checkout-delivery-status"
                            className="text-xs font-semibold text-emerald-300 shrink-0"
                          >
                            {FREE_DELIVERY_BADGE_TEXT}
                          </span>
                        ) : isHostelDelivery ? (
                          <span
                            data-testid="checkout-delivery-status"
                            className="text-xs font-semibold text-[#F6E3B4] shrink-0"
                          >
                            {HOSTEL_DELIVERY_BADGE_TEXT}
                          </span>
                        ) : null}
                      </div>
                      <select
                        id="mobile-delivery-area"
                        data-testid="delivery-area-select"
                        value={isDeliveryArea(deliveryArea) ? deliveryArea : DELIVERY_SELECTABLE_AREAS[0]}
                        onChange={(e) => setDeliveryArea(normalizeDeliveryArea(e.target.value))}
                        className="w-full min-h-[48px] px-3 rounded-lg bg-[#160408] border border-[#D4AF37]/30 text-base text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                      >
                        {DELIVERY_SELECTABLE_AREAS.map((area) => (
                          <option key={area} value={area} className="bg-[#160408] text-white">
                            {isFreeDeliveryArea(area)
                              ? `${area} (Free)`
                              : `${area} (+${formatRM(UTM_HOSTELS_DELIVERY_FEE)})`}
                          </option>
                        ))}
                      </select>

                      {isHostelDelivery && (
                        <div className="mt-2">
                          <label
                            htmlFor="mobile-utm-hostel"
                            className="text-xs font-medium text-[#D8C7B8] block mb-1"
                          >
                            UTM Hostel (Kolej Kediaman)
                          </label>
                          <select
                            id="mobile-utm-hostel"
                            data-testid="utm-hostel-select"
                            value={selectedHostel}
                            onChange={(e) => setSelectedHostel(e.target.value)}
                            className="w-full min-h-[48px] px-3 rounded-lg bg-[#160408] border border-[#D4AF37]/30 text-base text-white focus:outline-none focus:border-[#D4AF37] cursor-pointer"
                          >
                            {UTM_HOSTEL_COLLEGES.map((college) => (
                              <option key={college} value={college} className="bg-[#160408] text-white">
                                {college}
                              </option>
                            ))}
                            <option value="Other UTM Hostel" className="bg-[#160408] text-white">
                              Other UTM Hostel (write in notes)
                            </option>
                          </select>
                        </div>
                      )}

                      <p className="text-xs text-[#C5B3A3] mt-1.5">
                        Free delivery for Melawis Apartments &amp; Desa Skudai, or {formatRM(UTM_HOSTELS_DELIVERY_FEE)} per delivery to all UTM Hostels.
                      </p>
                    </div>
                  )}
                </div>

                {/* Collapsed Optional Drawer */}
                <div>
                  <button
                    type="button"
                    aria-expanded={showExtras}
                    data-testid="mobile-extras-toggle"
                    onClick={() => setShowExtras((prev) => !prev)}
                    className="btn-gold-option w-full min-h-[44px] px-3 rounded-lg flex items-center justify-between gap-2 text-xs font-semibold cursor-pointer"
                  >
                    <span className="truncate">
                      {appliedPromo && discountAmount > 0
                        ? `VIP code applied -${formatRM(discountAmount)}`
                        : 'Email, VIP code & notes (optional)'}
                    </span>
                    <CaretDown
                      className={`w-4 h-4 text-[#D4AF37] shrink-0 transition-transform duration-200 ease-out ${
                        showExtras ? 'rotate-180' : ''
                      }`}
                      aria-hidden="true"
                    />
                  </button>

                  {showExtras && (
                    <div
                      data-testid="mobile-extras-panel"
                      className="mt-2 p-3 rounded-lg bg-[#1d050c] border border-[#D4AF37]/20 space-y-3"
                    >
                      <div>
                        <label
                          htmlFor="mobile-checkout-email"
                          className="text-xs font-semibold text-[#F6E3B4] block mb-1"
                        >
                          Email (Optional)
                        </label>
                        <input
                          id="mobile-checkout-email"
                          ref={emailInputRef}
                          type="email"
                          name="email"
                          autoComplete="email"
                          inputMode="email"
                          maxLength={254}
                          value={email}
                          onChange={(e) => handleEmailChange(e.target.value)}
                          onBlur={handleEmailBlur}
                          aria-invalid={Boolean(errors.email)}
                          placeholder="e.g. aina@graduate.utm.my"
                          className="w-full min-h-[48px] px-3 rounded-lg bg-[#160408] border border-[#D4AF37]/30 text-base text-white placeholder-[#9C8A7D] focus:outline-none focus:border-[#D4AF37]"
                        />
                        {errors.email && (
                          <p role="alert" className="text-xs text-rose-300 mt-1 break-words">
                            {errors.email}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="mobile-checkout-promo"
                          className="text-xs font-semibold text-[#F6E3B4] flex items-center gap-1.5 mb-1"
                        >
                          <Tag className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                          <span>Discount Code from Survey (Optional)</span>
                        </label>
                        <div className="flex gap-2">
                          <input
                            id="mobile-checkout-promo"
                            type="text"
                            autoCapitalize="characters"
                            autoComplete="off"
                            maxLength={32}
                            enterKeyHint="done"
                            value={promoInput}
                            onChange={(e) => {
                              setPromoInput(e.target.value.toUpperCase());
                              if (promoError) setPromoError('');
                            }}
                            onKeyDown={(e) => {
                              if (e.key === 'Enter') {
                                e.preventDefault();
                                handleApplyPromo();
                              }
                            }}
                            placeholder="SURVEY20"
                            className="flex-1 min-w-0 min-h-[48px] px-3 rounded-lg bg-[#160408] border border-[#D4AF37]/30 text-base text-white placeholder-[#9C8A7D] uppercase focus:outline-none focus:border-[#D4AF37]"
                          />
                          <button
                            type="button"
                            onClick={() => void handleApplyPromo()}
                            disabled={isApplyingPromo}
                            className="btn-gold-outline min-h-[48px] px-4 rounded-lg text-xs uppercase tracking-wider shrink-0 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
                          >
                            {isApplyingPromo ? 'Checking...' : 'Apply'}
                          </button>
                        </div>
                        {promoError && (
                          <p role="alert" className="text-xs text-rose-300 mt-1 break-words">
                            {promoError}
                          </p>
                        )}
                        {promoSuccess && (
                          <p role="status" className="text-xs text-emerald-300 mt-1 break-words">
                            {promoSuccess}
                          </p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="mobile-checkout-notes"
                          className="text-xs font-semibold text-[#F6E3B4] block mb-1"
                        >
                          Notes / Preferred Time
                        </label>
                        <textarea
                          id="mobile-checkout-notes"
                          rows={2}
                          maxLength={300}
                          value={notes}
                          onChange={(e) => setNotes(e.target.value)}
                          placeholder="e.g. Free after 4pm at Arked Meranti"
                          className="w-full px-3 py-2.5 rounded-lg bg-[#160408] border border-[#D4AF37]/30 text-base text-white placeholder-[#9C8A7D] focus:outline-none focus:border-[#D4AF37] resize-none"
                        />
                      </div>

                      <CheckoutFaqBox onOpenFullFaq={() => navigateOrHash('faq')} />
                    </div>
                  )}
                </div>
              </form>

              {/* Sticky Submit Footer */}
              <div className="no-print shrink-0 bg-[#160408] border-t border-[#D4AF37]/25 px-4 pt-2.5 pb-[max(0.75rem,env(safe-area-inset-bottom))] space-y-2">
                <div className="flex items-center justify-between gap-2 text-xs">
                  <span className="text-[#D8C7B8] truncate min-w-0">
                    {discountAmount > 0
                      ? `Discount -${formatRM(discountAmount)} · ${isFreeDelivery ? FREE_DELIVERY_BADGE_TEXT : isHostelDelivery ? `UTM Hostels (+${formatRM(deliveryFee)})` : `${selectedHub.shortName} · DuitNow QR`}`
                      : isFreeDelivery
                        ? `${deliveryArea} · ${FREE_DELIVERY_BADGE_TEXT} · DuitNow QR`
                        : isHostelDelivery
                          ? `${selectedHostel} · +${formatRM(deliveryFee)} delivery · DuitNow QR`
                          : `${selectedHub.shortName} · DuitNow QR`}
                  </span>
                  <div className="flex items-baseline gap-1 shrink-0">
                    <span className="text-[#D8C7B8]">Total:</span>
                    <strong
                      data-testid="checkout-summary-total"
                      className="font-cinzel text-base font-bold text-[#F6E3B4] lining-nums"
                    >
                      {formatRM(grandTotal)}
                    </strong>
                  </div>
                </div>

                <button
                  type="submit"
                  form="mobile-checkout-form"
                  disabled={isSubmitting || remainingSlots <= 0 || effectiveQty > remainingSlots}
                  data-testid="checkout-submit-button"
                  className="btn-gold-primary w-full min-h-[52px] px-4 py-3 rounded-lg text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed lining-nums"
                >
                  <Sparkle className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>{isSubmitting ? 'Submitting Order...' : `Confirm Order · ${formatRM(grandTotal)}`}</span>
                </button>
              </div>
            </>
          )}
        </motion.div>
      </Dialog.Content>
    </Dialog.Portal>
  );
};
