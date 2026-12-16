import React, { Suspense, useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  CaretDown,
  CaretLeft,
  CaretRight,
  Envelope,
  MapPin,
  Medal,
  Minus,
  Phone,
  Plus,
  ShoppingBag,
  SlidersHorizontal,
  Sparkle,
  Tag,
  Trash,
  User,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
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
import { CHECKOUT_HUBS } from '../data/checkoutConfig';
import { useCart } from '../context/CartContext';
import { usePublicStock } from '../context/StockContext';
import { validateVoucherInSheets, type DiscountCode } from '../utils/sheetsApi';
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
import { disposeConfettiBurst, fireManagedConfetti } from '../utils/confettiBurst';
import { lazyWithRetry } from '../utils/lazyWithRetry';
import { PageHeader } from './editorial/PageHeader';
import { ProductMedia } from './ProductMedia';
import { CheckoutFaqBox } from './checkoutShared';

const ReceiptView = lazyWithRetry(
  () => import('./ReceiptView').then((m) => ({ default: m.ReceiptView })),
  'ReceiptView'
);

interface BasketCheckoutPageProps {
  onNavigatePage: (page: PageId, param?: string) => void;
}

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  capacity?: string;
}

const SCENTS_PER_PAGE = 3;

export const BasketCheckoutPage: React.FC<BasketCheckoutPageProps> = ({ onNavigatePage }) => {
  const {
    items,
    totalItems,
    subtotal,
    checkoutPreferredSize,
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
    void refreshPublicStock();
  }, [refreshPublicStock]);

  useEffect(() => () => disposeConfettiBurst(), []);

  const [scentPage, setScentPage] = useState(0);
  const [showBottlePicker, setShowBottlePicker] = useState<boolean>(() => items.length === 0);

  const [name, setName] = useState(() => getSavedCustomerPrefs()?.name ?? '');
  const [phone, setPhone] = useState(() => getSavedCustomerPrefs()?.phone ?? '');
  const [email, setEmail] = useState(() => getSavedCustomerPrefs()?.email ?? '');
  const [selectedHubId, setSelectedHubId] = useState<HubId>(
    () => getSavedCustomerPrefs()?.hubId ?? 'meranti'
  );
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
        setShowBottlePicker(true);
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

      window.scrollTo({ top: 0, behavior: 'smooth' });
      void fireManagedConfetti();
    } finally {
      setIsSubmitting(false);
      isSubmittingRef.current = false;
    }
  };

  const handleDoneAfterOrder = () => {
    disposeConfettiBurst();
    setSubmittedOrder(null);
    setErrors({});
    onNavigatePage('collection');
  };

  return (
    <div
      id="basket"
      data-testid="basket-checkout-page"
      className="editorial-scope bg-[var(--white)] text-[var(--obsidian)] min-h-[75vh]"
    >
      <div className={submittedOrder ? 'no-print' : undefined}>
        <PageHeader
          eyebrow={submittedOrder ? 'Order Confirmed' : `${DROP_CONFIG.dropNumber} · Cashless Checkout`}
          title={submittedOrder ? 'Order Confirmation & Receipt' : 'Your Basket & Checkout'}
          intro={
            submittedOrder
              ? `Order ${submittedOrder.id} · ${getDeliveryStatusLabel(submittedOrder.deliveryArea)} · ${PAYMENT_METHOD_LABEL}`
              : FULFILLMENT_CHECKOUT_HINT
          }
          onBack={() => onNavigatePage('collection')}
          backLabel="Continue Shopping"
        />
      </div>

      {submittedOrder ? (
        <section className="max-w-[980px] mx-auto px-4 sm:px-6 lg:px-7 pb-20 print:max-w-full print:px-0 print:pb-0">
          <Suspense fallback={<div className="py-12 text-center text-sm text-[var(--muted)]">Preparing receipt...</div>}>
            <ReceiptView order={submittedOrder} onDone={handleDoneAfterOrder} />
          </Suspense>
        </section>
      ) : (
        <section
          aria-label="Basket items and order checkout"
          className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-7 pb-20"
        >
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
            {/* =================================================================
                LEFT COLUMN: Editorial Basket Line Items + Bottle Picker + Details
                ================================================================= */}
            <div className="lg:col-span-7 space-y-10 min-w-0">
              {/* 1. Basket Line Items */}
              <div data-testid="basket-items-section">
                <div className="flex items-baseline justify-between gap-4 pb-3.5 border-b border-[var(--line)]">
                  <div className="flex items-center gap-2.5">
                    <ShoppingBag className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                    <h2 className="editorial-heading text-lg font-semibold uppercase tracking-[0.06em] text-[var(--obsidian)]">
                      Your Basket ({totalItems})
                    </h2>
                  </div>

                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={clearCart}
                      data-testid="basket-clear-button"
                      className="editorial-link min-h-[44px] px-2 text-xs uppercase tracking-[0.12em] cursor-pointer"
                    >
                      Clear Bag
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div
                    data-testid="basket-empty-banner"
                    className="py-8 px-6 bg-[var(--cream)] border border-t-0 border-[var(--line)] text-center space-y-2.5"
                  >
                    <p className="editorial-heading text-base font-semibold text-[var(--obsidian)]">
                      Your basket is currently empty
                    </p>
                    <p className="editorial-small text-[var(--muted)] max-w-md mx-auto">
                      Select any bottle from the Drop 01 lineup below or set a Custom Budget starting from RM 10.
                    </p>
                  </div>
                ) : (
                  <ul
                    aria-label="Basket items"
                    data-testid="basket-item-list"
                    className="divide-y divide-[var(--line)] border-b border-[var(--line)]"
                  >
                    {items.map((item) => {
                      const lineTotal = item.unitPrice * item.quantity;

                      if (item.type === 'custom') {
                        return (
                          <li
                            key={item.id}
                            data-testid={`basket-item-${item.id}`}
                            data-item-type="custom"
                            className="py-6 flex gap-4 sm:gap-6 items-start bg-[var(--white)]"
                          >
                            <div
                              className="w-20 sm:w-24 aspect-[4/5] bg-[var(--cream)] border border-[var(--line)] shrink-0 flex items-center justify-center text-[var(--burgundy)]"
                              aria-hidden="true"
                            >
                              <SlidersHorizontal className="w-6 h-6" />
                            </div>

                            <div className="flex-1 min-w-0">
                              <div className="flex items-start justify-between gap-4">
                                <div className="min-w-0">
                                  <span className="editorial-label text-xs font-medium text-[var(--burgundy)] block">
                                    Custom Budget
                                  </span>
                                  <h3 className="editorial-heading text-base sm:text-lg font-semibold text-[var(--obsidian)] mt-0.5 break-words [overflow-wrap:anywhere]">
                                    {item.name}
                                  </h3>
                                  <p className="editorial-small text-[var(--muted)] mt-1">
                                    Hand-crafted to your budget
                                  </p>
                                  {item.notes && (
                                    <p className="text-sm text-[var(--muted)] italic mt-1.5 break-words [overflow-wrap:anywhere]">
                                      Note: &ldquo;{item.notes}&rdquo;
                                    </p>
                                  )}
                                </div>

                                <span className="editorial-heading text-lg font-semibold text-[var(--burgundy)] shrink-0 lining-nums">
                                  {formatRM(lineTotal)}
                                </span>
                              </div>

                              <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                                <div className="inline-flex items-center border border-[var(--line)] bg-[var(--white)]">
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, -1)}
                                    disabled={item.quantity <= 1}
                                    aria-label={`Decrease quantity for ${item.name}`}
                                    className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                  >
                                    <Minus className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                  <span
                                    aria-label="Quantity"
                                    className="w-9 text-center text-sm font-semibold text-[var(--obsidian)] lining-nums"
                                  >
                                    {item.quantity}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => updateQuantity(item.id, 1)}
                                    aria-label={`Increase quantity for ${item.name}`}
                                    className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] cursor-pointer"
                                  >
                                    <Plus className="w-4 h-4" aria-hidden="true" />
                                  </button>
                                </div>

                                <button
                                  type="button"
                                  onClick={() => removeItem(item.id)}
                                  aria-label={`Remove ${item.name}`}
                                  className="min-h-[44px] px-2 text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--burgundy)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                                >
                                  <Trash className="w-4 h-4" aria-hidden="true" />
                                  <span>Remove</span>
                                </button>
                              </div>
                            </div>
                          </li>
                        );
                      }

                      const prod = getProductById(item.productId);
                      const intenseDelta = getIntenseUpgradeDelta(item.productId, item.size);
                      const itemConc = item.oilPercent === 50 ? 50 : 30;

                      return (
                        <li
                          key={item.id}
                          data-testid={`basket-item-${item.id}`}
                          data-item-type="standard"
                          className="py-6 flex gap-4 sm:gap-6 items-start bg-[var(--white)]"
                        >
                          <div className="w-20 sm:w-24 aspect-[4/5] bg-[var(--tile)] border border-[var(--line)] overflow-hidden shrink-0">
                            <ProductMedia
                              src={item.image}
                              alt={item.name}
                              name={item.name}
                              family={item.family}
                              oilPercent={item.oilPercent}
                              loading="lazy"
                              sizes="(max-width: 639px) 80px, 96px"
                              fit="cover"
                            />
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-4">
                              <div className="min-w-0">
                                <span className="editorial-label text-xs font-medium text-[var(--muted)] block">
                                  {item.house} · {item.family}
                                </span>
                                <h3 className="editorial-heading text-base sm:text-lg font-semibold text-[var(--obsidian)] mt-0.5 break-words [overflow-wrap:anywhere]">
                                  {item.name}
                                </h3>
                                <p className="editorial-small text-[var(--muted)] mt-1 lining-nums">
                                  <span className="text-[var(--obsidian)] font-medium">
                                    {item.tierName || getTierName(itemConc)}
                                  </span>{' '}
                                  ({item.oilPercent}% oil) · {item.size} · {formatRM(item.unitPrice)} each
                                </p>
                              </div>

                              <span className="editorial-heading text-lg font-semibold text-[var(--burgundy)] shrink-0 lining-nums">
                                {formatRM(lineTotal)}
                              </span>
                            </div>

                            {/* Standard Bottle Size & Concentration Selectors (strictly hidden on Custom items) */}
                            <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={`Bottle size for ${item.name}`}>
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
                                      className={`min-h-[44px] px-2.5 py-1.5 border text-xs font-semibold cursor-pointer active:translate-y-[1px] lining-nums disabled:opacity-40 disabled:cursor-not-allowed flex flex-col items-center justify-center leading-tight transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                        isSelectedSize
                                          ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                          : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                      }`}
                                    >
                                      <span>
                                        {opt.size}
                                        {isSizeSoldOut
                                          ? ' · Sold out'
                                          : prod
                                            ? ` · ${formatRM(getCatalogPrice(prod.id, opt.size, itemConc))}`
                                            : ''}
                                      </span>
                                      {opt.badge && !isSizeSoldOut && (
                                        <span
                                          className={`text-xs font-semibold uppercase tracking-[0.06em] mt-0.5 ${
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

                              <div className="grid grid-cols-2 gap-1.5" role="group" aria-label={`Concentration tier for ${item.name} ${item.size}`}>
                                {OIL_CONCENTRATION_OPTIONS.map((conc) => {
                                  const isSelectedConc = item.oilPercent === conc;
                                  return (
                                    <button
                                      key={conc}
                                      type="button"
                                      onClick={() => updateStandardOilPercent(item.id, conc)}
                                      aria-pressed={isSelectedConc}
                                      className={`min-h-[44px] px-2.5 py-1.5 border text-xs font-semibold cursor-pointer active:translate-y-[1px] lining-nums flex flex-col items-center justify-center leading-tight transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                        isSelectedConc
                                          ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                          : 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                                      }`}
                                    >
                                      <span>
                                        {conc === OIL_CONCENTRATION_HIGH ? (
                                          <>
                                            {TIER_NAMES.intense}{' '}
                                            <span className="whitespace-nowrap">(+{formatRM(intenseDelta)})</span>
                                          </>
                                        ) : (
                                          TIER_NAMES.signature
                                        )}
                                      </span>
                                      <span
                                        className={`text-xs font-medium mt-0.5 ${
                                          isSelectedConc ? 'text-[var(--gold)]' : 'text-[var(--muted)]'
                                        }`}
                                      >
                                        {conc === OIL_CONCENTRATION ? `${conc}% · Best Pick` : `${conc}% oil`}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
                              <div className="inline-flex items-center border border-[var(--line)] bg-[var(--white)]">
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, -1)}
                                  disabled={item.quantity <= 1}
                                  aria-label={`Decrease quantity for ${item.name} ${item.size}`}
                                  className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] disabled:opacity-35 disabled:cursor-not-allowed cursor-pointer"
                                >
                                  <Minus className="w-4 h-4" aria-hidden="true" />
                                </button>
                                <span
                                  aria-label="Quantity"
                                  className="w-9 text-center text-sm font-semibold text-[var(--obsidian)] lining-nums"
                                >
                                  {item.quantity}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => updateQuantity(item.id, 1)}
                                  aria-label={`Increase quantity for ${item.name} ${item.size}`}
                                  className="w-11 h-11 flex items-center justify-center text-[var(--obsidian)] hover:bg-[var(--cream)] cursor-pointer"
                                >
                                  <Plus className="w-4 h-4" aria-hidden="true" />
                                </button>
                              </div>

                              <button
                                type="button"
                                onClick={() => removeItem(item.id)}
                                aria-label={`Remove ${item.name} ${item.size}`}
                                className="min-h-[44px] px-2 text-xs font-medium uppercase tracking-[0.1em] text-[var(--muted)] hover:text-[var(--burgundy)] inline-flex items-center gap-1.5 cursor-pointer transition-colors"
                              >
                                <Trash className="w-4 h-4" aria-hidden="true" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                )}

                {/* Collapsible Quick Add Bottles (Max 3 cards visible at once per nuza-rules) */}
                <div className="pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <button
                      type="button"
                      aria-expanded={showBottlePicker}
                      onClick={() => setShowBottlePicker((prev) => !prev)}
                      data-testid="toggle-quick-add-bottles"
                      className="inline-flex items-center gap-2 min-h-[44px] text-xs font-semibold uppercase tracking-[0.12em] text-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer transition-colors"
                    >
                      <CaretDown
                        className={`w-4 h-4 transition-transform duration-[var(--duration-micro)] ${
                          showBottlePicker ? 'rotate-180' : ''
                        }`}
                        aria-hidden="true"
                      />
                      <span>
                        {items.length === 0
                          ? `Select From Drop 01 Lineup (${inStockProducts.length} Scents)`
                          : showBottlePicker
                            ? 'Hide Bottle Selector'
                            : 'Add Another Bottle From Drop 01'}
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => onNavigatePage('custom-blend')}
                      className="min-h-[44px] text-xs font-medium text-[var(--burgundy)] hover:text-[var(--obsidian)] underline underline-offset-4 cursor-pointer"
                    >
                      Custom Blend →
                    </button>
                  </div>

                  {showBottlePicker && (
                    <div
                      data-testid="basket-quick-add-grid"
                      className="mt-4 p-4 sm:p-5 bg-[var(--cream)] border border-[var(--line)] space-y-3.5"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        {visibleScentChoices.map((product) => {
                          const matchingLines = items.filter(
                            (i) => i.type === 'standard' && i.productId === product.id
                          );
                          const inBagCount = matchingLines.reduce((s, i) => s + i.quantity, 0);
                          const isSelected = inBagCount > 0;
                          const price30 = getProductPrice(product, '30ml');
                          const price50 = getProductPrice(product, '50ml');

                          return (
                            <button
                              key={product.id}
                              type="button"
                              aria-pressed={isSelected}
                              onClick={() => {
                                setErrors((prev) => ({ ...prev, capacity: undefined }));
                                if (isSelected) {
                                  matchingLines.forEach((line) => removeItem(line.id));
                                } else {
                                  addStandardItem(
                                    product,
                                    checkoutPreferredSize,
                                    1,
                                    OIL_CONCENTRATION
                                  );
                                }
                              }}
                              className={`min-h-[84px] p-3.5 border text-left cursor-pointer flex flex-col justify-between transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                                isSelected
                                  ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                  : 'bg-[var(--white)] text-[var(--obsidian)] border-[var(--line)] hover:border-[var(--obsidian)]'
                              }`}
                            >
                              <div className="flex items-center justify-between gap-1">
                                <span
                                  className={`editorial-label text-xs truncate ${
                                    isSelected ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'
                                  }`}
                                >
                                  {product.featured ? `${product.family} · Top Pick` : product.family}
                                </span>
                                {isSelected && (
                                  <span className="inline-flex items-center gap-1 px-1.5 py-0.5 bg-[var(--gold)] text-[var(--obsidian)] text-xs font-bold lining-nums">
                                    <span>{inBagCount}</span>
                                    <X className="w-3 h-3" aria-hidden="true" />
                                  </span>
                                )}
                              </div>
                              <strong
                                className={`editorial-heading text-sm font-semibold line-clamp-1 mt-1 ${
                                  isSelected ? 'text-[var(--white)]' : 'text-[var(--obsidian)]'
                                }`}
                              >
                                {product.name}
                              </strong>
                              <span
                                className={`text-xs font-semibold mt-1 lining-nums ${
                                  isSelected ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'
                                }`}
                              >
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
                            className="editorial-btn editorial-btn-secondary !min-h-[44px] !px-3.5 !py-1.5"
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
                            className="editorial-btn editorial-btn-secondary !min-h-[44px] !px-3.5 !py-1.5"
                          >
                            <span>Next 3</span>
                            <CaretRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>

              {/* 2. Delivery & Buyer Details Form */}
              <form
                id="basket-checkout-form"
                data-testid="checkout-details-form"
                onSubmit={handleSubmit}
                noValidate
                className="space-y-6 pt-4"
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

                <div className="flex items-baseline justify-between gap-3 pb-3.5 border-b border-[var(--line)]">
                  <h2 className="editorial-heading text-lg font-semibold uppercase tracking-[0.06em] text-[var(--obsidian)]">
                    2. Buyer &amp; Fulfillment Details
                  </h2>
                  {hasRememberedPrefs && (
                    <button
                      type="button"
                      onClick={handleClearRemembered}
                      data-testid="checkout-clear-saved-prefs"
                      className="text-xs font-medium text-[var(--burgundy)] hover:text-[var(--obsidian)] underline underline-offset-2 cursor-pointer"
                    >
                      Clear saved
                    </button>
                  )}
                </div>

                {errors.capacity && (
                  <div
                    role="alert"
                    className="p-4 bg-[var(--cream)] border border-[var(--burgundy)] text-sm text-[var(--burgundy)] flex items-center gap-2.5"
                  >
                    <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                    <span>{errors.capacity}</span>
                  </div>
                )}

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
                    >
                      Full Name <span className="text-[var(--burgundy)]">*</span>
                    </label>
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
                        className={`editorial-input !pl-10 ${
                          errors.name ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]' : ''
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

                  {/* Malaysian WhatsApp Number */}
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
                    >
                      WhatsApp Number (+60) <span className="text-[var(--burgundy)]">*</span>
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
                        placeholder="e.g. +6012-345 6789"
                        className={`editorial-input !pl-10 lining-nums ${
                          errors.phone ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]' : ''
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
                        Used to coordinate your pickup or campus delivery.
                      </p>
                    )}
                  </div>
                </div>

                {/* Email Address (Optional) */}
                <div>
                  <label
                    htmlFor="checkout-email"
                    className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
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
                      className={`editorial-input !pl-10 ${
                        errors.email ? 'border-[var(--burgundy)] focus:border-[var(--burgundy)]' : ''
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

                {/* Delivery Area */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <label
                      htmlFor="checkout-delivery-area"
                      className="editorial-label text-xs text-[var(--obsidian)] block"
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

                {/* UTM Hostel College Selector */}
                {isUtmHostelDeliveryArea(deliveryArea) && (
                  <div>
                    <label
                      htmlFor="checkout-utm-hostel"
                      className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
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

                {/* Campus Pickup Hub Selection (Strictly 3 hubs) */}
                {!isDelivery && (
                  <div>
                    <span className="editorial-label text-xs text-[var(--obsidian)] block mb-2.5">
                      Campus Pickup Hub{' '}
                      <span className="text-[var(--burgundy)] normal-case font-medium">(RM 0)</span>
                    </span>
                    <div
                      role="radiogroup"
                      aria-label="Choose campus pickup hub"
                      className="grid grid-cols-1 sm:grid-cols-3 gap-3"
                    >
                      {CHECKOUT_HUBS.map((hub) => {
                        const isChecked = selectedHubId === hub.id;
                        return (
                          <label
                            key={hub.id}
                            className={`min-h-[44px] p-4 border cursor-pointer flex items-start gap-2.5 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                              isChecked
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
                                <strong className={`font-semibold ${isChecked ? 'text-[var(--white)]' : 'text-[var(--obsidian)]'}`}>
                                  {hub.name}
                                </strong>
                                {hub.recommended && (
                                  <span className="text-xs uppercase tracking-wider px-1.5 py-0.5 bg-[var(--gold)] text-[var(--obsidian)] font-bold">
                                    Recommended
                                  </span>
                                )}
                              </div>
                              <span className={`block mt-1 ${isChecked ? 'text-[var(--cream)]/80' : 'text-[var(--muted)]'}`}>
                                {hub.location}
                              </span>
                              <span className={`block mt-1 font-medium ${isChecked ? 'text-[var(--gold)]' : 'text-[var(--burgundy)]'}`}>
                                {hub.hours}
                              </span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Order Notes */}
                <div>
                  <label
                    htmlFor="checkout-notes"
                    className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
                  >
                    Order Notes <span className="text-[var(--muted)] font-normal">(Optional)</span>
                  </label>
                  <textarea
                    id="checkout-notes"
                    rows={2}
                    maxLength={250}
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Preferred pickup time, hostel block, or gift note..."
                    className="editorial-input !min-h-[76px]"
                  />
                </div>

                {/* Contextual Quick Answers */}
                <CheckoutFaqBox />
              </form>
            </div>

            {/* =================================================================
                RIGHT COLUMN: Sticky Structured Editorial Order Summary Panel
                ================================================================= */}
            <aside
              aria-label="Order summary"
              data-testid="basket-order-summary"
              className="lg:col-span-5 lg:sticky lg:top-[84px] bg-[var(--cream)] border border-[var(--line)] p-6 sm:p-8 space-y-6"
            >
              <div className="flex items-baseline justify-between gap-2 pb-4 border-b border-[var(--line)]">
                <h2 className="editorial-heading text-xl font-semibold uppercase tracking-[0.06em] text-[var(--obsidian)]">
                  Order Summary
                </h2>
                <span className="text-sm font-medium text-[var(--burgundy)] lining-nums">
                  {totalItems} item{totalItems === 1 ? '' : 's'}
                </span>
              </div>

              {/* Concise Line-by-Line Recap (strictly respects custom-blend zero-leak rule) */}
              {items.length > 0 && (
                <ul
                  data-testid="checkout-summary-items"
                  className="space-y-3 border-b border-[var(--line)] pb-4 max-h-60 overflow-y-auto pr-1"
                >
                  {items.map((item) => {
                    const lineTotal = item.unitPrice * item.quantity;
                    if (item.type === 'custom') {
                      return (
                        <li
                          key={item.id}
                          data-item-type="custom"
                          className="flex items-start justify-between gap-3 text-sm"
                        >
                          <div className="min-w-0">
                            <span className="font-medium text-[var(--obsidian)] block break-words [overflow-wrap:anywhere]">
                              {item.name}
                            </span>
                            {item.notes && (
                              <span className="text-xs text-[var(--muted)] italic block mt-0.5 break-words [overflow-wrap:anywhere]">
                                Note: &ldquo;{item.notes}&rdquo;
                              </span>
                            )}
                            {item.quantity > 1 && (
                              <span className="text-xs text-[var(--muted)] block lining-nums">
                                Qty {item.quantity}
                              </span>
                            )}
                          </div>
                          <span className="font-semibold text-[var(--obsidian)] shrink-0 lining-nums">
                            {formatRM(lineTotal)}
                          </span>
                        </li>
                      );
                    }

                    const itemConc = item.oilPercent === 50 ? 50 : 30;
                    return (
                      <li
                        key={item.id}
                        data-item-type="standard"
                        className="flex items-start justify-between gap-3 text-sm"
                      >
                        <div className="min-w-0">
                          <span className="font-medium text-[var(--obsidian)] block">
                            {item.name}
                          </span>
                          <span className="text-xs text-[var(--muted)] block lining-nums">
                            {item.tierName || getTierName(itemConc)} ({item.oilPercent}% oil) · {item.size} · ×{item.quantity}
                          </span>
                        </div>
                        <span className="font-semibold text-[var(--obsidian)] shrink-0 lining-nums">
                          {formatRM(lineTotal)}
                        </span>
                      </li>
                    );
                  })}
                </ul>
              )}

              {/* Survey Promo / Voucher Input */}
              <div className="pb-5 border-b border-[var(--line)]">
                <label
                  htmlFor="checkout-promo"
                  className="editorial-label text-xs text-[var(--obsidian)] block mb-2"
                >
                  Survey Discount Code <span className="text-[var(--muted)] font-normal">(Optional)</span>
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
                          void handleApplyPromo();
                        }
                      }}
                      placeholder={VOUCHER_CODE_PLACEHOLDER}
                      className="editorial-input !bg-[var(--white)] !pl-10 uppercase"
                    />
                  </div>
                  <button
                    type="button"
                    onClick={() => void handleApplyPromo()}
                    disabled={isApplyingPromo}
                    className="editorial-btn editorial-btn-secondary !min-h-[46px] !px-5 shrink-0"
                  >
                    {isApplyingPromo ? 'Checking...' : 'Apply'}
                  </button>
                </div>
                {promoError && (
                  <p role="alert" className="mt-1.5 text-xs text-[var(--burgundy)]">
                    {promoError}
                  </p>
                )}
                {promoSuccess && (
                  <p role="status" className="mt-1.5 text-xs text-[var(--obsidian)] font-semibold">
                    {promoSuccess}
                  </p>
                )}
              </div>

              {/* Totals Breakdown */}
              <div className="space-y-3 text-sm">
                <div className="flex items-center justify-between text-[var(--obsidian)]">
                  <span className="text-[var(--muted)]">Merchandise Subtotal</span>
                  <span className="font-semibold lining-nums">{formatRM(preDiscountTotal)}</span>
                </div>

                {discountAmount > 0 && (
                  <div className="flex items-center justify-between text-[var(--burgundy)] lining-nums">
                    <span>VIP Discount ({appliedPromo?.code})</span>
                    <span className="font-semibold">-{formatRM(discountAmount)}</span>
                  </div>
                )}

                {isFreeDeliveryArea(deliveryArea) ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--muted)] inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                      <span>{deliveryArea}</span>
                    </span>
                    <span className="text-[var(--burgundy)] font-semibold shrink-0">
                      {FREE_DELIVERY_BADGE_TEXT}
                    </span>
                  </div>
                ) : isUtmHostelDeliveryArea(deliveryArea) ? (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--muted)] inline-flex items-center gap-1.5 min-w-0">
                      <MapPin className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                      <span className="truncate">{deliveryArea} ({selectedHostel})</span>
                    </span>
                    <span className="text-[var(--obsidian)] font-semibold shrink-0 lining-nums">
                      +{formatRM(deliveryFee)}
                    </span>
                  </div>
                ) : (
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[var(--muted)] inline-flex items-center gap-1.5">
                      <MapPin className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                      <span>Campus Pickup ({selectedHub.name})</span>
                    </span>
                    <span className="text-[var(--burgundy)] font-semibold shrink-0">
                      {formatRM(0)}
                    </span>
                  </div>
                )}

                <div className="flex items-baseline justify-between pt-4 border-t border-[var(--line)]">
                  <span className="editorial-label text-xs font-semibold text-[var(--obsidian)]">
                    Grand Total
                  </span>
                  <strong
                    data-testid="checkout-summary-total"
                    className="editorial-heading text-2xl sm:text-3xl font-bold text-[var(--burgundy)] lining-nums"
                  >
                    {formatRM(grandTotal)}
                  </strong>
                </div>
              </div>

              {/* Primary & Secondary CTAs */}
              <div className="space-y-2.5 pt-1">
                <button
                  type="submit"
                  form="basket-checkout-form"
                  disabled={isSubmitting || items.length === 0 || (items.length > 0 && remainingSlots <= 0)}
                  data-testid="checkout-submit-button"
                  className="editorial-btn editorial-btn-primary w-full !min-h-[52px]"
                >
                  <Sparkle className="w-4 h-4" aria-hidden="true" />
                  <span>{isSubmitting ? 'Submitting Order...' : 'Complete Order & Get Receipt'}</span>
                </button>

                <div className="text-center">
                  <button
                    type="button"
                    onClick={() => onNavigatePage('collection')}
                    className="editorial-text-link"
                  >
                    <ArrowLeft className="w-4 h-4" aria-hidden="true" />
                    <span>Continue Shopping</span>
                  </button>
                </div>
              </div>

              {/* Complimentary Craft & Payment Trust Strip */}
              <div className="p-4 bg-[var(--white)] border border-[var(--line)] flex items-start gap-3 text-xs text-[var(--muted)] leading-relaxed">
                <Medal className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  Includes <strong className="text-[var(--obsidian)]">{DROP_CONFIG.dropNumber} Compounding Certificate</strong>, a burgundy velvet drawstring pouch with your order, and scannable {PAYMENT_METHOD_LABEL} on your receipt.
                </div>
              </div>
            </aside>
          </div>
        </section>
      )}
    </div>
  );
};
