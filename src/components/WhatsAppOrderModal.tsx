import React, { useState, useEffect, useRef } from 'react';
import {
  X,
  Sparkles,
  MessageCircle,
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
import { FRAGRANCES, SIZE_OPTIONS, PICKUP_STATIONS } from '../data/fragrances';
import { saveMultiItemOrder, type OrderItem, type OrderRecord, type StoredSampleSet } from '../utils/orderTracker';
import { validatePromoCode, markCodeAsUsed, type DiscountCode } from '../data/discountCodes';
import {
  MIN_OIL,
  clampConcentration,
  type ValidConcentration,
  CONCENTRATION_TIERS,
  getConcentrationLabel,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_OIL_CONCENTRATION,
  SAMPLE_SET_VIAL_SIZE_ML,
  SAMPLE_SET_VIAL_COUNT,
  formatRM
} from '../config/fragranceConfig';
import confetti from 'canvas-confetti';

interface WhatsAppOrderModalProps {
  isOpen: boolean;
  onClose: () => void;
  preselectedFragranceId?: string;
}

// A cart row: one fragrance + size + custom concentration (20 | 25 | 30) + quantity
interface CartRow {
  fragranceId: string;
  size: '30ml' | '50ml' | '100ml';
  concentration: ValidConcentration;
  quantity: number;
}

// Return price for a size
function priceFor(size: '30ml' | '50ml' | '100ml'): number {
  const opt = SIZE_OPTIONS.find(s => s.size === size);
  return opt ? opt.price : 65;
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
}) => {
  const FOUNDER_WHATSAPP = '601140097486';
  const modalContentRef = useRef<HTMLDivElement>(null);

  // ----- Cart state -----
  const [cart, setCart] = useState<Record<string, CartRow>>({});
  const [clampedNotice, setClampedNotice] = useState<string>('');

  // ----- Change 1: Discovery Sample Set state -----
  const [sampleSetEnabled, setSampleSetEnabled] = useState<boolean>(false);
  const [selectedSampleIds, setSelectedSampleIds] = useState<string[]>([]);
  const [pickingSlotIndex, setPickingSlotIndex] = useState<number | null>(null);

  // ----- Customer Form state -----
  const [studentName, setStudentName] = useState<string>('');
  const [studentPhone, setStudentPhone] = useState<string>('');
  const [collegeHostel, setCollegeHostel] = useState<string>(UTM_COLLEGES[0]);
  const [pickupStationId, setPickupStationId] = useState<string>(PICKUP_STATIONS[0].id);
  const [notes, setNotes] = useState<string>('');
  const [formError, setFormError] = useState<string>('');

  // ----- Promo Code state -----
  const [promoInput, setPromoInput] = useState<string>('');
  const [appliedPromo, setAppliedPromo] = useState<DiscountCode | null>(null);
  const [promoError, setPromoError] = useState<string>('');
  const [promoSuccess, setPromoSuccess] = useState<string>('');

  // Post-submit confirmation screen
  const [submittedOrder, setSubmittedOrder] = useState<OrderRecord | null>(null);

  // ----- Animation state -----
  const [rendered, setRendered] = useState(false);
  const [animateIn, setAnimateIn] = useState(false);

  // Only in-stock fragrances for sample discovery set
  const inStockFragrances = FRAGRANCES.filter(f => f.inStock !== false);

  // Accessibility: Esc key closes modal & trap focus
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && isOpen) {
        if (pickingSlotIndex !== null) {
          setPickingSlotIndex(null);
        } else {
          onClose();
        }
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose, pickingSlotIndex]);

  // Pre-select fragrance if passed in from card button
  useEffect(() => {
    if (isOpen && preselectedFragranceId) {
      setCart(prev => {
        if (prev[preselectedFragranceId]) return prev;
        return {
          ...prev,
          [preselectedFragranceId]: {
            fragranceId: preselectedFragranceId,
            size: '50ml',
            concentration: 20,
            quantity: 1,
          },
        };
      });
    }
  }, [isOpen, preselectedFragranceId]);

  // Reset state when modal closes
  useEffect(() => {
    if (!isOpen) {
      setCart({});
      setSampleSetEnabled(false);
      setSelectedSampleIds([]);
      setPickingSlotIndex(null);
      setClampedNotice('');
      setStudentName('');
      setStudentPhone('');
      setCollegeHostel(UTM_COLLEGES[0]);
      setNotes('');
      setFormError('');
      setPromoInput('');
      setAppliedPromo(null);
      setPromoError('');
      setPromoSuccess('');
      setSubmittedOrder(null);
      setPickupStationId(PICKUP_STATIONS[0].id);
    }
  }, [isOpen]);

  // Spring-in animation
  useEffect(() => {
    if (isOpen) {
      setRendered(true);
      const timer = setTimeout(() => setAnimateIn(true), 20);
      return () => clearTimeout(timer);
    } else {
      setAnimateIn(false);
      const timer = setTimeout(() => setRendered(false), 250);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!rendered) return null;

  // ----- Cart helpers -----
  const isInCart = (fragranceId: string) => !!cart[fragranceId];

  const toggleFragrance = (fragranceId: string) => {
    setCart(prev => {
      if (prev[fragranceId]) {
        const next = { ...prev };
        delete next[fragranceId];
        return next;
      }
      return {
        ...prev,
        [fragranceId]: { fragranceId, size: '50ml', concentration: 20, quantity: 1 },
      };
    });
  };

  const updateSize = (fragranceId: string, size: '30ml' | '50ml' | '100ml') => {
    setCart(prev => ({
      ...prev,
      [fragranceId]: { ...prev[fragranceId], size },
    }));
  };

  // Change 2: Update concentration strictly within 20% to 30%
  const updateConcentration = (fragranceId: string, rawConc: number) => {
    const safeConc = clampConcentration(rawConc);
    if (rawConc < MIN_OIL) {
      setClampedNotice('Concentration was upgraded to our 20% Standard EDP benchmark for verified 6–8+ hrs campus longevity.');
    }
    setCart(prev => ({
      ...prev,
      [fragranceId]: { ...prev[fragranceId], concentration: safeConc },
    }));
  };

  const updateQty = (fragranceId: string, delta: number) => {
    setCart(prev => {
      const current = prev[fragranceId];
      const next = Math.max(1, current.quantity + delta);
      return { ...prev, [fragranceId]: { ...current, quantity: next } };
    });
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
      // Prevent duplicates in the 3 sample slots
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

  // ----- Computed totals -----
  const cartRows = Object.values(cart);
  const cartCount = cartRows.reduce((s, r) => s + r.quantity, 0);
  const bottleSubtotal = cartRows.reduce((s, r) => s + priceFor(r.size) * r.quantity, 0);
  
  // Sample set cost (only if enabled)
  const sampleSetCost = sampleSetEnabled ? SAMPLE_SET_PRICE : 0;
  
  const subtotal = bottleSubtotal + sampleSetCost;
  
  // 20% discount calculation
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
    setPromoSuccess(`VIP Voucher Valid! 20% Survey Discount Applied (-${formatRM(Math.round(subtotal * 0.2))})`);
  };

  // ----- WhatsApp message generator -----
  const generateWhatsAppMessage = (orderId?: string) => {
    const greeting = studentName.trim()
      ? `Hi UTM Fragrance House! My name is ${studentName.trim()}.`
      : `Hi UTM Fragrance House!`;

    const itemLines = cartRows
      .map((row, idx) => {
        const frag = FRAGRANCES.find(f => f.id === row.fragranceId)!;
        const sizeOpt = SIZE_OPTIONS.find(s => s.size === row.size)!;
        const lineTotal = sizeOpt.price * row.quantity;
        const conc = row.concentration || 20;
        const concLabel = getConcentrationLabel(conc);

        return (
          `ITEM ${idx + 1}: ${frag.fullName} (${frag.brand})\n` +
          `- Size: ${sizeOpt.size} (${sizeOpt.label}) x ${row.quantity} bottle(s)\n` +
          `- Formulation: ${concLabel} (Custom Compounded)\n` +
          `- Price: ${formatRM(lineTotal)}`
        );
      })
      .join('\n\n');

    let sampleLine = '';
    if (sampleSetEnabled && selectedSampleIds.length === 3) {
      const chosenNames = selectedSampleIds
        .map(id => FRAGRANCES.find(f => f.id === id)?.name || id)
        .join(', ');
      sampleLine = `\n\nDISCOVERY SET ADD-ON:\n` +
        `- Sample Set: ${chosenNames} (${SAMPLE_SET_VIAL_COUNT} x ${SAMPLE_SET_VIAL_SIZE_ML} ml)\n` +
        `- Formulation: ${SAMPLE_SET_OIL_CONCENTRATION}% Standard EDP\n` +
        `- Price: ${formatRM(SAMPLE_SET_PRICE)}`;
    }

    const noteLine = notes.trim() ? `\nSpecial Request: ${notes.trim()}` : '';

    const priceBreakdown = appliedPromo
      ? `Original Price: ${formatRM(subtotal)}\n` +
        `VIP Voucher Code: ${appliedPromo.code} (20% Survey Discount Applied: -${formatRM(discountAmount)})\n` +
        `*Final Total: ${formatRM(finalTotal)}* (Cash on Delivery / DuitNow QR)`
      : `*Total: ${formatRM(finalTotal)}* (Cash on Delivery / DuitNow QR)`;

    return (
      `${greeting}\n` +
      `I would like to place an order for Drop 01:\n\n` +
      (orderId ? `Order Reference: ${orderId}\n` : '') +
      `Contact: ${studentPhone.trim()}\n` +
      `College/Location: ${collegeHostel}\n\n` +
      `${itemLines}` +
      `${sampleLine}\n\n` +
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

    // Change 1 requirement: Block continuing until exactly 3 are chosen if opted-in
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

    // Build OrderItem[] for tracker with clamped concentration (20 | 25 | 30)
    const items: OrderItem[] = cartRows.map(row => {
      const frag = FRAGRANCES.find(f => f.id === row.fragranceId)!;
      return {
        fragranceId: row.fragranceId,
        fragranceName: frag.name,
        fullName: frag.fullName,
        brand: frag.brand,
        size: row.size,
        concentration: clampConcentration(row.concentration || 20),
        price: priceFor(row.size),
        quantity: row.quantity,
      };
    });

    // Build sample set data
    let sampleSetData: StoredSampleSet | undefined;
    if (sampleSetEnabled && selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT) {
      sampleSetData = {
        enabled: true,
        perfumes: selectedSampleIds.map(id => {
          const frag = FRAGRANCES.find(f => f.id === id)!;
          return {
            id,
            name: frag.name,
            brand: frag.brand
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

    // Mark code as used in localStorage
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

    const encodedText = encodeURIComponent(generateWhatsAppMessage(saved.id));
    window.open(`https://wa.me/${FOUNDER_WHATSAPP}?text=${encodedText}`, '_blank', 'noopener,noreferrer');
  };

  const handleReopenWhatsApp = () => {
    if (!submittedOrder) return;
    const encodedText = encodeURIComponent(generateWhatsAppMessage(submittedOrder.id));
    window.open(`https://wa.me/${FOUNDER_WHATSAPP}?text=${encodedText}`, '_blank', 'noopener,noreferrer');
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Order Modal"
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 transition-all duration-300 ease-out ${
        animateIn
          ? 'bg-black/85 backdrop-blur-md opacity-100'
          : 'bg-black/0 backdrop-blur-none opacity-0 pointer-events-none'
      }`}
    >
      <div
        ref={modalContentRef}
        className={`relative w-full max-w-2xl glass-modal rounded-3xl shadow-2xl overflow-hidden max-h-[92vh] flex flex-col transition-all duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] transform ${
          animateIn
            ? 'scale-100 translate-y-0 opacity-100'
            : 'scale-95 translate-y-6 opacity-0'
        }`}
      >

        {/* Modal Header */}
        <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2a070f] via-[#1a040a] to-[#2a070f] border-b border-[#D4AF37]/25 flex items-center justify-between flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4]">
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <h3 className="font-cinzel text-lg sm:text-xl font-bold text-white leading-none">
                {submittedOrder ? 'Reservation Registered' : 'Build Your Custom Order'}
              </h3>
              <p className="text-[11px] text-[#C5B3A3] mt-1">
                {submittedOrder
                  ? 'Official Founder Batch Record Generated'
                  : 'Drop 01 · 20%–30% Fine Oil Compounding'}
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            aria-label="Close modal"
            className="w-9 h-9 rounded-full bg-[#1e050b] border border-white/10 hover:border-[#D4AF37]/40 text-[#C9B7A7] hover:text-white flex items-center justify-center transition-all cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-5 sm:p-6 overflow-y-auto space-y-6 text-left flex-1">

          {/* Clamped Notification Banner (Change 2) */}
          {clampedNotice && (
            <div className="bg-amber-950/60 border border-amber-500/40 rounded-xl p-3 flex items-start gap-2.5 text-xs text-amber-200">
              <AlertTriangle className="w-4 h-4 text-amber-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="block font-semibold">Formula Standard Enforced:</strong>
                <span>{clampedNotice}</span>
              </div>
            </div>
          )}

          {submittedOrder ? (
            /* ── SUCCESS CONFIRMATION SCREEN ── */
            <div className="space-y-6 text-center py-2">
              <div className="w-16 h-16 rounded-full bg-emerald-500/20 border-2 border-emerald-400/50 flex items-center justify-center text-emerald-400 mx-auto">
                <CheckCircle className="w-8 h-8" />
              </div>

              <div>
                <span className="text-[11px] uppercase tracking-[0.25em] text-[#D4AF37] font-bold block mb-1">
                  Batch 01 Order Locked
                </span>
                <h4 className="font-cinzel text-2xl font-bold text-white">
                  Thank you, {submittedOrder.studentName}!
                </h4>
                <p className="text-xs text-[#C5B3A3] mt-2 max-w-md mx-auto">
                  Your bottle is reserved in our laboratory compounding register.
                </p>
              </div>

              {/* Order Reference Card */}
              <div className="bg-[#120306] border border-[#D4AF37]/40 rounded-2xl p-5 text-left max-w-md mx-auto space-y-3">
                <div className="flex justify-between items-center pb-3 border-b border-white/10">
                  <span className="text-xs text-[#A59283]">Order Reference</span>
                  <span className="font-mono text-sm font-bold text-[#F6E3B4] lining-nums">{submittedOrder.id}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#A59283]">Student Phone</span>
                  <span className="text-white lining-nums">{submittedOrder.studentPhone}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#A59283]">College</span>
                  <span className="text-white">{submittedOrder.collegeHostel}</span>
                </div>
                <div className="flex justify-between items-center text-xs">
                  <span className="text-[#A59283]">Pickup Station</span>
                  <span className="text-white font-medium">{submittedOrder.pickupStation}</span>
                </div>

                {/* Items Breakdown */}
                <div className="pt-2 border-t border-white/10 space-y-2">
                  <span className="text-[10px] text-[#D4AF37] uppercase font-bold tracking-wider block">
                    Bottles ({submittedOrder.totalBottles}):
                  </span>
                  {submittedOrder.items.map((it, idx) => (
                    <div key={idx} className="flex justify-between text-xs text-[#E0D0C2]">
                      <div>
                        <span className="font-semibold text-white">{it.fullName}</span>
                        <span className="text-[10px] text-[#A59283] ml-1.5 lining-nums">
                          ({it.size} · {it.concentration}% · x{it.quantity})
                        </span>
                      </div>
                      <span className="text-[#F6E3B4] font-semibold lining-nums">
                        {formatRM(it.price * it.quantity)}
                      </span>
                    </div>
                  ))}

                  {/* Sample Set Confirmation Line (Change 1) */}
                  {submittedOrder.sampleSet && submittedOrder.sampleSet.enabled && (
                    <div className="pt-2 border-t border-white/5 text-xs text-[#E0D0C2]">
                      <div className="flex justify-between">
                        <span className="font-semibold text-[#F6E3B4]">
                          Discovery Sample Set (3 x {submittedOrder.sampleSet.vialSizeMl} ml)
                        </span>
                        <span className="text-[#F6E3B4] font-semibold lining-nums">
                          {formatRM(submittedOrder.sampleSet.price)}
                        </span>
                      </div>
                      <div className="text-[11px] text-[#C5B3A3] mt-1 pl-2 border-l border-[#D4AF37]/30">
                        {submittedOrder.sampleSet.perfumes.map(p => p.name).join(', ')}
                        <span className="text-[10px] text-[#A59283] block">
                          {submittedOrder.sampleSet.concentration}% Standard EDP Formulation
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
                  className="w-full py-3.5 px-4 rounded-xl font-bold text-xs uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2 cursor-pointer"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Reopen WhatsApp Chat</span>
                </button>
                <button
                  type="button"
                  onClick={onClose}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-[#C5B3A3] hover:text-white hover:bg-white/5 transition-all cursor-pointer"
                >
                  Done & Return to Store
                </button>
              </div>
            </div>
          ) : (
            /* ── INTERACTIVE ORDER BUILDER ── */
            <>
              {/* ── STEP 1: Choose Debut Scents ── */}
              <div>
                <div className="flex items-center justify-between mb-2.5">
                  <label className="text-xs font-bold uppercase tracking-wider text-[#F6E3B4]">
                    1. Select Fragrances ({cartCount} Bottle{cartCount === 1 ? '' : 's'} in Order)
                  </label>
                  <span className="text-[11px] text-[#D4AF37] font-semibold">Tap to add/remove</span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                  {FRAGRANCES.map(f => {
                    const selected = isInCart(f.id);
                    return (
                      <button
                        key={f.id}
                        type="button"
                        onClick={() => toggleFragrance(f.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer relative flex flex-col justify-between ${
                          selected
                            ? 'bg-[#2a070f] border-[#D4AF37] shadow-lg shadow-[#D4AF37]/15 scale-[1.02]'
                            : 'bg-[#18040a] border-white/10 hover:border-[#D4AF37]/40'
                        }`}
                      >
                        {selected && (
                          <div className="absolute top-2 right-2 w-4 h-4 rounded-full bg-[#D4AF37] text-[#140306] flex items-center justify-center">
                            <Check className="w-3 h-3 stroke-[3]" />
                          </div>
                        )}
                        <div>
                          <span className="text-[10px] text-[#A59283] block uppercase tracking-wider truncate">
                            {f.brand}
                          </span>
                          <strong className="text-xs font-bold text-white block mt-0.5 line-clamp-1">
                            {f.name}
                          </strong>
                        </div>
                        <span className="text-[10px] text-[#D4AF37] mt-2 block font-medium">
                          {selected ? 'Added to order' : '+ Add bottle'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* ── Selected Bottles Configuration ── */}
              {cartRows.length > 0 && (
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                    Customize Formulation & Size
                  </label>

                  <div className="space-y-3">
                    {cartRows.map(row => {
                      const frag = FRAGRANCES.find(f => f.id === row.fragranceId)!;
                      const currentConc = row.concentration || 20;
                      const oilMl = ((parseInt(row.size, 10) * currentConc) / 100).toFixed(1);
                      const alcoholMl = ((parseInt(row.size, 10) * (100 - currentConc)) / 100).toFixed(1);

                      return (
                        <div
                          key={row.fragranceId}
                          className="bg-[#18040a] border border-[#D4AF37]/30 rounded-2xl p-4 space-y-3"
                        >
                          {/* Item Header */}
                          <div className="flex items-center justify-between">
                            <div>
                              <strong className="text-white text-sm font-cinzel block">
                                {frag.fullName}
                              </strong>
                              <span className="text-[11px] text-[#A59283] block">{frag.brand}</span>
                            </div>
                            <button
                              type="button"
                              onClick={() => toggleFragrance(row.fragranceId)}
                              className="text-xs text-rose-400/80 hover:text-rose-300 transition-colors"
                            >
                              Remove
                            </button>
                          </div>

                          {/* Size Selector */}
                          <div>
                            <span className="text-[11px] text-[#A59283] block mb-1.5 font-medium">Bottle Size</span>
                            <div className="grid grid-cols-3 gap-2">
                              {SIZE_OPTIONS.map(opt => {
                                const isSelected = row.size === opt.size;
                                return (
                                  <button
                                    key={opt.size}
                                    type="button"
                                    onClick={() => updateSize(row.fragranceId, opt.size)}
                                    className={`py-2 px-1.5 rounded-lg text-center border text-xs font-bold transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/20'
                                        : 'bg-[#120306] text-[#C9B7A7] border-white/10 hover:border-[#D4AF37]/40'
                                    }`}
                                  >
                                    <div className="lining-nums">{opt.size}</div>
                                    <div className="text-[10px] font-normal opacity-90 lining-nums">{formatRM(opt.price)}</div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Change 2: Custom Oil Concentration Selector (Strictly 20%, 25%, 30%) */}
                          <div>
                            <div className="flex items-center justify-between text-[11px] mb-1.5">
                              <span className="font-semibold text-[#D4AF37] flex items-center gap-1.5">
                                <FlaskConical className="w-3.5 h-3.5 text-[#D4AF37]" />
                                <span>Oil Concentration (20%–30%)</span>
                              </span>
                              <span className="text-[#F6E3B4] font-medium text-[10px] lining-nums">
                                {oilMl}ml Oil + {alcoholMl}ml Alcohol
                              </span>
                            </div>
                            
                            <div className="grid grid-cols-3 gap-2">
                              {CONCENTRATION_TIERS.map(tier => {
                                const isSelected = currentConc === tier.percent;
                                return (
                                  <button
                                    key={tier.percent}
                                    type="button"
                                    onClick={() => updateConcentration(row.fragranceId, tier.percent)}
                                    className={`py-2 px-1 rounded-lg text-center border text-xs font-bold transition-all cursor-pointer ${
                                      isSelected
                                        ? 'bg-gradient-to-r from-[#F6E3B4] to-[#D4AF37] text-[#140306] border-[#F6E3B4] shadow-md shadow-[#D4AF37]/30 scale-101'
                                        : 'bg-[#120306] text-[#C9B7A7] border-white/10 hover:border-[#D4AF37]/40'
                                    }`}
                                  >
                                    <div className="lining-nums">{tier.percent}%</div>
                                    <div className="text-[9px] font-normal opacity-85 leading-none mt-0.5">
                                      {tier.shortLabel.replace(`${tier.percent}% `, '')}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Quantity stepper */}
                          <div className="flex items-center justify-between pt-1">
                            <span className="text-[11px] text-[#A59283]">Number of Bottles</span>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => updateQty(row.fragranceId, -1)}
                                className="w-7 h-7 rounded-lg bg-[#27060f] border border-[#D4AF37]/30 text-white font-bold flex items-center justify-center hover:bg-[#3d0b17] cursor-pointer"
                              >
                                <Minus className="w-3 h-3" />
                              </button>
                              <span className="font-cinzel text-sm font-bold text-white w-5 text-center lining-nums">
                                {row.quantity}
                              </span>
                              <button
                                type="button"
                                onClick={() => updateQty(row.fragranceId, 1)}
                                className="w-7 h-7 rounded-lg bg-[#27060f] border border-[#D4AF37]/30 text-white font-bold flex items-center justify-center hover:bg-[#3d0b17] cursor-pointer"
                              >
                                <Plus className="w-3 h-3" />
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
                <div className="bg-[#1b050b] border border-dashed border-[#D4AF37]/20 rounded-2xl p-6 text-center">
                  <ShoppingCart className="w-8 h-8 text-[#D4AF37]/30 mx-auto mb-2" />
                  <p className="text-xs text-[#78695d]">Select at least one fragrance above or add a Discovery Sample Set</p>
                </div>
              )}

              {/* ── CHANGE 1: DISCOVERY SAMPLE SET ADD-ON (3 x 2 ml) ── */}
              <div className="border border-[#D4AF37]/35 rounded-2xl p-4 bg-gradient-to-b from-[#240810] to-[#150409]">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-start gap-3">
                    <input
                      type="checkbox"
                      id="sampleSetToggle"
                      checked={sampleSetEnabled}
                      onChange={handleToggleSampleSet}
                      className="mt-1 w-4 h-4 rounded border-gray-600 text-[#D4AF37] focus:ring-[#D4AF37] cursor-pointer"
                    />
                    <div>
                      <label htmlFor="sampleSetToggle" className="text-xs font-bold text-white uppercase tracking-wider cursor-pointer block">
                        Add 3-Scent Discovery Sample Set ({SAMPLE_SET_VIAL_COUNT} × {SAMPLE_SET_VIAL_SIZE_ML} ml)
                      </label>
                      <p className="text-[11px] text-[#C5B3A3] mt-0.5">
                        Opt-in add-on: Pick 3 different perfumes in portable spray atomizers ({SAMPLE_SET_OIL_CONCENTRATION}% EDP).
                      </p>
                    </div>
                  </div>
                  <span className="font-cinzel text-sm font-bold text-[#F6E3B4] flex-shrink-0 lining-nums">
                    +{formatRM(SAMPLE_SET_PRICE)}
                  </span>
                </div>

                {sampleSetEnabled && (
                  <div className="mt-4 pt-3 border-t border-white/10 space-y-3">
                    {/* Counter status */}
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-semibold text-[#F6E3B4] flex items-center gap-1.5">
                        <Package className="w-3.5 h-3.5 text-[#D4AF37]" />
                        <span>Sample Selection Status:</span>
                      </span>
                      <span className={`text-[11px] font-bold px-2 py-0.5 rounded-full lining-nums ${
                        selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT
                          ? 'bg-emerald-950/80 text-emerald-400 border border-emerald-500/40'
                          : 'bg-amber-950/80 text-amber-300 border border-amber-500/40'
                      }`}>
                        {selectedSampleIds.length} of {SAMPLE_SET_VIAL_COUNT} selected
                        {selectedSampleIds.length === SAMPLE_SET_VIAL_COUNT ? ' (Complete)' : ''}
                      </span>
                    </div>

                    {/* 3 Sample Slots */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[0, 1, 2].map(slotIndex => {
                        const fragId = selectedSampleIds[slotIndex];
                        const frag = fragId ? FRAGRANCES.find(f => f.id === fragId) : null;

                        return (
                          <div
                            key={slotIndex}
                            className={`p-3 rounded-xl border flex flex-col justify-between transition-all ${
                              frag
                                ? 'bg-[#1e050c] border-[#D4AF37]/50 shadow-md'
                                : 'bg-[#120306] border-dashed border-white/20'
                            }`}
                          >
                            <div className="flex justify-between items-start mb-2">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-[#A59283] lining-nums">
                                Vial #{slotIndex + 1} ({SAMPLE_SET_VIAL_SIZE_ML} ml)
                              </span>
                              {frag && (
                                <button
                                  type="button"
                                  onClick={() => handleRemoveSampleSlot(slotIndex)}
                                  className="text-[10px] text-rose-400 hover:text-rose-300 cursor-pointer"
                                >
                                  Remove
                                </button>
                              )}
                            </div>

                            {frag ? (
                              <div>
                                <strong className="text-xs font-bold text-white block line-clamp-1 font-cinzel">
                                  {frag.name}
                                </strong>
                                <span className="text-[10px] text-[#A59283] block truncate">
                                  {frag.brand}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => setPickingSlotIndex(slotIndex)}
                                  className="text-[10px] text-[#D4AF37] hover:underline mt-2 flex items-center gap-1 cursor-pointer"
                                >
                                  <RotateCcw className="w-2.5 h-2.5" />
                                  <span>Swap Scent</span>
                                </button>
                              </div>
                            ) : (
                              <button
                                type="button"
                                onClick={() => setPickingSlotIndex(slotIndex)}
                                className="w-full py-2.5 rounded-lg border border-[#D4AF37]/30 hover:border-[#D4AF37] text-xs font-semibold text-[#F6E3B4] bg-[#22070e] hover:bg-[#340b15] transition-all cursor-pointer flex items-center justify-center gap-1"
                              >
                                <Plus className="w-3 h-3 text-[#D4AF37]" />
                                <span>Choose Scent</span>
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>

                    {/* Scent Picker Dropdown / Drawer for Active Slot */}
                    {pickingSlotIndex !== null && (
                      <div className="bg-[#120306] border border-[#D4AF37] rounded-xl p-3 shadow-xl space-y-2 mt-2">
                        <div className="flex justify-between items-center pb-2 border-b border-white/10">
                          <span className="text-xs font-bold text-[#F6E3B4]">
                            Select Scent for Vial #{pickingSlotIndex + 1} (No Duplicates)
                          </span>
                          <button
                            type="button"
                            onClick={() => setPickingSlotIndex(null)}
                            className="text-xs text-[#A59283] hover:text-white"
                          >
                            Cancel
                          </button>
                        </div>
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-1.5 max-h-48 overflow-y-auto pr-1">
                          {inStockFragrances.map(f => {
                            // Enforce no duplicates across the 3 sample vials
                            const isAlreadyChosen = selectedSampleIds.includes(f.id) && selectedSampleIds[pickingSlotIndex] !== f.id;

                            return (
                              <button
                                key={f.id}
                                type="button"
                                disabled={isAlreadyChosen}
                                onClick={() => handleSelectSample(f.id)}
                                className={`p-2 rounded-lg text-left border text-xs transition-all ${
                                  isAlreadyChosen
                                    ? 'bg-[#150408]/50 border-white/5 text-gray-500 cursor-not-allowed opacity-50'
                                    : 'bg-[#1e050c] border-white/10 hover:border-[#D4AF37] text-white cursor-pointer hover:bg-[#2c0812]'
                                }`}
                              >
                                <strong className="block text-xs truncate">{f.name}</strong>
                                <span className="text-[9px] text-[#A59283] block truncate">{f.brand}</span>
                                {isAlreadyChosen && (
                                  <span className="text-[9px] text-amber-500/80 mt-0.5 block">Already in set</span>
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
                <label className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2">
                  2. Campus Survey VIP Code (20% Off)
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      value={promoInput}
                      onChange={e => setPromoInput(e.target.value.toUpperCase())}
                      placeholder="e.g. VIP-20-xxxx"
                      disabled={!!appliedPromo}
                      className="w-full pl-9 pr-3 py-2.5 bg-[#18040a] border border-white/10 rounded-xl text-xs text-white placeholder-[#78695d] focus:border-[#D4AF37] focus:outline-none uppercase font-mono tracking-wider disabled:opacity-50"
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
                      className="px-4 py-2.5 rounded-xl border border-rose-500/30 text-rose-300 text-xs hover:bg-rose-950/30 transition-all cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyPromo}
                      className="px-5 py-2.5 rounded-xl bg-[#2a070f] border border-[#D4AF37]/50 text-[#F6E3B4] hover:bg-[#3d0b17] text-xs font-bold transition-all cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>

                {promoError && (
                  <p className="text-[11px] text-rose-400 mt-1.5 flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" />
                    <span>{promoError}</span>
                  </p>
                )}
                {promoSuccess && (
                  <p className="text-[11px] text-emerald-400 mt-1.5 flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" />
                    <span>{promoSuccess}</span>
                  </p>
                )}
              </div>

              {/* ── STEP 3: Campus Pickup Station ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                  3. Campus Pickup Hub
                  {/* Currency fix: "RM 0 fee" instead of "0 RM fee" */}
                  <span className="ml-2 text-emerald-400 normal-case font-normal lining-nums">
                    {formatRM(0)} fee • Inspect before pay
                  </span>
                </label>
                <div className="space-y-2">
                  {PICKUP_STATIONS.map(st => (
                    <label
                      key={st.id}
                      className={`flex items-start gap-3 p-3 rounded-xl border cursor-pointer transition-all ${
                        pickupStationId === st.id
                          ? 'bg-[#2a070f] border-[#D4AF37] shadow-md'
                          : 'bg-[#18040a] border-white/5 hover:border-white/20'
                      }`}
                    >
                      <input
                        type="radio"
                        name="pickupStation"
                        value={st.id}
                        checked={pickupStationId === st.id}
                        onChange={() => setPickupStationId(st.id)}
                        className="mt-1 accent-[#D4AF37] cursor-pointer"
                      />
                      <div className="flex-1 text-xs">
                        <strong className="text-white block font-medium">{st.name}</strong>
                        <span className="text-[#C5B3A3] text-[11px] block">{st.desc}</span>
                        <span className="text-[10px] text-[#A59283] block mt-0.5">{st.detail}</span>
                      </div>
                    </label>
                  ))}
                </div>
              </div>

              {/* ── STEP 4: Student Details ── */}
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#F6E3B4] mb-2.5">
                  4. Registered Contact Information
                </label>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="text-[11px] text-[#A59283] block mb-1">Your Full Name / Nickname</label>
                    <div className="relative">
                      <User className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="text"
                        value={studentName}
                        onChange={e => setStudentName(e.target.value)}
                        placeholder="e.g. Adam Haris"
                        className="w-full pl-9 pr-3 py-2 bg-[#18040a] border border-white/10 rounded-xl text-xs text-white placeholder-[#78695d] focus:border-[#D4AF37] focus:outline-none"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] text-[#A59283] block mb-1">WhatsApp Phone Number</label>
                    <div className="relative">
                      <Phone className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2" />
                      <input
                        type="tel"
                        value={studentPhone}
                        onChange={e => setStudentPhone(e.target.value)}
                        placeholder="e.g. 011-12345678"
                        className="w-full pl-9 pr-3 py-2 bg-[#18040a] border border-white/10 rounded-xl text-xs text-white placeholder-[#78695d] focus:border-[#D4AF37] focus:outline-none lining-nums"
                      />
                    </div>
                  </div>
                </div>

                <div className="mt-3">
                  <label className="text-[11px] text-[#A59283] block mb-1">UTM College / Off-Campus Residence</label>
                  <div className="relative">
                    <Building2 className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <select
                      value={collegeHostel}
                      onChange={e => setCollegeHostel(e.target.value)}
                      className="w-full pl-9 pr-8 py-2 bg-[#18040a] border border-white/10 rounded-xl text-xs text-white focus:border-[#D4AF37] focus:outline-none cursor-pointer"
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
                  <label className="text-[11px] text-[#A59283] block mb-1">Special Compounding Notes (Optional)</label>
                  <textarea
                    value={notes}
                    onChange={e => setNotes(e.target.value)}
                    placeholder="e.g. Extra atomizer cap, gifting request, preferred pickup timing..."
                    rows={2}
                    className="w-full p-2.5 bg-[#18040a] border border-white/10 rounded-xl text-xs text-white placeholder-[#78695d] focus:border-[#D4AF37] focus:outline-none"
                  />
                </div>
              </div>

              {/* Error message */}
              {formError && (
                <div className="p-3 rounded-xl bg-rose-950/70 border border-rose-500/40 text-rose-300 text-xs flex items-center gap-2">
                  <AlertTriangle className="w-4 h-4 flex-shrink-0" />
                  <span>{formError}</span>
                </div>
              )}
            </>
          )}

        </div>

        {/* Modal Footer (Summary & Submit) */}
        {!submittedOrder && (
          <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2a070f] via-[#1a040a] to-[#2a070f] border-t border-[#D4AF37]/25 flex-shrink-0">
            <div className="flex items-center justify-between mb-4">
              <div>
                <span className="text-[10px] uppercase tracking-wider text-[#A59283] block">
                  Order Summary ({cartCount} Bottle{cartCount === 1 ? '' : 's'}
                  {sampleSetEnabled ? ' + 1 Sample Set' : ''})
                </span>
                <div className="flex items-baseline gap-2">
                  <span className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums">
                    {formatRM(finalTotal)}
                  </span>
                  {appliedPromo && (
                    <span className="text-xs text-[#A59283] line-through lining-nums">
                      {formatRM(subtotal)}
                    </span>
                  )}
                  <span className="text-[10px] text-emerald-400">Pay on Pickup</span>
                </div>
              </div>

              <div className="text-right text-[11px] text-[#A59283]">
                <div>Pickup: <span className="text-white">{currentStation.name}</span></div>
                <div className="text-emerald-400 font-medium lining-nums">{formatRM(0)} Pickup Fee</div>
              </div>
            </div>

            <button
              type="button"
              onClick={handleSendOrder}
              disabled={cartRows.length === 0 && !sampleSetEnabled}
              className="w-full py-4 rounded-xl font-bold text-xs uppercase tracking-wider btn-gold-primary flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <MessageCircle className="w-4 h-4" />
              <span>
                {sampleSetEnabled && selectedSampleIds.length < SAMPLE_SET_VIAL_COUNT
                  ? `Select ${SAMPLE_SET_VIAL_COUNT - selectedSampleIds.length} More Sample(s) to Continue`
                  : 'Submit Order to WhatsApp'}
              </span>
            </button>
          </div>
        )}

      </div>
    </div>
  );
};
