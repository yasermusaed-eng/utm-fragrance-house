import React, { useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  AlertCircle,
  Award,
  Check,
  Flame,
  Mail,
  MapPin,
  Phone,
  ShoppingBag,
  Sparkles,
  User,
  X,
} from 'lucide-react';
import {
  DROP_CONFIG,
  EXTRA_50_OIL_SURCHARGE,
  OIL_CONCENTRATION_HIGH,
  SAMPLE_SET_OIL_CONCENTRATION,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_VIAL_COUNT,
  SAMPLE_SET_VIAL_SIZE_ML,
  formatRM,
} from '../config/fragranceConfig';
import { PRODUCTS, getProductById } from '../data/fragrances';
import { useCart } from '../context/CartContext';
import {
  cartItemToOrderItem,
  getOperationsSummary,
  saveMultiItemOrder,
  type OrderRecord,
  type StoredSampleSet,
} from '../utils/orderTracker';
import {
  validateMalaysianPhone,
  validateOptionalEmail,
} from '../utils/checkoutValidation';
import { ReceiptView } from './ReceiptView';

interface HubOption {
  id: 'meranti' | 'psz';
  name: string;
  location: string;
  hours: string;
}

const CHECKOUT_HUBS: HubOption[] = [
  {
    id: 'meranti',
    name: 'Arked Meranti',
    location: 'Arked Meranti Outdoor Cafe Tables, UTM Skudai',
    hours: 'Mon / Wed / Drop Days · 5:00 PM – 6:30 PM',
  },
  {
    id: 'psz',
    name: 'PSZ Library',
    location: 'Perpustakaan Sultanah Zanariah (PSZ) Main Entrance Foyer',
    hours: 'Tue / Thu · 5:00 PM – 6:30 PM',
  },
];

interface FieldErrors {
  name?: string;
  phone?: string;
  email?: string;
  sampleSet?: string;
  capacity?: string;
}

export const CheckoutModal: React.FC = () => {
  const {
    items,
    totalItems,
    subtotal,
    isCheckoutOpen,
    setCheckoutOpen,
    updateStandardOilPercent,
    clearCart,
  } = useCart();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [selectedHubId, setSelectedHubId] = useState<'meranti' | 'psz'>('meranti');
  const [notes, setNotes] = useState('');
  const [sampleSetEnabled, setSampleSetEnabled] = useState(false);
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  const nameInputRef = useRef<HTMLInputElement>(null);
  const phoneInputRef = useRef<HTMLInputElement>(null);
  const emailInputRef = useRef<HTMLInputElement>(null);
  const modalBodyRef = useRef<HTMLDivElement>(null);

  const opsSummary = getOperationsSummary();
  const remainingSlots = opsSummary.remainingDrop01Bottles;
  const claimedCount = DROP_CONFIG.maxBottles - remainingSlots;

  const selectedHub = useMemo(
    () => CHECKOUT_HUBS.find((h) => h.id === selectedHubId) || CHECKOUT_HUBS[0],
    [selectedHubId]
  );

  useEffect(() => {
    if (submittedOrder && modalBodyRef.current) {
      modalBodyRef.current.scrollTop = 0;
    }
  }, [submittedOrder]);

  const sampleSetCost = sampleSetEnabled ? SAMPLE_SET_PRICE : 0;
  const grandTotal = subtotal + sampleSetCost;

  const handleToggleSampleId = (id: string) => {
    setErrors((prev) => ({ ...prev, sampleSet: undefined }));
    setSelectedSampleIds((prev) => {
      if (prev.includes(id)) {
        return prev.filter((item) => item !== id);
      }
      if (prev.length >= SAMPLE_SET_VIAL_COUNT) {
        return [...prev.slice(1), id];
      }
      return [...prev, id];
    });
  };

  const handleGoToCustomBlend = () => {
    setCheckoutOpen(false);
    setTimeout(() => {
      document.getElementById('custom-blend')?.scrollIntoView({ behavior: 'smooth' });
    }, 150);
  };

  const handleOpenChange = (open: boolean) => {
    setCheckoutOpen(open);
    if (!open) {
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

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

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

    if (sampleSetEnabled && selectedSampleIds.length < SAMPLE_SET_VIAL_COUNT) {
      nextErrors.sampleSet = `Please select ${SAMPLE_SET_VIAL_COUNT} perfumes for your ${SAMPLE_SET_VIAL_COUNT} × ${SAMPLE_SET_VIAL_SIZE_ML}ml sample set.`;
    }

    const liveRemaining = getOperationsSummary().remainingDrop01Bottles;
    if (items.length === 0 && !sampleSetEnabled) {
      nextErrors.capacity = 'Your cart is empty.';
    } else if (items.length > 0 && liveRemaining <= 0) {
      nextErrors.capacity = `${DROP_CONFIG.dropNumber} allocation (${DROP_CONFIG.maxBottles}/${DROP_CONFIG.maxBottles} bottles) is fully claimed.`;
    } else if (items.length > 0 && totalItems > liveRemaining) {
      nextErrors.capacity = `Only ${liveRemaining} numbered ${DROP_CONFIG.dropNumber} slot(s) remaining. Please adjust your cart quantity.`;
    }

    if (Object.keys(nextErrors).length > 0) {
      setErrors(nextErrors);
      if (nextErrors.name) nameInputRef.current?.focus();
      else if (nextErrors.phone) phoneInputRef.current?.focus();
      else if (nextErrors.email) emailInputRef.current?.focus();
      return;
    }

    setErrors({});

    const sampleSetData: StoredSampleSet | undefined =
      sampleSetEnabled && selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT
        ? {
            enabled: true,
            perfumes: selectedSampleIds.map((id) => {
              const prod = getProductById(id)!;
              return { id, name: prod.name, brand: prod.house };
            }),
            price: SAMPLE_SET_PRICE,
            concentration: SAMPLE_SET_OIL_CONCENTRATION,
            vialSizeMl: SAMPLE_SET_VIAL_SIZE_ML,
          }
        : undefined;

    const orderItems = items.map(cartItemToOrderItem);
    const saved = saveMultiItemOrder({
      studentName: name.trim(),
      studentPhone: phoneResult.formatted,
      studentEmail: email.trim() || undefined,
      collegeHostel: 'Campus Hub',
      items: orderItems,
      sampleSet: sampleSetData,
      originalPrice: grandTotal,
      discountAmount: 0,
      totalPrice: grandTotal,
      pickupStation: selectedHub.name,
      notes: notes.trim(),
    });

    clearCart();
    setSampleSetEnabled(false);
    setSelectedSampleIds([]);
    setSubmittedOrder(saved);
    requestAnimationFrame(() => {
      if (modalBodyRef.current) {
        modalBodyRef.current.scrollTop = 0;
      }
    });

    import('canvas-confetti')
      .then(({ default: fireConfetti }) => {
        fireConfetti({
          particleCount: 80,
          spread: 65,
          origin: { y: 0.6 },
          colors: ['#D4AF37', '#F6E3B4', '#851628'],
        });
      })
      .catch(() => {});
  };

  const handleCloseDone = () => {
    setCheckoutOpen(false);
    setSubmittedOrder(null);
    setErrors({});
    setName('');
    setPhone('');
    setEmail('');
    setNotes('');
    setSampleSetEnabled(false);
    setSelectedSampleIds([]);
  };

  const currentPhase = submittedOrder ? 3 : 2;

  return (
    <Dialog.Root open={isCheckoutOpen} onOpenChange={handleOpenChange}>
      <Dialog.Portal>
        <Dialog.Overlay className="no-print fixed inset-0 z-50 bg-[#070103]/85 backdrop-blur-md" />
        <Dialog.Content
          data-testid="checkout-modal-content"
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 print:static print:left-auto print:top-auto print:translate-x-0 print:translate-y-0 print:w-full print:max-w-full print:max-h-none print:overflow-visible print:border-0 print:shadow-none print:bg-white glass-modal rounded-3xl border border-[#D4AF37]/35 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
        >
          {/* Header + Progress Indicator (hidden when printing receipt) */}
          <div className="no-print p-5 sm:p-6 bg-gradient-to-r from-[#2a070f] via-[#1a040a] to-[#2a070f] border-b border-[#D4AF37]/25 space-y-4 shrink-0">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4] shrink-0">
                  <ShoppingBag className="w-4 h-4" aria-hidden="true" />
                </div>
                <div className="min-w-0">
                  <Dialog.Title className="font-cinzel text-lg sm:text-xl font-bold text-white leading-tight">
                    {submittedOrder ? 'Order Confirmation & Receipt' : 'Campus Pickup Checkout'}
                  </Dialog.Title>
                  <Dialog.Description className="text-xs text-[#C5B3A3] mt-0.5">
                    {submittedOrder
                      ? `Order ${submittedOrder.id} · Zero shipping fee campus collection`
                      : `${DROP_CONFIG.dropNumber} · RM 0 Campus Pickup · Inspect Before Pay`}
                  </Dialog.Description>
                </div>
              </div>

              <Dialog.Close asChild>
                <button
                  type="button"
                  aria-label="Close checkout dialog"
                  className="w-11 h-11 rounded-full bg-[#1e050b] border border-[#D4AF37]/35 hover:border-[#D4AF37] text-[#B8A79A] hover:text-white flex items-center justify-center transition-colors cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" aria-hidden="true" />
                </button>
              </Dialog.Close>
            </div>

            {/* 3-Step Checkout Progress Bar */}
            <ol
              aria-label="Checkout progress"
              data-testid="checkout-progress"
              className="grid grid-cols-3 gap-2 text-xs"
            >
              {[
                { step: 1, shortLabel: 'Cart', label: 'Cart Reviewed' },
                { step: 2, shortLabel: 'Pickup', label: 'Pickup Details' },
                { step: 3, shortLabel: 'Receipt', label: 'Confirmed Receipt' },
              ].map((phase) => {
                const isDone = currentPhase > phase.step;
                const isActive = currentPhase === phase.step;
                return (
                  <li
                    key={phase.step}
                    aria-current={isActive ? 'step' : undefined}
                    className={`px-2.5 sm:px-3 py-2 rounded-xl border flex items-center justify-center sm:justify-start gap-1.5 sm:gap-2 ${
                      isActive
                        ? 'bg-[#2c0812] border-[#D4AF37] text-[#F6E3B4]'
                        : isDone
                        ? 'bg-[#19050b] border-emerald-500/40 text-emerald-300'
                        : 'bg-[#130307] border-[#D4AF37]/20 text-[#B8A79A]'
                    }`}
                  >
                    <span
                      className={`w-5 h-5 rounded-full text-[11px] font-bold flex items-center justify-center shrink-0 lining-nums ${
                        isDone
                          ? 'bg-emerald-500/20 text-emerald-300'
                          : isActive
                          ? 'bg-[#D4AF37] text-[#140306]'
                          : 'bg-[#24070f] text-[#B8A79A]'
                      }`}
                    >
                      {isDone ? <Check className="w-3 h-3" aria-hidden="true" /> : phase.step}
                    </span>
                    <span className="sm:hidden font-semibold">{phase.shortLabel}</span>
                    <span className="hidden sm:inline font-semibold">{phase.label}</span>
                  </li>
                );
              })}
            </ol>
          </div>

          {/* Modal Body */}
          <div ref={modalBodyRef} className="p-5 sm:p-7 overflow-y-auto flex-1">
            {submittedOrder ? (
              <ReceiptView order={submittedOrder} onDone={handleCloseDone} />
            ) : (
              <form
                onSubmit={handleSubmit}
                noValidate
                className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start text-left"
              >
                {/* Left Column: Customer & Hub Form */}
                <div className="lg:col-span-7 space-y-5">
                  {errors.capacity && (
                    <div
                      role="alert"
                      className="p-3.5 rounded-xl bg-rose-950/60 border border-rose-500/45 text-xs text-rose-200 flex items-center gap-2"
                    >
                      <AlertCircle className="w-4 h-4 shrink-0 text-rose-300" aria-hidden="true" />
                      <span>{errors.capacity}</span>
                    </div>
                  )}

                  {/* Full Name */}
                  <div>
                    <label
                      htmlFor="checkout-name"
                      className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-1.5"
                    >
                      Full Name <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <User
                        className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        ref={nameInputRef}
                        id="checkout-name"
                        type="text"
                        required
                        value={name}
                        onChange={(e) => {
                          setName(e.target.value);
                          if (errors.name) setErrors((p) => ({ ...p, name: undefined }));
                        }}
                        aria-invalid={Boolean(errors.name)}
                        aria-describedby={errors.name ? 'checkout-name-error' : undefined}
                        placeholder="e.g. Ahmad Syafiq"
                        className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-[#18040a] border rounded-xl text-sm text-white placeholder-[#B8A79A]/75 placeholder:opacity-100 focus:outline-none ${
                          errors.name
                            ? 'border-rose-500 focus:border-rose-400'
                            : 'border-[#D4AF37]/35 focus:border-[#F6E3B4]'
                        }`}
                      />
                    </div>
                    {errors.name && (
                      <p
                        id="checkout-name-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-300 flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.name}</span>
                      </p>
                    )}
                  </div>

                  {/* Malaysian +60 Phone */}
                  <div>
                    <label
                      htmlFor="checkout-phone"
                      className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-1.5"
                    >
                      Malaysian WhatsApp Number (+60) <span className="text-rose-400">*</span>
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        ref={phoneInputRef}
                        id="checkout-phone"
                        type="tel"
                        inputMode="tel"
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
                        className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-[#18040a] border rounded-xl text-sm text-white lining-nums placeholder-[#B8A79A]/75 placeholder:opacity-100 focus:outline-none ${
                          errors.phone
                            ? 'border-rose-500 focus:border-rose-400'
                            : 'border-[#D4AF37]/35 focus:border-[#F6E3B4]'
                        }`}
                      />
                    </div>
                    {errors.phone ? (
                      <p
                        id="checkout-phone-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-300 flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.phone}</span>
                      </p>
                    ) : (
                      <p id="checkout-phone-hint" className="mt-1.5 text-[11px] text-[#B8A79A]">
                        Requires a valid Malaysian mobile number (+60 / 01X).
                      </p>
                    )}
                  </div>

                  {/* Optional Email */}
                  <div>
                    <label
                      htmlFor="checkout-email"
                      className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-1.5"
                    >
                      Email Address <span className="text-[#B8A79A] font-normal">(Optional)</span>
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-4 h-4 text-[#D4AF37] absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        ref={emailInputRef}
                        id="checkout-email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);
                          if (errors.email) setErrors((p) => ({ ...p, email: undefined }));
                        }}
                        onBlur={handleValidateEmailBlur}
                        aria-invalid={Boolean(errors.email)}
                        aria-describedby={errors.email ? 'checkout-email-error' : undefined}
                        placeholder="e.g. student@graduate.utm.my"
                        className={`w-full min-h-[44px] pl-10 pr-4 py-2.5 bg-[#18040a] border rounded-xl text-sm text-white placeholder-[#B8A79A]/75 placeholder:opacity-100 focus:outline-none ${
                          errors.email
                            ? 'border-rose-500 focus:border-rose-400'
                            : 'border-[#D4AF37]/35 focus:border-[#F6E3B4]'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p
                        id="checkout-email-error"
                        role="alert"
                        className="mt-1.5 text-xs text-rose-300 flex items-center gap-1.5"
                      >
                        <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        <span>{errors.email}</span>
                      </p>
                    )}
                  </div>

                  {/* Campus Hub Selection */}
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2">
                      Campus Pickup Hub <span className="text-emerald-300 normal-case font-medium">(RM 0)</span>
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
                            className={`min-h-[44px] p-3.5 rounded-xl border cursor-pointer transition-all flex items-start gap-2.5 ${
                              isChecked
                                ? 'bg-[#2a070f] border-[#D4AF37] shadow-md'
                                : 'bg-[#18040a] border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                            }`}
                          >
                            <input
                              type="radio"
                              name="checkout-hub"
                              value={hub.id}
                              checked={isChecked}
                              onChange={() => setSelectedHubId(hub.id)}
                              className="mt-1 w-4 h-4 accent-[#D4AF37] cursor-pointer shrink-0"
                            />
                            <div className="text-xs min-w-0">
                              <strong className="text-white block font-bold">{hub.name}</strong>
                              <span className="text-[#C5B3A3] block mt-0.5 text-[11px]">{hub.location}</span>
                              <span className="text-[#D4AF37] block mt-1 text-[10px] font-medium">{hub.hours}</span>
                            </div>
                          </label>
                        );
                      })}
                    </div>
                  </div>

                  {/* 3 × 2ml Discovery Sample Set Add-On */}
                  <div className="rounded-2xl bg-[#18040a] border border-[#D4AF37]/35 p-4 space-y-3">
                    <div className="flex items-start justify-between gap-3">
                      <label className="flex items-start gap-3 cursor-pointer">
                        <input
                          type="checkbox"
                          data-testid="checkout-sample-toggle"
                          checked={sampleSetEnabled}
                          onChange={(e) => {
                            const checked = e.target.checked;
                            setSampleSetEnabled(checked);
                            setErrors((prev) => ({ ...prev, sampleSet: undefined }));
                            if (!checked) setSelectedSampleIds([]);
                          }}
                          className="mt-0.5 w-5 h-5 accent-[#D4AF37] rounded cursor-pointer shrink-0"
                        />
                        <div>
                          <span className="text-xs font-bold uppercase tracking-wider text-white block">
                            Add {SAMPLE_SET_VIAL_COUNT} × {SAMPLE_SET_VIAL_SIZE_ML}ml Discovery Sample Set
                          </span>
                          <span className="text-[11px] text-[#C5B3A3] block mt-0.5">
                            Pick {SAMPLE_SET_VIAL_COUNT} scents in {SAMPLE_SET_VIAL_SIZE_ML}ml spray vials ({SAMPLE_SET_OIL_CONCENTRATION}% oil) to test before or with your bottle.
                          </span>
                        </div>
                      </label>
                      <span className="text-xs font-bold text-[#F6E3B4] px-2.5 py-1 rounded-full bg-[#24070f] border border-[#D4AF37]/40 shrink-0 lining-nums">
                        +{formatRM(SAMPLE_SET_PRICE)}
                      </span>
                    </div>

                    {sampleSetEnabled && (
                      <div className="pt-2 border-t border-[#D4AF37]/20 space-y-2.5">
                        <div className="flex items-center justify-between text-[11px]">
                          <span className="text-[#F6E3B4] font-semibold">
                            Pick {SAMPLE_SET_VIAL_COUNT} scents ({selectedSampleIds.length}/{SAMPLE_SET_VIAL_COUNT} selected)
                          </span>
                          {selectedSampleIds.length > 0 && (
                            <button
                              type="button"
                              onClick={() => setSelectedSampleIds([])}
                              className="text-[#D4AF37] hover:underline cursor-pointer"
                            >
                              Clear
                            </button>
                          )}
                        </div>

                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                          {PRODUCTS.filter((p) => p.inStock !== false).map((p) => {
                            const isPicked = selectedSampleIds.includes(p.id);
                            return (
                              <button
                                key={p.id}
                                type="button"
                                aria-pressed={isPicked}
                                onClick={() => handleToggleSampleId(p.id)}
                                data-testid={`checkout-sample-${p.slug}`}
                                className={`min-h-[44px] px-2.5 py-2 rounded-xl border text-left text-[11px] font-semibold transition-all cursor-pointer flex items-center justify-between gap-1.5 ${
                                  isPicked
                                    ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4]'
                                    : 'bg-[#120306] text-[#E2D4C6] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                                }`}
                              >
                                <span className="truncate">{p.name}</span>
                                {isPicked && <Check className="w-3.5 h-3.5 shrink-0 stroke-[3]" aria-hidden="true" />}
                              </button>
                            );
                          })}
                        </div>

                        {errors.sampleSet && (
                          <p role="alert" className="text-xs text-rose-300 flex items-center gap-1.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                            <span>{errors.sampleSet}</span>
                          </p>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Notes */}
                  <div>
                    <label
                      htmlFor="checkout-notes"
                      className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-1.5"
                    >
                      Order Notes <span className="text-[#B8A79A] font-normal">(Optional)</span>
                    </label>
                    <textarea
                      id="checkout-notes"
                      rows={2}
                      maxLength={250}
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Preferred pickup day/time or special instructions..."
                      className="w-full min-h-[76px] p-3 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-sm text-white placeholder-[#B8A79A]/75 placeholder:opacity-100 focus:border-[#F6E3B4] focus:outline-none"
                    />
                  </div>
                </div>

                {/* Right Column: Sticky Order Summary on Desktop */}
                <aside
                  aria-label="Checkout order summary"
                  className="lg:col-span-5 lg:sticky lg:top-0 rounded-2xl bg-[#160409] border border-[#D4AF37]/35 p-5 space-y-4"
                >
                  <div className="flex items-center justify-between gap-2 pb-3 border-b border-[#D4AF37]/20">
                    <h3 className="font-cinzel text-base font-bold text-white">
                      Order Summary
                    </h3>
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-[#F6E3B4] lining-nums">
                      <Flame className="w-3.5 h-3.5 text-orange-400" aria-hidden="true" />
                      <span>{claimedCount} / {DROP_CONFIG.maxBottles} claimed</span>
                    </span>
                  </div>

                  {/* Allocation Certificate Callout */}
                  <div className="p-3 rounded-xl bg-[#22060e] border border-[#D4AF37]/30 flex items-start gap-2.5 text-xs">
                    <Award className="w-4 h-4 text-[#D4AF37] shrink-0 mt-0.5" aria-hidden="true" />
                    <div className="text-[#D8C7B8] leading-relaxed">
                      Includes official <strong className="text-[#F6E3B4]">{DROP_CONFIG.dropNumber} Numbered Certificate</strong>.{' '}
                      <span className="text-[#B8A79A] lining-nums">
                        {remainingSlots} of {DROP_CONFIG.maxBottles} slots open.
                      </span>
                    </div>
                  </div>

                  {/* Cart Lines */}
                  <ul className="space-y-2.5 max-h-60 overflow-y-auto pr-1" data-testid="checkout-summary-items">
                    {items.map((item) => {
                      const lineTotal = item.unitPrice * item.quantity;
                      if (item.type === 'custom') {
                        return (
                          <li
                            key={item.id}
                            data-item-type="custom"
                            className="p-3 rounded-xl bg-[#1d050c] border border-[#D4AF37]/25 flex items-start justify-between gap-2 text-xs"
                          >
                            <div className="min-w-0">
                              <strong className="text-white block font-semibold">{item.name}</strong>
                              {item.notes && (
                                <span className="text-[11px] text-[#C5B3A3] italic block mt-0.5">
                                  &ldquo;{item.notes}&rdquo;
                                </span>
                              )}
                              {item.quantity > 1 && (
                                <span className="text-[11px] text-[#B8A79A] block lining-nums">
                                  Qty {item.quantity}
                                </span>
                              )}
                            </div>
                            <strong className="font-cinzel text-sm font-bold text-[#F6E3B4] shrink-0 lining-nums">
                              {formatRM(lineTotal)}
                            </strong>
                          </li>
                        );
                      }

                      const surcharge50 = EXTRA_50_OIL_SURCHARGE[item.size];
                      return (
                        <li
                          key={item.id}
                          data-item-type="standard"
                          className="p-3 rounded-xl bg-[#1d050c] border border-[#D4AF37]/25 space-y-2 text-xs"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div className="min-w-0">
                              <strong className="text-white block font-semibold">{item.name}</strong>
                              <span className="text-[11px] text-[#C5B3A3] block lining-nums">
                                {item.size} · {item.oilPercent}% oil concentration · ×{item.quantity}
                              </span>
                            </div>
                            <strong className="font-cinzel text-sm font-bold text-[#F6E3B4] shrink-0 lining-nums">
                              {formatRM(lineTotal)}
                            </strong>
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 pt-1" role="group" aria-label={`Oil concentration for ${item.name} ${item.size}`}>
                            <button
                              type="button"
                              onClick={() => updateStandardOilPercent(item.id, 30)}
                              aria-pressed={item.oilPercent === 30}
                              className={`min-h-[36px] px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors ${
                                item.oilPercent === 30
                                  ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4]'
                                  : 'bg-[#120306] text-[#C9B7A7] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                              }`}
                            >
                              30% Oil
                            </button>
                            <button
                              type="button"
                              onClick={() => updateStandardOilPercent(item.id, OIL_CONCENTRATION_HIGH)}
                              aria-pressed={item.oilPercent === OIL_CONCENTRATION_HIGH}
                              className={`min-h-[36px] px-2 py-1 rounded-lg border text-[11px] font-semibold cursor-pointer transition-colors lining-nums ${
                                item.oilPercent === OIL_CONCENTRATION_HIGH
                                  ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4]'
                                  : 'bg-[#120306] text-[#C9B7A7] border-[#D4AF37]/25 hover:border-[#D4AF37]/60'
                              }`}
                            >
                              50% Oil (+{formatRM(surcharge50)})
                            </button>
                          </div>
                        </li>
                      );
                    })}

                    {sampleSetEnabled && (
                      <li
                        data-item-type="sample-set"
                        className="p-3 rounded-xl bg-[#1d050c] border border-[#D4AF37]/30 flex items-start justify-between gap-2 text-xs"
                      >
                        <div className="min-w-0">
                          <strong className="text-white block font-semibold lining-nums">
                            Discovery Sample Set ({SAMPLE_SET_VIAL_COUNT} × {SAMPLE_SET_VIAL_SIZE_ML}ml)
                          </strong>
                          <span className="text-[11px] text-[#C5B3A3] block">
                            {selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT
                              ? selectedSampleIds.map((id) => getProductById(id)?.name || id).join(', ')
                              : `${selectedSampleIds.length}/${SAMPLE_SET_VIAL_COUNT} scents selected`}
                          </span>
                        </div>
                        <strong className="font-cinzel text-sm font-bold text-[#F6E3B4] shrink-0 lining-nums">
                          {formatRM(SAMPLE_SET_PRICE)}
                        </strong>
                      </li>
                    )}
                  </ul>

                  <button
                    type="button"
                    onClick={handleGoToCustomBlend}
                    className="w-full text-left p-2.5 rounded-xl bg-[#120306] border border-[#D4AF37]/25 hover:border-[#D4AF37]/55 text-[11px] text-[#D8C7B8] transition-colors cursor-pointer"
                  >
                    Want a custom bottle crafted to your own RM budget?{' '}
                    <span className="text-[#F6E3B4] font-semibold underline">Open Custom Budget Blend →</span>
                  </button>

                  {/* Totals */}
                  <div className="pt-3 border-t border-[#D4AF37]/25 space-y-2 text-xs">
                    <div className="flex items-center justify-between text-[#C5B3A3]">
                      <span className="flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                        <span>Pickup ({selectedHub.name})</span>
                      </span>
                      <span className="text-emerald-300 font-semibold">{formatRM(0)}</span>
                    </div>

                    <div className="flex items-baseline justify-between pt-2 border-t border-[#D4AF37]/20">
                      <span className="text-xs font-bold uppercase tracking-wider text-white">
                        Grand Total
                      </span>
                      <strong
                        data-testid="checkout-summary-total"
                        className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums"
                      >
                        {formatRM(grandTotal)}
                      </strong>
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={(items.length === 0 && !sampleSetEnabled) || (items.length > 0 && remainingSlots <= 0)}
                    data-testid="checkout-submit-button"
                    className="btn-gold-primary gold-shimmer w-full min-h-[48px] px-5 py-3.5 rounded-xl text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <Sparkles className="w-4 h-4" aria-hidden="true" />
                    <span>Complete Order &amp; Get Receipt</span>
                  </button>
                </aside>
              </form>
            )}
          </div>
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
