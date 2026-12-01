import React, { useState, useEffect } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  X,
  Sparkles,
  CheckCircle,
  Package,
  Plus,
  Minus,
  ShoppingCart,
  Phone,
  User,
  AlertTriangle,
  Building2,
  Tag,
  FlaskConical,
  Check,
  RotateCcw
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  PRODUCTS,
  SIZE_OPTIONS,
  PICKUP_STATIONS,
  getProductById,
  getProductPrice,
  getMinPriceForSize,
  type BottleSize
} from '../data/fragrances';
import {
  saveMultiItemOrder,
  isCustomOrderItem,
  type OrderItem,
  type OrderRecord,
  type StoredSampleSet
} from '../utils/orderTracker';
import { validatePromoCode, markCodeAsUsed, type DiscountCode } from '../data/discountCodes';
import {
  OIL_CONCENTRATION,
  OIL_CONCENTRATION_HIGH,
  OIL_CONCENTRATION_LABEL,
  OIL_CONCENTRATION_OPTIONS,
  EXTRA_50_OIL_SURCHARGE,
  DEFAULT_BOTTLE_SIZE,
  DROP_CONFIG,
  WHATSAPP_ORDER_PHONE,
  SURVEY_DISCOUNT_PERCENT,
  clampConcentration,
  getConcentrationLabel,
  getProductPriceWithConcentration,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_OIL_CONCENTRATION,
  SAMPLE_SET_VIAL_SIZE_ML,
  SAMPLE_SET_VIAL_COUNT,
  formatRM,
  type ValidConcentration
} from '../config/fragranceConfig';
import confetti from 'canvas-confetti';

interface WhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedFragranceId?: string;
  preselectedSize?: BottleSize;
}

// A cart row identified by fragrance + size, with selectable 30% or 50% Oil Concentration
interface CartRow {
  key: string;
  fragranceId: string;
  size: BottleSize;
  concentration: ValidConcentration;
  quantity: number;
}

const DRAFT_STORAGE_KEY = 'utm_order_draft_v1';

interface OrderDraftState {
  cart: Record<string, CartRow>;
  sampleSetEnabled: boolean;
  selectedSampleIds: string[];
  studentName: string;
  studentPhone: string;
  collegeHostel: string;
  pickupStationId: string;
  notes: string;
  hadDraftUpgrade: boolean;
}

function makeCartKey(fragranceId: string, size: BottleSize): string {
  return `${fragranceId}__${size}`;
}

function isValidBottleSize(val: unknown): val is BottleSize {
  return val === '30ml' || val === '50ml';
}

function loadOrderDraft(): OrderDraftState {
  const empty: OrderDraftState = {
    cart: {},
    sampleSetEnabled: false,
    selectedSampleIds: [],
    studentName: '',
    studentPhone: '',
    collegeHostel: UTM_COLLEGES[0],
    pickupStationId: PICKUP_STATIONS[0].id,
    notes: '',
    hadDraftUpgrade: false,
  };

  try {
    const raw = localStorage.getItem(DRAFT_STORAGE_KEY);
    if (!raw) return empty;
    const parsed = JSON.parse(raw);

    const sanitizedCart: Record<string, CartRow> = {};
    let hadDraftUpgrade = false;

    if (parsed.cart && typeof parsed.cart === 'object') {
      for (const value of Object.values(parsed.cart as Record<string, Record<string, unknown>>)) {
        if (!value || typeof value.fragranceId !== 'string' || !getProductById(value.fragranceId)) continue;
        const size: BottleSize = isValidBottleSize(value.size) ? value.size : '50ml';
        if (value.size && !isValidBottleSize(value.size)) {
          hadDraftUpgrade = true;
        }
        const conc: ValidConcentration =
          Number(value.concentration) === OIL_CONCENTRATION_HIGH ? 50 : OIL_CONCENTRATION;

        const qty = Math.max(1, Math.round(Number(value.quantity || 1)));
        const key = makeCartKey(value.fragranceId, size);

        if (sanitizedCart[key]) {
          sanitizedCart[key].quantity += qty;
        } else {
          sanitizedCart[key] = {
            key,
            fragranceId: value.fragranceId,
            size,
            concentration: conc,
            quantity: qty,
          };
        }
      }
    }

    const rawSamples: unknown[] = Array.isArray(parsed.selectedSampleIds) ? parsed.selectedSampleIds : [];
    const filteredSamples: string[] = rawSamples.filter(
      (id: unknown): id is string =>
        typeof id === 'string' && PRODUCTS.some(p => p.id === id && p.inStock !== false)
    );
    const validSamples: string[] = Array.from(new Set<string>(filteredSamples)).slice(0, SAMPLE_SET_VIAL_COUNT);

    return {
      cart: sanitizedCart,
      sampleSetEnabled: Boolean(parsed.sampleSetEnabled),
      selectedSampleIds: validSamples,
      studentName: typeof parsed.studentName === 'string' ? parsed.studentName : '',
      studentPhone: typeof parsed.studentPhone === 'string' ? parsed.studentPhone : '',
      collegeHostel:
        typeof parsed.collegeHostel === 'string' && UTM_COLLEGES.includes(parsed.collegeHostel)
          ? parsed.collegeHostel
          : UTM_COLLEGES[0],
      pickupStationId:
        typeof parsed.pickupStationId === 'string' && PICKUP_STATIONS.some(p => p.id === parsed.pickupStationId)
          ? parsed.pickupStationId
          : PICKUP_STATIONS[0].id,
      notes: typeof parsed.notes === 'string' ? parsed.notes : '',
      hadDraftUpgrade,
    };
  } catch {
    return empty;
  }
}

function updateCartRowSize(
  prev: Record<string, CartRow>,
  rowKey: string,
  nextSize: BottleSize
): Record<string, CartRow> {
  const row = prev[rowKey];
  if (!row) return prev;
  const newKey = makeCartKey(row.fragranceId, nextSize);
  if (newKey === rowKey) return prev;

  const next = { ...prev };
  delete next[rowKey];

  if (next[newKey]) {
    next[newKey] = {
      ...next[newKey],
      quantity: next[newKey].quantity + row.quantity,
    };
  } else {
    next[newKey] = {
      ...row,
      key: newKey,
      size: nextSize,
    };
  }
  return next;
}

const UTM_COLLEGES = [
  'KTDI (Kolej Tun Dr. Ismail)',
  'KDOJ (Kolej Dato Onn Jaafar)',
  'Kolej 9 & 10',
  'KTR (Kolej Tun Razak)',
  'KDSE (Kolej Datin Seri Endon)',
  'KRP (Kolej Rahman Putra)',
  'KTHO (Kolej Tun Hussein Onn)',
  'Kolej Perdana',
  'Taman Universiti (Off Campus)',
  'Skudai / Other Outside Campus'
];

export const WhatsAppOrderModal: React.FC<WhatsAppOrderModalProps> = ({
  isOpen,
  onClose,
  preselectedFragranceId,
  preselectedSize,
}) => {
  const [initialDraft] = useState<OrderDraftState>(() => loadOrderDraft());

  // ----- Cart state (persisted draft across accidental close) -----
  const [cart, setCart] = useState<Record<string, CartRow>>(initialDraft.cart);
  const [preferredSize, setPreferredSize] = useState<BottleSize>(() => preselectedSize || DEFAULT_BOTTLE_SIZE);
  const [clampedNotice] = useState<string>(
    initialDraft.hadDraftUpgrade
      ? `Saved draft items were updated to our verified ${OIL_CONCENTRATION_LABEL} and ${SIZE_OPTIONS.map(s => s.size).join(' / ')} bottle lineup.`
      : ''
  );

  // ----- Discovery Sample Set state -----
  const [sampleSetEnabled, setSampleSetEnabled] = useState<boolean>(initialDraft.sampleSetEnabled);
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>(initialDraft.selectedSampleIds);
  const [pickingSlotIndex, setPickingSlotIndex] = useState<number | null>(null);

  // ----- Customer Form state -----
  const [studentName, setStudentName] = useState<string>(initialDraft.studentName);
  const [studentPhone, setStudentPhone] = useState<string>(initialDraft.studentPhone);
  const [collegeHostel, setCollegeHostel] = useState<string>(initialDraft.collegeHostel);
  const [pickupStationId, setPickupStationId] = useState<string>(initialDraft.pickupStationId);
  const [notes, setNotes] = useState<string>(initialDraft.notes);
  const [formError, setFormError] = useState<string>('');

  // ----- Promo Code state -----
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState<string>('');
  const [promoSuccess, setPromoSuccess] = useState<string>('');

  // Post-submit confirmation screen
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  // Only in-stock products for sample discovery set
  const inStockFragrances = PRODUCTS.filter(p => p.inStock !== false);

  // Persist draft to localStorage cleanly
  useEffect(() => {
    try {
      localStorage.setItem(
        DRAFT_STORAGE_KEY,
        JSON.stringify({
          cart,
          sampleSetEnabled,
          selectedSampleIds,
          studentName,
          studentPhone,
          collegeHostel,
          pickupStationId,
          notes,
        })
      );
    } catch (err) {
      console.error('Failed to persist order draft', err);
    }
  }, [cart, sampleSetEnabled, selectedSampleIds, studentName, studentPhone, collegeHostel, pickupStationId, notes]);

  // Open/close sync (preserves draft on close!)
  useEffect(() => {
    if (isOpen) {
      const rafId = requestAnimationFrame(() => {
        setFormError('');
        setPickingSlotIndex(null);

        if (preselectedSize) {
          setPreferredSize(preselectedSize);
        } else if (!preselectedFragranceId) {
          setPreferredSize(DEFAULT_BOTTLE_SIZE);
        }

        if (preselectedFragranceId) {
          const targetSize = preselectedSize || DEFAULT_BOTTLE_SIZE;
          setCart(prev => {
            const alreadyHasScent = Object.values(prev).some(row => row.fragranceId === preselectedFragranceId);
            if (alreadyHasScent) return prev;
            const key = makeCartKey(preselectedFragranceId, targetSize);
            return {
              ...prev,
              [key]: {
                key,
                fragranceId: preselectedFragranceId,
                size: targetSize,
                concentration: OIL_CONCENTRATION,
                quantity: 1,
              },
            };
          });
        }
      });
      return () => cancelAnimationFrame(rafId);
    } else {
      const rafId = requestAnimationFrame(() => {
        setSubmittedOrder(null);
        setPromoError('');
      });
      return () => cancelAnimationFrame(rafId);
    }
  }, [isOpen, preselectedFragranceId, preselectedSize]);

  // ----- Cart helpers -----
  const cartRows = Object.values(cart);
  const isInCart = (fragranceId: string) => cartRows.some(row => row.fragranceId === fragranceId);
  const countForFragrance = (fragranceId: string) =>
    cartRows.filter(r => r.fragranceId === fragranceId).reduce((sum, r) => sum + r.quantity, 0);

  const toggleFragrance = (fragranceId: string) => {
    setCart(prev => {
      const existingKeys = Object.values(prev)
        .filter(r => r.fragranceId === fragranceId)
        .map(r => r.key);

      if (existingKeys.length > 0) {
        const next = { ...prev };
        existingKeys.forEach(k => delete next[k]);
        return next;
      }

      const key = makeCartKey(fragranceId, preferredSize);
      return {
        ...prev,
        [key]: { key, fragranceId, size: preferredSize, concentration: OIL_CONCENTRATION, quantity: 1 },
      };
    });
  };

  const removeCartRow = (rowKey: string) => {
    setCart(prev => {
      const next = { ...prev };
      delete next[rowKey];
      return next;
    });
  };

  const updateSize = (rowKey: string, size: BottleSize) => {
    setCart(prev => updateCartRowSize(prev, rowKey, size));
  };

  const updateConcentration = (rowKey: string, concentration: ValidConcentration) => {
    setCart(prev => {
      const current = prev[rowKey];
      if (!current) return prev;
      return { ...prev, [rowKey]: { ...current, concentration } };
    });
  };

  const updateQty = (rowKey: string, delta: number) => {
    setCart(prev => {
      const current = prev[rowKey];
      if (!current) return prev;
      const next = Math.max(1, current.quantity + delta);
      return { ...prev, [rowKey]: { ...current, quantity: next } };
    });
  };

  const handleClearDraftSelections = () => {
    setCart({});
    setSampleSetEnabled(false);
    setSelectedSampleIds([]);
    setPickingSlotIndex(null);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoError('');
    setPromoSuccess('');
    setFormError('');
  };

  // ----- Sample Set Handlers -----
  const handleToggleSampleSet = () => {
    setSampleSetEnabled(prev => {
      const next = !prev;
      if (!next) {
        setSelectedSampleIds([]);
        setPickingSlotIndex(null);
      }
      return next;
    });
  };

  const handleSelectSample = (fragranceId: string) => {
    if (pickingSlotIndex === null) return;

    setSelectedSampleIds(prev => {
      const next = [...prev];
      if (next.includes(fragranceId)) {
        return next;
      }
      next[pickingSlotIndex] = fragranceId;
      return next.filter(Boolean);
    });

    setPickingSlotIndex(null);
  };

  const handleRemoveSampleSlot = (index: number) => {
    setSelectedSampleIds(prev => prev.filter((_, idx) => idx !== index));
  };

  // ----- Computed totals (all bottle prices resolved directly from products.json) -----
  const cartCount = cartRows.reduce((s, r) => s + r.quantity, 0);
  const bottleSubtotal = cartRows.reduce((s, r) => {
    const product = getProductById(r.fragranceId);
    if (!product) return s;
    const base = getProductPrice(product, r.size);
    return s + getProductPriceWithConcentration(base, r.size, r.concentration) * r.quantity;
  }, 0);
  const sampleSetCost = sampleSetEnabled ? SAMPLE_SET_PRICE : 0;
  const subtotal = bottleSubtotal + sampleSetCost;

  const discountAmount = appliedPromo ? Math.round(subtotal * (appliedPromo.discountPercent / 100)) : 0;
  const finalTotal = Math.max(0, subtotal - discountAmount);
  const currentStation = PICKUP_STATIONS.find(p => p.id === pickupStationId) || PICKUP_STATIONS[0];

  // ----- Promo code handler -----
  const handleApplyPromo = () => {
    setPromoError('');
    setPromoSuccess('');

    if (!promoInput.trim()) {
      setPromoError('Please enter a voucher code.');
      return;
    }

    const result = validatePromoCode(promoInput);
    if (!result.isValid || !result.discount) {
      setPromoError(result.message);
      return;
    }

    setAppliedPromo(result.discount);
    const savedRm = Math.round(subtotal * (result.discount.discountPercent / 100));
    setPromoSuccess(`VIP Voucher Valid! ${result.discount.discountPercent}% Survey Discount Applied (-${formatRM(savedRm)})`);
  };

  // ----- WhatsApp message generator -----
  const generateWhatsAppMessage = (orderData?: OrderRecord) => {
    const useName = orderData ? orderData.studentName : studentName.trim();
    const usePhone = orderData ? orderData.studentPhone : studentPhone.trim();
    const useCollege = orderData ? orderData.collegeHostel : collegeHostel;
    const useNotes = orderData ? orderData.notes : notes.trim();
    const useSubtotal = orderData ? orderData.originalPrice : subtotal;
    const useDiscountAmount = orderData ? (orderData.discountAmount || 0) : discountAmount;
    const useDiscountCode = orderData ? orderData.discountCode : appliedPromo?.code;
    const useDiscountPercent = appliedPromo?.discountPercent || SURVEY_DISCOUNT_PERCENT;
    const useFinalTotal = orderData ? orderData.totalPrice : finalTotal;

    const greeting = useName
      ? `Hi NUZA Fragrance House! My name is ${useName}.`
      : `Hi NUZA Fragrance House!`;

    const itemLines = orderData
      ? orderData.items
        .map((item, idx) => {
          const lineTotal = item.price * item.quantity;
          if (isCustomOrderItem(item)) {
            return (
              `ITEM ${idx + 1}: ${item.fullName} x ${item.quantity}\n` +
              (item.notes ? `- Notes: ${item.notes}\n` : '') +
              `- Price: ${formatRM(lineTotal)}`
            );
          }
          const sizeOpt = SIZE_OPTIONS.find(s => s.size === item.size);
          const concLabel = getConcentrationLabel(item.concentration || OIL_CONCENTRATION);

          return (
            `ITEM ${idx + 1}: ${item.fullName} (${item.brand})\n` +
            `- Size: ${item.size} (${sizeOpt?.label || 'Bottle'}) x ${item.quantity} bottle(s)\n` +
            `- Formulation: ${concLabel}\n` +
            `- Price: ${formatRM(lineTotal)}`
          );
        })
        .join('\n\n')
      : cartRows
        .map((row, idx) => {
          const prod = getProductById(row.fragranceId)!;
          const sizeOpt = SIZE_OPTIONS.find(s => s.size === row.size)!;
          const unitPrice = getProductPriceWithConcentration(
            getProductPrice(prod, row.size),
            row.size,
            row.concentration
          );
          const lineTotal = unitPrice * row.quantity;
          const concLabel = getConcentrationLabel(row.concentration);

          return (
            `ITEM ${idx + 1}: ${prod.name} (${prod.house})\n` +
            `- Size: ${sizeOpt.size} (${sizeOpt.label}) x ${row.quantity} bottle(s)\n` +
            `- Formulation: ${concLabel}\n` +
            `- Price: ${formatRM(lineTotal)}`
          );
        })
        .join('\n\n');

    let sampleLine = '';
    if (orderData?.sampleSet?.enabled && orderData.sampleSet.perfumes.length === SAMPLE_SET_VIAL_COUNT) {
      const chosenNames = orderData.sampleSet.perfumes.map(p => p.name).join(', ');
      sampleLine = `DISCOVERY SET ADD-ON:\n` +
        `- Sample Set: ${chosenNames} (${SAMPLE_SET_VIAL_COUNT} x ${orderData.sampleSet.vialSizeMl} ml)\n` +
        `- Formulation: ${getConcentrationLabel(orderData.sampleSet.concentration)}\n` +
        `- Price: ${formatRM(orderData.sampleSet.price)}`;
    } else if (!orderData && sampleSetEnabled && selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT) {
      const chosenNames = selectedSampleIds
        .map(id => getProductById(id)?.name || id)
        .join(', ');
      sampleLine = `DISCOVERY SET ADD-ON:\n` +
        `- Sample Set: ${chosenNames} (${SAMPLE_SET_VIAL_COUNT} x ${SAMPLE_SET_VIAL_SIZE_ML} ml)\n` +
        `- Formulation: ${getConcentrationLabel(SAMPLE_SET_OIL_CONCENTRATION)}\n` +
        `- Price: ${formatRM(SAMPLE_SET_PRICE)}`;
    }

    const orderBody = [itemLines, sampleLine].filter(Boolean).join('\n\n');
    const noteLine = useNotes ? `\nSpecial Request: ${useNotes}` : '';

    const priceBreakdown = useDiscountCode
      ? `Original Price: ${formatRM(useSubtotal)}\n` +
      `VIP Voucher Code: ${useDiscountCode} (${useDiscountPercent}% Survey Discount Applied: -${formatRM(useDiscountAmount)})\n` +
      `*Final Total: ${formatRM(useFinalTotal)}* (Cash on Delivery / DuitNow QR)`
      : `*Total: ${formatRM(useFinalTotal)}* (Cash on Delivery / DuitNow QR)`;

    return (
      `${greeting}\n` +
      `I would like to place an order for ${DROP_CONFIG.dropNumber}:\n\n` +
      (orderData?.id ? `Order Reference: ${orderData.id}\n` : '') +
      `Contact: ${usePhone}\n` +
      `College/Location: ${useCollege}\n\n` +
      `${orderBody}\n\n` +
      `${priceBreakdown}\n` +
      `Preferred Pickup: ${currentStation.name} (${currentStation.detail.replace('•', '-')})` +
      `${noteLine}\n\n` +
      `*I confirm that I will pick up and complete payment at the station.* Please assign my numbered bottle serial stamp. Thank you!`
    );
  };

  // ----- Submit -----
  const handleSendOrder = () => {
    if (cartRows.length === 0 && !sampleSetEnabled) {
      setFormError('Please select at least one fragrance or sample set to pre-order.');
      return;
    }

    if (sampleSetEnabled && selectedSampleIds.length < SAMPLE_SET_VIAL_COUNT) {
      setFormError(`Please select all ${SAMPLE_SET_VIAL_COUNT} different fragrances for your Discovery Sample Set (currently ${selectedSampleIds.length} of ${SAMPLE_SET_VIAL_COUNT} selected).`);
      return;
    }

    if (!studentName.trim()) {
      setFormError('Please enter your full name or nickname so we can register your bottle.');
      return;
    }
    if (!studentPhone.trim()) {
      setFormError('Please enter your WhatsApp phone number so we can coordinate your pickup.');
      return;
    }

    setFormError('');

    const items: OrderItem[] = cartRows.map(row => {
      const prod = getProductById(row.fragranceId)!;
      const basePrice = getProductPrice(prod, row.size);
      return {
        fragranceId: row.fragranceId,
        fragranceName: prod.name,
        fullName: prod.name,
        brand: prod.house,
        size: row.size,
        concentration: clampConcentration(row.concentration),
        price: getProductPriceWithConcentration(basePrice, row.size, row.concentration),
        quantity: row.quantity,
      };
    });

    let sampleSetData: StoredSampleSet | undefined;
    if (sampleSetEnabled && selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT) {
      sampleSetData = {
        enabled: true,
        perfumes: selectedSampleIds.map(id => {
          const prod = getProductById(id)!;
          return {
            id,
            name: prod.name,
            brand: prod.house
          };
        }),
        price: SAMPLE_SET_PRICE,
        concentration: SAMPLE_SET_OIL_CONCENTRATION,
        vialSizeMl: SAMPLE_SET_VIAL_SIZE_ML,
      };
    }

    const saved = saveMultiItemOrder({
      studentName: studentName.trim(),
      studentPhone: studentPhone.trim(),
      collegeHostel,
      items,
      sampleSet: sampleSetData,
      originalPrice: subtotal,
      discountCode: appliedPromo?.code,
      discountAmount: discountAmount,
      totalPrice: finalTotal,
      pickupStation: currentStation.name,
      notes: notes.trim(),
    });

    if (appliedPromo) {
      markCodeAsUsed(appliedPromo.code, saved.id);
    }

    setSubmittedOrder(saved);

    confetti({
      particleCount: 90,
      spread: 70,
      origin: { y: 0.6 },
      colors: ['#D4AF37', '#F6E3B4', '#851628'],
    });

    const encodedText = encodeURIComponent(generateWhatsAppMessage(saved));
    window.open(`https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodedText}`, '_blank', 'noopener,noreferrer');

    // Clear active order cart & sample selection so next open starts fresh
    setCart({});
    setSampleSetEnabled(false);
    setSelectedSampleIds([]);
    setPickingSlotIndex(null);
    setAppliedPromo(null);
    setPromoInput('');
    setPromoSuccess('');
    setNotes('');
  };

  const handleReopenWhatsApp = () => {
    if (!submittedOrder) return;
    const encodedText = encodeURIComponent(generateWhatsAppMessage(submittedOrder));
    window.open(`https://wa.me/${WHATSAPP_ORDER_PHONE}?text=${encodedText}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) {
          setPickingSlotIndex(null);
          onClose();
        }
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070103]/85 backdrop-blur-md" />
        <Dialog.Content
          onEscapeKeyDown={(e) => {
            if (pickingSlotIndex !== null) {
              e.preventDefault();
              setPickingSlotIndex(null);
            }
          }}
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 glass-modal rounded-3xl border border-[#D4AF37]/35 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none"
        >

          {/* Modal Header */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2a070f] via-[#1a040a] to-[#2a070f] border-b border-[#D4AF37]/25 flex items-center justify-between gap-3 flex-shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4] shrink-0">
                <Sparkles className="w-4 h-4" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <Dialog.Title className="font-cinzel text-lg sm:text-xl font-bold text-white leading-none">
                  {submittedOrder ? 'Reservation Registered' : 'Build Your Order'}
                </Dialog.Title>
                <Dialog.Description className="text-[11px] text-[#C5B3A3] mt-1 lining-nums">
                  {submittedOrder
                    ? 'Official Founder Batch Record Generated'
                    : `${DROP_CONFIG.dropNumber} · ${OIL_CONCENTRATION_LABEL}`}
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close order modal"
                className="w-11 h-11 rounded-full bg-[#1e050b] border border-[#D4AF37]/35 hover:border-[#D4AF37]/70 text-[#B8A79A] hover:text-white flex items-center justify-center transition-all cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {/* Modal Body */}
          <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-left flex-1">

            {clampedNotice && (
              <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-200">
                <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" aria-hidden="true" />
                <div>
                  <strong className="block font-semibold">Catalog Standard Updated:</strong>
                  <span>{clampedNotice}</span>
                </div>
              </div>
            )}

            {submittedOrder ? (
              /* ── SUCCESS CONFIRMATION SCREEN ── */
              <div className="space-y-6 text-center py-2">
                <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400/50 flex items-center justify-center text-emerald-400 mx-auto">
                  <CheckCircle className="w-8 h-8" aria-hidden="true" />
                </div>

                <div>
                  <span className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37] font-bold block mb-1">
                    Batch 01 Order Locked
                  </span>
                  <h3 className="font-cinzel text-2xl font-bold text-white">
                    Thank you, {submittedOrder.studentName}!
                  </h3>
                  <p className="text-xs text-[#C5B3A3] mt-2 max-w-md mx-auto">
                    Your bottle is reserved in our laboratory compounding register.
                  </p>
                </div>

                {/* Order Reference Card */}
                <div className="bg-[#120306] border border-[#D4AF37]/40 rounded-2xl p-5 text-left max-w-md mx-auto space-y-3">
                  <div className="flex justify-between items-center pb-3 border-b border-[#D4AF37]/25">
                    <span className="text-xs text-[#B8A79A]">Order Reference</span>
                    <span className="font-mono text-sm font-bold text-[#F6E3B4] lining-nums">{submittedOrder.id}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#B8A79A]">Student Phone</span>
                    <span className="text-white lining-nums">{submittedOrder.studentPhone}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#B8A79A]">College</span>
                    <span className="text-white">{submittedOrder.collegeHostel}</span>
                  </div>
                  <div className="flex justify-between items-center text-xs">
                    <span className="text-[#B8A79A]">Pickup Station</span>
                    <span className="text-white font-medium">{submittedOrder.pickupStation}</span>
                  </div>

                  {/* Items Breakdown */}
                  <div className="pt-2 border-t border-[#D4AF37]/25 space-y-2">
                    {submittedOrder.items.length > 0 && (
                      <>
                        <span className="text-[10px] text-[#D4AF37] uppercase font-bold tracking-wider block">
                          Bottles ({submittedOrder.totalBottles}):
                        </span>
                        {submittedOrder.items.map((it, idx) => (
                          <div key={idx} className="flex justify-between text-xs text-[#E0D0C2]">
                            <div>
                              <span className="font-semibold text-white">{it.fullName}</span>
                              {!isCustomOrderItem(it) && (
                                <span className="text-[10px] text-[#B8A79A] ml-1.5 lining-nums">
                                  ({it.size} · {it.concentration}% Oil · x{it.quantity})
                                </span>
                              )}
                              {isCustomOrderItem(it) && (
                                <span className="text-[10px] text-[#B8A79A] ml-1.5 lining-nums">
                                  (x{it.quantity})
                                </span>
                              )}
                            </div>
                            <span className="text-[#F6E3B4] font-semibold lining-nums">
                              {formatRM(it.price * it.quantity)}
                            </span>
                          </div>
                        ))}
                      </>
                    )}

                    {submittedOrder.sampleSet && submittedOrder.sampleSet.enabled && (
                      <div className={`${submittedOrder.items.length > 0 ? 'pt-2 border-t border-[#D4AF37]/20' : ''} text-xs text-[#E0D0C2]`}>
                        <div className="flex justify-between">
                          <span className="font-semibold text-[#F6E3B4]">
                            Discovery Sample Set ({submittedOrder.sampleSet.perfumes.length} x {submittedOrder.sampleSet.vialSizeMl} ml)
                          </span>
                          <span className="text-[#F6E3B4] font-semibold lining-nums">
                            {formatRM(submittedOrder.sampleSet.price)}
                          </span>
                        </div>
                        <div className="text-[11px] text-[#C5B3A3] mt-1 pl-2 border-l border-[#D4AF37]/30">
                          {submittedOrder.sampleSet.perfumes.map(p => p.name).join(', ')}
                          <span className="text-[10px] text-[#B8A79A] block">
                            {getConcentrationLabel(submittedOrder.sampleSet.concentration)}
                          </span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Total */}
                  <div className="pt-3 border-t border-[#D4AF37]/30 flex justify-between items-baseline">
                    <span className="text-xs font-bold text-white uppercase tracking-wider">Total Due</span>
                    <span className="font-cinzel text-xl font-bold text-[#F6E3B4] lining-nums">
                      {formatRM(submittedOrder.totalPrice)}
                    </span>
                  </div>
                </div>

                {/* Action Buttons */}
                <div className="space-y-2 max-w-md mx-auto">
                  <button
                    type="button"
                    onClick={handleReopenWhatsApp}
                    className="w-full min-h-[44px] py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <WhatsAppIcon className="w-4 h-4" />
                    <span>Reopen WhatsApp Chat</span>
                  </button>
                  <Dialog.Close asChild>
                    <button
                      type="button"
                      className="w-full min-h-[44px] py-2.5 px-4 rounded-xl text-xs font-semibold text-[#C5B3A3] hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                    >
                      Done &amp; Return to Store
                    </button>
                  </Dialog.Close>
                </div>
              </div>
            ) : (
              /* ── INTERACTIVE ORDER BUILDER ── */
              <>
                {/* ── STEP 1: Choose Scents (all 11 from products.json) ── */}
                <div>
                  <div className="flex items-center justify-between gap-2 mb-2.5 flex-wrap">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#F6E3B4]">
                      1. Select Fragrances ({cartCount} Bottle{cartCount === 1 ? '' : 's'} in Order)
                    </span>
                    <div className="flex items-center gap-3">
                      {(cartRows.length > 0 || sampleSetEnabled) && (
                        <button
                          type="button"
                          onClick={handleClearDraftSelections}
                          className="min-h-[44px] px-2.5 inline-flex items-center text-[11px] text-rose-300 hover:text-rose-200 underline cursor-pointer"
                        >
                          Clear order
                        </button>
                      )}
                      <span className="text-[11px] text-[#D4AF37] font-semibold">Tap to add/remove</span>
                    </div>
                  </div>

                  {preselectedSize && (
                    <div className="mb-3 px-3 py-2 rounded-xl bg-[#240810] border border-[#D4AF37]/35 text-[11px] text-[#F6E3B4] flex items-center justify-between gap-2 lining-nums">
                      <span>
                        Selected tier: <strong>{preferredSize} (From {formatRM(getMinPriceForSize(preferredSize))})</strong> — tap any scent below to add it at {preferredSize}.
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                    {PRODUCTS.map(p => {
                      const selected = isInCart(p.id);
                      const totalForScent = countForFragrance(p.id);
                      const unitPriceForPreferred = getProductPrice(p, preferredSize);

                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => toggleFragrance(p.id)}
                          className={`min-h-[76px] p-3 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${selected
                            ? 'bg-[#2a070f] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/15 scale-[1.02]'
                            : 'bg-[#18040a] border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                            }`}
                        >
                          {selected && (
                            <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#D4AF37] text-[#140306] flex items-center justify-center">
                              <Check className="w-3 h-3 stroke-[3]" aria-hidden="true" />
                            </div>
                          )}
                          <div>
                            <span className="text-[10px] text-[#B8A79A] block uppercase tracking-wider truncate">
                              {p.family}
                            </span>
                            <strong className="text-xs font-bold text-white block mt-0.5 line-clamp-1">
                              {p.name}
                            </strong>
                          </div>
                          <span className="text-[10px] text-[#D4AF37] mt-2 block font-medium lining-nums">
                            {selected
                              ? `${totalForScent} in order`
                              : `+ ${preferredSize} · ${formatRM(unitPriceForPreferred)}`}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* ── Selected Bottles Configuration ── */}
                {cartRows.length > 0 && (
                  <div>
                    <span className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                      Customize Size &amp; Quantity
                    </span>

                    <div className="space-y-3">
                      {cartRows.map(row => {
                        const prod = getProductById(row.fragranceId)!;
                        const sizeMl = parseInt(row.size, 10);
                        const rowConc = row.concentration || OIL_CONCENTRATION;
                        const oilMl = ((sizeMl * rowConc) / 100).toFixed(1);
                        const alcoholMl = ((sizeMl * (100 - rowConc)) / 100).toFixed(1);
                        const surcharge50 = EXTRA_50_OIL_SURCHARGE[row.size];

                        return (
                          <div
                            key={row.key}
                            className="bg-[#18040a] border border-[#D4AF37]/35 rounded-2xl p-4 space-y-3"
                          >
                            {/* Item Header */}
                            <div className="flex items-center justify-between gap-2 flex-wrap">
                              <div>
                                <strong className="text-white text-sm font-cinzel block">
                                  {prod.name}
                                </strong>
                                <span className="text-[11px] text-[#B8A79A] block">
                                  {prod.house} · {prod.family}
                                </span>
                              </div>
                              <div className="flex items-center gap-1">
                                <button
                                  type="button"
                                  onClick={() => removeCartRow(row.key)}
                                  className="min-h-[44px] px-2.5 inline-flex items-center text-xs text-rose-300 hover:text-rose-200 transition-colors cursor-pointer"
                                >
                                  Remove
                                </button>
                              </div>
                            </div>

                            {/* 2 Size Selector (30ml & 50ml computed directly from product prices) */}
                            <div>
                              <span className="text-[11px] text-[#B8A79A] block mb-1.5 font-medium">Bottle Size</span>
                              <div className="grid grid-cols-2 gap-2">
                                {SIZE_OPTIONS.map(opt => {
                                  const isSelected = row.size === opt.size;
                                  const unitPrice = getProductPriceWithConcentration(
                                    getProductPrice(prod, opt.size),
                                    opt.size,
                                    rowConc
                                  );
                                  return (
                                    <button
                                      key={opt.size}
                                      type="button"
                                      onClick={() => updateSize(row.key, opt.size)}
                                      className={`min-h-[48px] py-2.5 px-3 rounded-xl text-center border text-xs font-bold transition-all cursor-pointer ${isSelected
                                        ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/20'
                                        : 'bg-[#120306] text-[#C9B7A7] border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                                        }`}
                                    >
                                      <div className="lining-nums">{opt.size} ({opt.label})</div>
                                      <div className="text-[11px] font-bold opacity-90 lining-nums mt-0.5">
                                        {formatRM(unitPrice)}
                                      </div>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Oil Concentration Selector (30% Standard vs 50% Extrait +RM 15 / +RM 20) */}
                            <div>
                              <span className="text-[11px] text-[#B8A79A] block mb-1.5 font-medium">Oil Concentration</span>
                              <div className="grid grid-cols-2 gap-2">
                                {OIL_CONCENTRATION_OPTIONS.map(conc => {
                                  const isSelected = rowConc === conc;
                                  return (
                                    <button
                                      key={conc}
                                      type="button"
                                      aria-pressed={isSelected}
                                      onClick={() => updateConcentration(row.key, conc)}
                                      className={`min-h-[44px] py-2 px-3 rounded-xl text-center border text-xs font-bold transition-all cursor-pointer lining-nums ${isSelected
                                        ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/20'
                                        : 'bg-[#120306] text-[#C9B7A7] border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                                        }`}
                                    >
                                      {conc === OIL_CONCENTRATION_HIGH
                                        ? `${conc}% Oil (+${formatRM(surcharge50)})`
                                        : `${conc}% Oil`}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>

                            {/* Live Volumetric Concentration Readout */}
                            <div className="p-2.5 rounded-xl bg-[#120306] border border-[#D4AF37]/20 flex items-center justify-between text-[11px]">
                              <span className="font-semibold text-[#D4AF37] flex items-center gap-1.5">
                                <FlaskConical className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                                <span className="lining-nums">{rowConc}% Oil Concentration</span>
                              </span>
                              <span className="text-[#F6E3B4] font-medium text-[10px] lining-nums">
                                {oilMl}ml Oil + {alcoholMl}ml Alcohol
                              </span>
                            </div>

                            {/* Quantity stepper */}
                            <div className="flex items-center justify-between pt-1">
                              <span className="text-[11px] text-[#B8A79A]">Number of Bottles</span>
                              <div className="flex items-center gap-2">
                                <button
                                  type="button"
                                  aria-label={`Decrease quantity for ${prod.name} ${row.size}`}
                                  onClick={() => updateQty(row.key, -1)}
                                  className="w-11 h-11 rounded-xl bg-[#27060f] border border-[#D4AF37]/35 text-white font-bold flex items-center justify-center hover:bg-[#3d0b17] cursor-pointer"
                                >
                                  <Minus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                                <span className="font-cinzel text-sm font-bold text-white w-6 text-center lining-nums">
                                  {row.quantity}
                                </span>
                                <button
                                  type="button"
                                  aria-label={`Increase quantity for ${prod.name} ${row.size}`}
                                  onClick={() => updateQty(row.key, 1)}
                                  className="w-11 h-11 rounded-xl bg-[#27060f] border border-[#D4AF37]/35 text-white font-bold flex items-center justify-center hover:bg-[#3d0b17] cursor-pointer"
                                >
                                  <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                                </button>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Empty state nudge */}
                {cartRows.length === 0 && !sampleSetEnabled && (
                  <div className="bg-[#1b050b] border border-dashed border-[#D4AF37]/30 rounded-2xl p-6 text-center">
                    <ShoppingCart className="w-8 h-8 text-[#D4AF37]/40 mx-auto mb-2" aria-hidden="true" />
                    <p className="text-xs text-[#C5B3A3]">Select at least one fragrance above or add a Discovery Sample Set</p>
                  </div>
                )}

                {/* ── DISCOVERY SAMPLE SET ADD-ON (3 x 2 ml) ── */}
                <div className="border border-[#D4AF37]/35 rounded-2xl p-4 bg-gradient-to-b from-[#240810] to-[#150409]">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <label
                        htmlFor="sampleSetToggle"
                        className="min-w-[44px] min-h-[44px] -m-2 p-2 flex items-start justify-center cursor-pointer shrink-0"
                      >
                        <input
                          type="checkbox"
                          id="sampleSetToggle"
                          checked={sampleSetEnabled}
                          onChange={handleToggleSampleSet}
                          className="mt-0.5 w-5 h-5 rounded border-[#D4AF37]/40 text-[#D4AF37] focus:ring-[#D4AF37] cursor-pointer"
                        />
                      </label>
                      <div>
                        <label htmlFor="sampleSetToggle" className="text-xs font-bold text-white uppercase tracking-wider cursor-pointer block">
                          Add {SAMPLE_SET_VIAL_COUNT}-Scent Discovery Sample Set ({SAMPLE_SET_VIAL_COUNT} × {SAMPLE_SET_VIAL_SIZE_ML} ml)
                        </label>
                        <p className="text-[11px] text-[#C5B3A3] mt-0.5">
                          Opt-in add-on: Pick {SAMPLE_SET_VIAL_COUNT} different perfumes in portable spray atomizers ({SAMPLE_SET_OIL_CONCENTRATION}% Oil Concentration).
                        </p>
                      </div>
                    </div>
                    <span className="font-cinzel text-sm font-bold text-[#F6E3B4] flex-shrink-0 lining-nums">
                      +{formatRM(SAMPLE_SET_PRICE)}
                    </span>
                  </div>

                  {sampleSetEnabled && (
                    <div className="mt-4 pt-3 border-t border-[#D4AF37]/25 space-y-3">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold text-[#F6E3B4] flex items-center gap-1.5">
                          <Package className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                          <span>Sample Selection Status:</span>
                        </span>
                        <span className={`text-[11px] font-bold px-2.5 py-0.5 rounded-full lining-nums ${selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT
                          ? 'bg-emerald-950/80 text-emerald-300 border border-emerald-500/40'
                          : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                          }`}>
                          {selectedSampleIds.length} of {SAMPLE_SET_VIAL_COUNT} selected
                          {selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT ? ' (Complete)' : ''}
                        </span>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                        {[0, 1, 2].map(slotIndex => {
                          const fragId = selectedSampleIds[slotIndex];
                          const prod = fragId ? getProductById(fragId) : null;

                          return (
                            <div
                              key={slotIndex}
                              className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${prod
                                ? 'bg-[#1e050c] border-[#D4AF37]/50 shadow-md'
                                : 'bg-[#120306] border-dashed border-[#D4AF37]/30'
                                }`}
                            >
                              <div className="flex justify-between items-center mb-2">
                                <span className="text-[10px] font-bold uppercase tracking-wider text-[#B8A79A] lining-nums">
                                  Vial #{slotIndex + 1} ({SAMPLE_SET_VIAL_SIZE_ML} ml)
                                </span>
                                {prod && (
                                  <button
                                    type="button"
                                    onClick={() => handleRemoveSampleSlot(slotIndex)}
                                    className="min-h-[44px] px-2 -my-2 inline-flex items-center text-[11px] text-rose-300 hover:text-rose-200 cursor-pointer"
                                  >
                                    Remove
                                  </button>
                                )}
                              </div>

                              {prod ? (
                                <div>
                                  <strong className="text-xs font-bold text-white block line-clamp-1 font-cinzel">
                                    {prod.name}
                                  </strong>
                                  <span className="text-[10px] text-[#B8A79A] block truncate">
                                    {prod.family}
                                  </span>
                                  <button
                                    type="button"
                                    onClick={() => setPickingSlotIndex(slotIndex)}
                                    className="min-h-[44px] px-2 -mx-2 mt-1 inline-flex items-center gap-1.5 text-[11px] text-[#D4AF37] hover:underline cursor-pointer"
                                  >
                                    <RotateCcw className="w-3 h-3" aria-hidden="true" />
                                    <span>Swap Scent</span>
                                  </button>
                                </div>
                              ) : (
                                <button
                                  type="button"
                                  onClick={() => setPickingSlotIndex(slotIndex)}
                                  className="w-full min-h-[44px] py-2.5 rounded-lg border border-[#D4AF37]/35 hover:border-[#D4AF37] text-xs font-semibold text-[#F6E3B4] bg-[#22070e] hover:bg-[#340b15] transition-all cursor-pointer flex items-center justify-center gap-1"
                                >
                                  <Plus className="w-3.5 h-3.5 text-[#D4AF37]" aria-hidden="true" />
                                  <span>Choose Scent</span>
                                </button>
                              )}
                            </div>
                          );
                        })}
                      </div>

                      {pickingSlotIndex !== null && (
                        <div className="bg-[#120306] border border-[#D4AF37] rounded-xl p-3 shadow-xl space-y-2 mt-2">
                          <div className="flex justify-between items-center pb-2 border-b border-[#D4AF37]/25">
                            <span className="text-xs font-bold text-[#F6E3B4]">
                              Select Scent for Vial #{pickingSlotIndex + 1} (No Duplicates)
                            </span>
                            <button
                              type="button"
                              onClick={() => setPickingSlotIndex(null)}
                              className="min-h-[44px] px-3 inline-flex items-center text-xs text-[#B8A79A] hover:text-white cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                          <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                            {inStockFragrances.map(p => {
                              const isAlreadyChosen = selectedSampleIds.includes(p.id) && selectedSampleIds[pickingSlotIndex] !== p.id;

                              return (
                                <button
                                  key={p.id}
                                  type="button"
                                  disabled={isAlreadyChosen}
                                  onClick={() => handleSelectSample(p.id)}
                                  className={`min-h-[44px] p-2.5 rounded-lg text-left border text-xs transition-all ${isAlreadyChosen
                                    ? 'bg-[#150408]/50 border-[#D4AF37]/15 text-[#B8A79A] cursor-not-allowed opacity-50'
                                    : 'bg-[#1e050c] border-[#D4AF37]/35 hover:border-[#D4AF37] text-white cursor-pointer hover:bg-[#2c0812]'
                                    }`}
                                >
                                  <strong className="block text-xs truncate">{p.name}</strong>
                                  <span className="text-[10px] text-[#B8A79A] block truncate">{p.family}</span>
                                  {isAlreadyChosen && (
                                    <span className="text-[10px] text-amber-400 mt-0.5 block">Already in set</span>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </div>

                {/* ── STEP 2: VIP Discount Voucher ── */}
                <div>
                  <label
                    htmlFor="promo-code-input"
                    className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2"
                  >
                    2. Campus Survey VIP Code ({SURVEY_DISCOUNT_PERCENT}% Off)
                  </label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Tag className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <input
                        id="promo-code-input"
                        type="text"
                        value={promoInput}
                        onChange={e => setPromoInput(e.target.value.toUpperCase())}
                        placeholder={`e.g. VIP${SURVEY_DISCOUNT_PERCENT}-XXXX`}
                        disabled={!!appliedPromo}
                        className="w-full min-h-[44px] pl-10 pr-3 py-2.5 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-xs text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:border-[#D4AF37] focus:outline-none uppercase font-mono tracking-wider disabled:opacity-50"
                      />
                    </div>
                    {appliedPromo ? (
                      <button
                        type="button"
                        onClick={() => {
                          setAppliedPromo(null);
                          setPromoInput('');
                          setPromoSuccess('');
                        }}
                        className="min-h-[44px] px-4 py-2.5 rounded-xl border border-rose-500/40 text-rose-300 text-xs hover:bg-rose-950/30 transition-all cursor-pointer shrink-0"
                      >
                        Remove
                      </button>
                    ) : (
                      <button
                        type="button"
                        onClick={handleApplyPromo}
                        className="min-h-[44px] px-5 py-2.5 rounded-xl bg-[#2a070f] border border-[#D4AF37]/50 text-[#F6E3B4] hover:bg-[#3d0b17] text-xs font-bold transition-all cursor-pointer shrink-0"
                      >
                        Apply
                      </button>
                    )}
                  </div>

                  {promoError && (
                    <p role="alert" className="text-[11px] text-rose-300 mt-1.5 flex items-center gap-1">
                      <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{promoError}</span>
                    </p>
                  )}
                  {promoSuccess && (
                    <p className="text-[11px] text-emerald-400 mt-1.5 flex items-center gap-1">
                      <CheckCircle className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{promoSuccess}</span>
                    </p>
                  )}
                </div>

                {/* ── STEP 3: Campus Pickup Station ── */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                    3. Campus Pickup Hub
                    <span className="ml-2 text-emerald-400 normal-case font-normal lining-nums">
                      {formatRM(0)} fee • Inspect before pay
                    </span>
                  </span>
                  <div className="space-y-2" role="radiogroup" aria-label="Campus Pickup Hub">
                    {PICKUP_STATIONS.map(st => (
                      <label
                        key={st.id}
                        className={`min-h-[44px] flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${pickupStationId === st.id
                          ? 'bg-[#2a070f] border-[#D4AF37] shadow-md'
                          : 'bg-[#18040a] border-[#D4AF37]/30 hover:border-[#D4AF37]/60'
                          }`}
                      >
                        <input
                          type="radio"
                          name="pickupStation"
                          value={st.id}
                          checked={pickupStationId === st.id}
                          onChange={() => setPickupStationId(st.id)}
                          className="mt-1 w-4 h-4 accent-[#D4AF37] cursor-pointer shrink-0"
                        />
                        <div className="flex-1 text-xs">
                          <strong className="text-white block font-medium">{st.name}</strong>
                          <span className="text-[#C5B3A3] text-[11px] block">{st.desc}</span>
                          <span className="text-[10px] text-[#B8A79A] block mt-0.5">{st.detail}</span>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>

                {/* ── STEP 4: Student Details ── */}
                <div>
                  <span className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                    4. Registered Contact Information
                  </span>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label htmlFor="student-name-input" className="text-[11px] text-[#B8A79A] block mb-1">
                        Your Full Name / Nickname
                      </label>
                      <div className="relative">
                        <User className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                        <input
                          id="student-name-input"
                          type="text"
                          value={studentName}
                          onChange={e => setStudentName(e.target.value)}
                          placeholder="e.g. Adam Haris"
                          className="w-full min-h-[44px] pl-10 pr-3 py-2 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-xs text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:border-[#D4AF37] focus:outline-none"
                        />
                      </div>
                    </div>

                    <div>
                      <label htmlFor="student-phone-input" className="text-[11px] text-[#B8A79A] block mb-1">
                        WhatsApp Phone Number
                      </label>
                      <div className="relative">
                        <Phone className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                        <input
                          id="student-phone-input"
                          type="tel"
                          value={studentPhone}
                          onChange={e => setStudentPhone(e.target.value)}
                          placeholder="e.g. 011-12345678"
                          className="w-full min-h-[44px] pl-10 pr-3 py-2 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-xs text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:border-[#D4AF37] focus:outline-none lining-nums"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label htmlFor="college-select" className="text-[11px] text-[#B8A79A] block mb-1">
                      Campus / Off-Campus Residence
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                      <select
                        id="college-select"
                        value={collegeHostel}
                        onChange={e => setCollegeHostel(e.target.value)}
                        className="w-full min-h-[44px] pl-10 pr-8 py-2 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-xs text-white focus:border-[#D4AF37] focus:outline-none cursor-pointer"
                      >
                        {UTM_COLLEGES.map(col => (
                          <option key={col} value={col} className="bg-[#18040a] text-white">
                            {col}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  <div className="mt-3">
                    <label htmlFor="order-notes-input" className="text-[11px] text-[#B8A79A] block mb-1">
                      Special Compounding Notes (Optional)
                    </label>
                    <textarea
                      id="order-notes-input"
                      value={notes}
                      onChange={e => setNotes(e.target.value)}
                      placeholder="e.g. Extra atomizer cap, preferred pickup timing..."
                      rows={2}
                      className="w-full min-h-[72px] p-3 bg-[#18040a] border border-[#D4AF37]/35 rounded-xl text-xs text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:border-[#D4AF37] focus:outline-none"
                    />
                  </div>
                </div>

                {formError && (
                  <div role="alert" className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                    <AlertTriangle className="w-4 h-4 flex-shrink-0" aria-hidden="true" />
                    <span>{formError}</span>
                  </div>
                )}
              </>
            )}

          </div>

          {/* Modal Footer */}
          {!submittedOrder && (
            <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2a070f] via-[#1a040a] to-[#2a070f] border-t border-[#D4AF37]/25 flex-shrink-0">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
                    Order Summary ({cartCount} Bottle{cartCount === 1 ? '' : 's'}
                    {sampleSetEnabled ? ' + 1 Sample Set' : ''})
                  </span>
                  <div className="flex items-baseline gap-2">
                    <span className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums">
                      {formatRM(finalTotal)}
                    </span>
                    {appliedPromo && (
                      <span className="text-xs text-[#B8A79A] line-through lining-nums">
                        {formatRM(subtotal)}
                      </span>
                    )}
                    <span className="text-[10px] text-emerald-400">Pay on Pickup</span>
                  </div>
                </div>

                <div className="text-right text-[11px] text-[#B8A79A]">
                  <div>Pickup: <span className="text-white">{currentStation.name}</span></div>
                  <div className="text-emerald-400 font-medium lining-nums">{formatRM(0)} Pickup Fee</div>
                </div>
              </div>

              <button
                type="button"
                onClick={handleSendOrder}
                disabled={cartRows.length === 0 && !sampleSetEnabled}
                className="w-full min-h-[48px] py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>
                  {sampleSetEnabled && selectedSampleIds.length < SAMPLE_SET_VIAL_COUNT
                    ? `Select ${SAMPLE_SET_VIAL_COUNT - selectedSampleIds.length} More Sample(s) to Continue`
                    : 'Submit Order to WhatsApp'}
                </span>
              </button>
            </div>
          )}

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
