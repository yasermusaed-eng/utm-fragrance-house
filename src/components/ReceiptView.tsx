import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowsClockwise,
  Check,
  CheckCircle,
  Copy,
  MapPin,
  Medal,
  Printer,
  ShareNetwork,
  WarningCircle,
} from '@phosphor-icons/react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { BrandEmblem } from './BrandEmblem';
import { DROP_CONFIG, formatRM, getTierName } from '../config/fragranceConfig';
import {
  FREE_DELIVERY_BADGE_TEXT,
  HOSTEL_DELIVERY_BADGE_TEXT,
  getDeliveryFeeRM,
  isFreeDeliveryArea,
  isUtmHostelDeliveryArea,
} from '../config/pricing';
import {
  ORDERS_UPDATED_EVENT,
  flushPendingOrderRetries,
  getStoredOrderByIdOrClientId,
  isCustomOrderItem,
  type OrderRecord,
} from '../utils/orderTracker';
import { buildOrderWhatsAppUrl } from '../utils/whatsappReceipt';

interface ReceiptViewProps {
  order: OrderRecord;
  onDone: () => void;
}

export const ReceiptView: React.FC<ReceiptViewProps> = ({ order: initialOrder, onDone }) => {
  const [syncedOverride, setSyncedOverride] = useState<OrderRecord | null>(null);
  const [retryingSync, setRetryingSync] = useState(false);
  const [copiedId, setCopiedId] = useState(false);
  const [sharedFeedback, setSharedFeedback] = useState<'idle' | 'shared' | 'copied' | 'failed'>('idle');
  const timerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const syncFromStore = () => {
      const updated = getStoredOrderByIdOrClientId(
        initialOrder.clientRequestId || initialOrder.localId || initialOrder.id
      );
      if (updated) {
        setSyncedOverride(updated);
      }
    };
    window.addEventListener(ORDERS_UPDATED_EVENT, syncFromStore);
    return () => window.removeEventListener(ORDERS_UPDATED_EVENT, syncFromStore);
  }, [initialOrder.clientRequestId, initialOrder.id, initialOrder.localId]);

  const order =
    syncedOverride &&
    ((initialOrder.clientRequestId &&
      syncedOverride.clientRequestId === initialOrder.clientRequestId) ||
      syncedOverride.localId === initialOrder.id ||
      syncedOverride.id === initialOrder.id)
      ? syncedOverride
      : initialOrder;

  const handleRetrySync = async () => {
    if (retryingSync) return;
    setRetryingSync(true);
    await flushPendingOrderRetries();
    setRetryingSync(false);
  };

  useEffect(() => {
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, []);

  const whatsappUrl = useMemo(() => buildOrderWhatsAppUrl(order), [order]);

  const copyText = async (value: string): Promise<boolean> => {
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(value);
        return true;
      }
    } catch {
      // Fallback below
    }
    try {
      const input = document.createElement('input');
      input.value = value;
      document.body.appendChild(input);
      input.select();
      const copied = document.execCommand('copy');
      document.body.removeChild(input);
      return Boolean(copied);
    } catch {
      return false;
    }
  };

  const handleCopyOrderId = async () => {
    const ok = await copyText(order.id);
    if (!ok) return;
    setCopiedId(true);
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setCopiedId(false), 2400);
  };

  const handlePrintSave = () => {
    window.print();
  };

  const isFreeArea = isFreeDeliveryArea(order.deliveryArea);
  const isHostelArea = isUtmHostelDeliveryArea(order.deliveryArea);
  const isDelivery = isFreeArea || isHostelArea;
  const deliveryFee =
    typeof order.deliveryFee === 'number' && Number.isFinite(order.deliveryFee)
      ? order.deliveryFee
      : getDeliveryFeeRM(order.deliveryArea);
  const hostelLabel =
    isHostelArea && order.collegeHostel && order.collegeHostel !== 'Campus Hub' && order.collegeHostel !== 'UTM Hostels'
      ? `UTM Hostels (${order.collegeHostel})`
      : 'UTM Hostels';

  const handleShareConfirmation = async () => {
    const itemLines = order.items
      .map((item) => {
        if (isCustomOrderItem(item)) {
          return `- ${item.fullName} x${item.quantity} (${formatRM(item.price * item.quantity)})`;
        }
        const tierName = item.tierName || getTierName(item.concentration);
        return `- ${item.fullName} · ${tierName} (${item.size}, ${item.concentration}% oil) x${item.quantity} (${formatRM(item.price * item.quantity)})`;
      })
      .join('\n');

    const fulfillmentSummary = isFreeArea
      ? `${order.deliveryArea} · ${FREE_DELIVERY_BADGE_TEXT}`
      : isHostelArea
        ? `${hostelLabel} · ${HOSTEL_DELIVERY_BADGE_TEXT}`
        : `RM 0 pickup at ${order.pickupStation}`;

    const summaryText =
      `NUZA Fragrance House — Order ${order.id}\n` +
      `${itemLines}\n` +
      `Total: ${formatRM(order.totalPrice)} (${fulfillmentSummary})\n` +
      `Status: Pending confirmation via WhatsApp`;

    if (typeof navigator !== 'undefined' && typeof navigator.share === 'function') {
      try {
        await navigator.share({
          title: `NUZA Order ${order.id}`,
          text: summaryText,
        });
        setSharedFeedback('shared');
        if (timerRef.current) clearTimeout(timerRef.current);
        timerRef.current = setTimeout(() => setSharedFeedback('idle'), 2400);
        return;
      } catch (err) {
        if ((err as Error)?.name === 'AbortError') return;
      }
    }

    const ok = await copyText(summaryText);
    setSharedFeedback(ok ? 'copied' : 'failed');
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => setSharedFeedback('idle'), 2400);
  };

  return (
    <div className="space-y-4 sm:space-y-5" data-testid="order-receipt">
      {/* Branded NUZA Confirmation Document */}
      <div className="printable-receipt surface-panel surface-panel-featured rounded-[10px] border border-[#D4AF37] overflow-hidden text-left">
        {/* Top Burgundy & Gold Brand Header */}
        <div className="print-header bg-[#240710] border-b border-[#D4AF37]/35 p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandEmblem
              alt="NUZA Fragrance House"
              loading="eager"
              size={44}
              className="w-11 h-11"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 text-emerald-300 text-xs font-bold uppercase tracking-wider">
                <CheckCircle className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span>Order Confirmed</span>
              </div>
              <h3 className="font-cinzel text-lg sm:text-xl font-bold text-white print-accent leading-tight">
                NUZA Fragrance House
              </h3>
              <p className="text-xs text-[#D4AF37] font-semibold print-gold">
                {DROP_CONFIG.dropNumber} · {DROP_CONFIG.editionLabel}
              </p>
            </div>
          </div>

          {/* Order Number Pill */}
          <div className="print-surface rounded-lg bg-[#160408] border border-[#D4AF37]/45 px-3.5 py-2.5 flex items-center justify-between gap-3 sm:text-right">
            <div>
              <span className="text-xs uppercase tracking-wider text-[#B8A79A] block">
                Order Number
              </span>
              <strong
                data-testid="receipt-order-id"
                className="font-mono text-sm sm:text-base font-bold text-[#F6E3B4] lining-nums"
              >
                {order.id}
              </strong>
            </div>
            <button
              type="button"
              onClick={handleCopyOrderId}
              data-testid="receipt-copy-id"
              aria-label="Copy order number"
              className="no-print min-w-[44px] min-h-[44px] rounded-lg bg-[#240710] border border-[#D4AF37]/30 text-[#D4AF37] hover:text-white flex items-center justify-center cursor-pointer"
            >
              {copiedId ? (
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 space-y-5">
          {/* Batch Certificate + Hub + Customer Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="print-surface p-3 rounded-lg bg-[#1d050c] border border-[#D4AF37]/25 min-w-0">
              <span className="text-[#B8A79A] block">Reserved For</span>
              <strong className="text-white font-semibold block mt-0.5 break-words [overflow-wrap:anywhere]">{order.studentName}</strong>
              <span className="text-[#D8C7B8] lining-nums block">{order.studentPhone}</span>
            </div>

            <div className="print-surface p-3 rounded-lg bg-[#1d050c] border border-[#D4AF37]/25 min-w-0">
              <span className="text-[#B8A79A] block">
                {isDelivery ? 'Delivery Area' : 'Pickup Location'}
              </span>
              <strong className="text-white font-semibold flex items-center gap-1 mt-0.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span className="break-words">
                  {isFreeArea ? order.deliveryArea : isHostelArea ? hostelLabel : order.pickupStation}
                </span>
              </strong>
              <span
                data-testid="receipt-delivery-status"
                className={`${isHostelArea ? 'text-[#F6E3B4]' : 'text-emerald-300'} font-medium block`}
              >
                {isFreeArea
                  ? FREE_DELIVERY_BADGE_TEXT
                  : isHostelArea
                    ? HOSTEL_DELIVERY_BADGE_TEXT
                    : 'RM 0 campus collection'}
              </span>
            </div>

            <div className="print-surface p-3 rounded-lg bg-[#1d050c] border border-[#D4AF37]/25">
              <span className="text-[#B8A79A] block">{DROP_CONFIG.dropNumber} Compounding</span>
              <strong
                data-testid="receipt-certificate"
                className="text-[#F6E3B4] font-bold flex items-center gap-1 mt-0.5"
              >
                <Medal className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
                <span>Certified Bottle</span>
              </strong>
              <span data-testid="receipt-status" className="text-amber-200 block">
                Awaiting payment confirmation
              </span>
            </div>
          </div>

          {/* Items Ordered */}
          <div>
            <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-[#F6E3B4] mb-2.5">
              Items Ordered ({order.totalBottles})
            </h4>
            <ul
              data-testid="receipt-items"
              className="divide-y divide-[#D4AF37]/20 border border-[#D4AF37]/25 rounded-lg bg-[#1d050c] print-items"
            >
              {order.items.map((item, idx) => {
                const lineTotal = item.price * item.quantity;
                if (isCustomOrderItem(item)) {
                  return (
                    <li
                      key={`${item.fragranceId}-custom-${idx}`}
                      data-item-type="custom"
                      className="p-3.5 flex items-start justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] block">
                          Custom Blend
                        </span>
                        <strong className="font-cinzel text-sm font-bold text-white block break-words [overflow-wrap:anywhere]">
                          {item.fullName}
                        </strong>
                        {item.notes && (
                          <p className="text-xs text-[#C5B3A3] italic mt-0.5 break-words [overflow-wrap:anywhere]">
                            Notes: &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                        {item.quantity > 1 && (
                          <span className="text-xs text-[#B8A79A] block mt-0.5 lining-nums">
                            Qty {item.quantity} · {formatRM(item.price)} each
                          </span>
                        )}
                      </div>
                      <strong className="font-cinzel text-sm sm:text-base font-bold text-[#F6E3B4] shrink-0 lining-nums">
                        {formatRM(lineTotal)}
                      </strong>
                    </li>
                  );
                }

                const tierName = item.tierName || getTierName(item.concentration);
                return (
                  <li
                    key={`${item.fragranceId}-${item.size}-${item.concentration}-${idx}`}
                    data-item-type="standard"
                    className="p-3.5 flex items-start justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] block">
                        {tierName}
                      </span>
                      <strong className="font-cinzel text-sm font-bold text-white block">
                        {item.fullName}
                      </strong>
                      <span className="text-xs text-[#C5B3A3] block mt-0.5 lining-nums">
                        {item.size} · {item.concentration}% oil · Qty {item.quantity} · {formatRM(item.price)} each
                      </span>
                    </div>
                    <strong className="font-cinzel text-sm sm:text-base font-bold text-[#F6E3B4] shrink-0 lining-nums">
                      {formatRM(lineTotal)}
                    </strong>
                  </li>
                );
              })}

              {order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0 && (
                <li
                  data-item-type="sample-set"
                  className="p-3.5 flex items-start justify-between gap-3"
                >
                  <div className="min-w-0">
                    <span className="text-xs font-bold uppercase tracking-wider text-[#D4AF37] block">
                      Discovery Sample Set
                    </span>
                    <strong className="font-cinzel text-sm font-bold text-white block lining-nums">
                      {order.sampleSet.perfumes.length} × {order.sampleSet.vialSizeMl}ml Sample Vials
                    </strong>
                    <span className="text-xs text-[#C5B3A3] block mt-0.5 lining-nums">
                      {getTierName(order.sampleSet.concentration)} ({order.sampleSet.concentration}% oil) · {order.sampleSet.perfumes.map((p) => p.name).join(', ')}
                    </span>
                  </div>
                  <strong className="font-cinzel text-sm font-bold text-[#F6E3B4] shrink-0 lining-nums">
                    {formatRM(order.sampleSet.price)}
                  </strong>
                </li>
              )}
            </ul>
          </div>

          {/* Total Breakdown */}
          <div className="pt-3 border-t border-[#D4AF37]/25 space-y-1.5 text-xs">
            {(order.discountAmount ?? 0) > 0 && (
              <div className="flex items-center justify-between text-emerald-300 lining-nums">
                <span>VIP Discount{order.discountCode ? ` (${order.discountCode})` : ''}</span>
                <span className="font-semibold">-{formatRM(order.discountAmount!)}</span>
              </div>
            )}
            <div className="flex items-start justify-between gap-3 text-[#C5B3A3] lining-nums">
              <span>
                {isFreeArea
                  ? `${order.deliveryArea} · Pay via DuitNow QR`
                  : isHostelArea
                    ? `${hostelLabel} · Delivery Fee · Pay via DuitNow QR`
                    : `Campus Pickup (${order.pickupStation}) · Pay via DuitNow QR`}
              </span>
              <span
                className={`${isHostelArea ? 'text-[#F6E3B4]' : 'text-emerald-300'} font-semibold whitespace-nowrap shrink-0`}
              >
                {isFreeArea
                  ? FREE_DELIVERY_BADGE_TEXT
                  : isHostelArea
                    ? formatRM(deliveryFee)
                    : formatRM(0)}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-[#D4AF37]/20">
              <span className="font-cinzel text-sm sm:text-base font-bold text-white uppercase tracking-wider">
                {isDelivery ? 'Total Due' : 'Total Due at Pickup'}
              </span>
              <strong
                data-testid="receipt-grand-total"
                className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums"
              >
                {formatRM(order.totalPrice)}
              </strong>
            </div>
          </div>

          {/* Next Steps */}
          <div className="print-surface rounded-lg bg-[#1d050c] border border-[#D4AF37]/30 p-3.5 space-y-2">
            <h4 className="font-cinzel text-xs font-bold uppercase tracking-wider text-[#F6E3B4]">
              Next Steps
            </h4>
            <ol className="space-y-1.5 text-xs text-[#D8C7B8] list-decimal list-inside">
              <li>
                Tap <strong className="text-white">Send via WhatsApp</strong> below so we receive your order instantly.
              </li>
              <li>
                We&apos;ll message <strong className="text-white">{order.studentPhone}</strong> to align your{' '}
                {isFreeArea ? (
                  <>
                    free delivery time at <strong className="text-white">{order.deliveryArea}</strong>
                  </>
                ) : isHostelArea ? (
                  <>
                    UTM hostel delivery to <strong className="text-white">{hostelLabel}</strong>
                  </>
                ) : (
                  <>
                    pickup date &amp; time at <strong className="text-white">{order.pickupStation}</strong>
                  </>
                )}
                .
              </li>
              <li>
                Complete payment via <strong className="text-white">DuitNow QR</strong>.
              </li>
            </ol>
          </div>
        </div>
      </div>

      {/* Share / Save Actions (hidden when printing) */}
      <div className="no-print space-y-2.5">
        {order.syncState === 'pending_retry' && (
          <div
            role="status"
            data-testid="receipt-retry-banner"
            className="p-3 rounded-lg bg-amber-950/60 border border-amber-500/40 text-xs text-amber-200 flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 min-w-0">
              <WarningCircle className="w-4 h-4 text-amber-300 shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Saved safely on this device — retrying Google Sheets sync. Send via WhatsApp below so we receive your order right away.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRetrySync}
              disabled={retryingSync}
              data-testid="receipt-retry-button"
              className="min-h-[44px] px-3 py-2 rounded-lg bg-amber-500/20 hover:bg-amber-500/35 border border-amber-400/40 text-amber-100 font-semibold inline-flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            >
              <ArrowsClockwise className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{retryingSync ? 'Retrying...' : 'Retry Sync'}</span>
            </button>
          </div>
        )}

        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="receipt-whatsapp-link"
          className="btn-gold-primary w-full min-h-[48px] px-4 py-3 rounded-lg text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>Send via WhatsApp</span>
        </a>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePrintSave}
            data-testid="receipt-print-button"
            className="btn-gold-outline min-h-[44px] px-3 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Printer className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
            <span>Save PDF</span>
          </button>

          <button
            type="button"
            onClick={handleShareConfirmation}
            data-testid="receipt-share-button"
            className="btn-gold-outline min-h-[44px] px-3 py-2.5 rounded-lg text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {sharedFeedback === 'shared' || sharedFeedback === 'copied' ? (
              <>
                <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
                <span className="text-emerald-300 whitespace-nowrap">
                  {sharedFeedback === 'shared' ? 'Shared' : 'Copied'}
                </span>
              </>
            ) : sharedFeedback === 'failed' ? (
              <span className="text-rose-300 whitespace-nowrap">Copy Unavailable</span>
            ) : (
              <>
                <ShareNetwork className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="btn-ghost w-full min-h-[44px] px-4 py-2 rounded-lg text-xs uppercase tracking-wider cursor-pointer"
        >
          Done · Return to Store
        </button>
      </div>
    </div>
  );
};
