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
    <div className="editorial-scope space-y-4 sm:space-y-5" data-testid="order-receipt">
      {/* Branded NUZA Confirmation Document */}
      <div className="printable-receipt bg-[var(--white)] border border-[var(--obsidian)] overflow-hidden text-left">
        {/* Top Obsidian & Champagne Gold Brand Header */}
        <div className="print-header bg-[var(--obsidian)] text-[var(--white)] border-b border-[var(--gold)] p-4 sm:p-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <BrandEmblem
              alt="NUZA Fragrance House"
              loading="eager"
              size={48}
              tone="dark-bg"
              className="w-8 h-12"
            />
            <div>
              <div className="inline-flex items-center gap-1.5 text-[var(--gold)] text-xs font-bold uppercase tracking-wider">
                <CheckCircle className="w-4 h-4 text-[var(--gold)]" aria-hidden="true" />
                <span>Order Confirmed</span>
              </div>
              <h3 className="editorial-heading text-lg sm:text-xl font-bold text-[var(--white)] print-accent leading-tight">
                NUZA Fragrance House
              </h3>
              <p className="text-xs text-[var(--cream)] font-semibold print-gold">
                {DROP_CONFIG.dropNumber} · {DROP_CONFIG.editionLabel}
              </p>
            </div>
          </div>

          {/* Order Number Box */}
          <div className="print-surface bg-[var(--burgundy)] border border-[var(--gold)]/45 px-3.5 py-2.5 flex items-center justify-between gap-3 sm:text-right">
            <div>
              <span className="editorial-label text-[10px] text-[var(--cream)]/80 block">
                Order Number
              </span>
              <strong
                data-testid="receipt-order-id"
                className="font-mono text-sm sm:text-base font-bold text-[var(--gold)] lining-nums"
              >
                {order.id}
              </strong>
            </div>
            <button
              type="button"
              onClick={handleCopyOrderId}
              data-testid="receipt-copy-id"
              aria-label="Copy order number"
              className="no-print min-w-[44px] min-h-[44px] bg-[var(--obsidian)] border border-[var(--gold)]/40 text-[var(--gold)] hover:text-[var(--white)] flex items-center justify-center cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
            >
              {copiedId ? (
                <Check className="w-4 h-4 text-[var(--gold)]" aria-hidden="true" />
              ) : (
                <Copy className="w-4 h-4" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Body Content */}
        <div className="p-4 sm:p-6 space-y-5 bg-[var(--white)]">
          {/* Batch Certificate + Hub + Customer Row */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 text-xs">
            <div className="print-surface p-3 bg-[var(--cream)] border border-[var(--line)] min-w-0">
              <span className="editorial-label text-[10px] font-normal text-[var(--muted)] block">Prepared For</span>
              <strong className="text-[var(--obsidian)] font-semibold block mt-0.5 break-words [overflow-wrap:anywhere]">{order.studentName}</strong>
              <span className="text-[var(--muted)] lining-nums block">{order.studentPhone}</span>
            </div>

            <div className="print-surface p-3 bg-[var(--cream)] border border-[var(--line)] min-w-0">
              <span className="editorial-label text-[10px] font-normal text-[var(--muted)] block">
                {isDelivery ? 'Delivery Area' : 'Pickup Location'}
              </span>
              <strong className="text-[var(--obsidian)] font-semibold flex items-center gap-1 mt-0.5 min-w-0">
                <MapPin className="w-3.5 h-3.5 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                <span className="break-words">
                  {isFreeArea ? order.deliveryArea : isHostelArea ? hostelLabel : order.pickupStation}
                </span>
              </strong>
              <span
                data-testid="receipt-delivery-status"
                className="text-[var(--burgundy)] font-medium block mt-0.5"
              >
                {isFreeArea
                  ? FREE_DELIVERY_BADGE_TEXT
                  : isHostelArea
                    ? HOSTEL_DELIVERY_BADGE_TEXT
                    : 'RM 0 campus collection'}
              </span>
            </div>

            <div className="print-surface p-3 bg-[var(--cream)] border border-[var(--line)]">
              <span className="editorial-label text-[10px] font-normal text-[var(--muted)] block">{DROP_CONFIG.dropNumber} Compounding</span>
              <strong
                data-testid="receipt-certificate"
                className="text-[var(--obsidian)] font-bold flex items-center gap-1 mt-0.5"
              >
                <Medal className="w-3.5 h-3.5 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                <span>Certified Bottle</span>
              </strong>
              <span data-testid="receipt-status" className="text-[var(--burgundy)] font-medium block mt-0.5">
                Awaiting payment confirmation
              </span>
            </div>
          </div>

          {/* Items Ordered */}
          <div>
            <h4 className="editorial-label text-[11px] font-bold text-[var(--obsidian)] mb-2.5">
              Items Ordered ({order.totalBottles})
            </h4>
            <ul
              data-testid="receipt-items"
              className="divide-y divide-[var(--line)] border border-[var(--line)] bg-[var(--white)] print-items"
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
                        <span className="editorial-label text-xs font-normal text-[var(--burgundy)] block">
                          Custom Budget
                        </span>
                        <strong className="editorial-heading text-sm font-bold text-[var(--obsidian)] block break-words [overflow-wrap:anywhere]">
                          {item.fullName}
                        </strong>
                        {item.notes && (
                          <p className="text-xs text-[var(--muted)] italic mt-0.5 break-words [overflow-wrap:anywhere]">
                            Notes: &ldquo;{item.notes}&rdquo;
                          </p>
                        )}
                        {item.quantity > 1 && (
                          <span className="text-xs text-[var(--muted)] block mt-0.5 lining-nums">
                            Qty {item.quantity} · {formatRM(item.price)} each
                          </span>
                        )}
                      </div>
                      <strong className="editorial-heading text-sm sm:text-base font-bold text-[var(--obsidian)] shrink-0 lining-nums">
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
                      <span className="editorial-label text-[10px] font-normal text-[var(--burgundy)] block">
                        {tierName}
                      </span>
                      <strong className="editorial-heading text-sm font-bold text-[var(--obsidian)] block">
                        {item.fullName}
                      </strong>
                      <span className="text-xs text-[var(--muted)] block mt-0.5 lining-nums">
                        {item.size} · {item.concentration}% oil · Qty {item.quantity} · {formatRM(item.price)} each
                      </span>
                    </div>
                    <strong className="editorial-heading text-sm sm:text-base font-bold text-[var(--obsidian)] shrink-0 lining-nums">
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
                    <span className="editorial-label text-[10px] font-normal text-[var(--burgundy)] block">
                      Discovery Sample Set
                    </span>
                    <strong className="editorial-heading text-sm font-bold text-[var(--obsidian)] block lining-nums">
                      {order.sampleSet.perfumes.length} × {order.sampleSet.vialSizeMl}ml Sample Vials
                    </strong>
                    <span className="text-xs text-[var(--muted)] block mt-0.5 lining-nums">
                      {getTierName(order.sampleSet.concentration)} ({order.sampleSet.concentration}% oil) · {order.sampleSet.perfumes.map((p) => p.name).join(', ')}
                    </span>
                  </div>
                  <strong className="editorial-heading text-sm font-bold text-[var(--obsidian)] shrink-0 lining-nums">
                    {formatRM(order.sampleSet.price)}
                  </strong>
                </li>
              )}
            </ul>
          </div>

          {/* Total Breakdown */}
          <div className="pt-3 border-t border-[var(--line)] space-y-1.5 text-xs">
            {(order.discountAmount ?? 0) > 0 && (
              <div className="flex items-center justify-between text-[var(--burgundy)] lining-nums">
                <span>VIP Discount{order.discountCode ? ` (${order.discountCode})` : ''}</span>
                <span className="font-semibold">-{formatRM(order.discountAmount!)}</span>
              </div>
            )}
            <div className="flex items-start justify-between gap-3 text-[var(--muted)] lining-nums">
              <span>
                {isFreeArea
                  ? `${order.deliveryArea} · Pay via DuitNow QR`
                  : isHostelArea
                    ? `${hostelLabel} · Delivery Fee · Pay via DuitNow QR`
                    : `Campus Pickup (${order.pickupStation}) · Pay via DuitNow QR`}
              </span>
              <span className="text-[var(--obsidian)] font-semibold whitespace-nowrap shrink-0">
                {isFreeArea
                  ? FREE_DELIVERY_BADGE_TEXT
                  : isHostelArea
                    ? formatRM(deliveryFee)
                    : formatRM(0)}
              </span>
            </div>
            <div className="flex items-baseline justify-between pt-2 border-t border-[var(--line)]">
              <span className="editorial-heading text-sm sm:text-base font-bold text-[var(--obsidian)] uppercase tracking-wider">
                {isDelivery ? 'Total Due' : 'Total Due at Pickup'}
              </span>
              <strong
                data-testid="receipt-grand-total"
                className="editorial-heading text-2xl font-bold text-[var(--burgundy)] lining-nums"
              >
                {formatRM(order.totalPrice)}
              </strong>
            </div>
          </div>

          {/* Next Steps */}
          <div className="print-surface bg-[var(--cream)] border border-[var(--line)] p-3.5 space-y-2">
            <h4 className="editorial-label text-[11px] font-bold text-[var(--obsidian)]">
              Next Steps
            </h4>
            <ol className="space-y-1.5 text-xs text-[var(--muted)] list-decimal list-inside">
              <li>
                Tap <strong className="text-[var(--obsidian)]">Send via WhatsApp</strong> below so we receive your order instantly.
              </li>
              <li>
                We&apos;ll message <strong className="text-[var(--obsidian)]">{order.studentPhone}</strong> to align your{' '}
                {isFreeArea ? (
                  <>
                    free delivery time at <strong className="text-[var(--obsidian)]">{order.deliveryArea}</strong>
                  </>
                ) : isHostelArea ? (
                  <>
                    UTM hostel delivery to <strong className="text-[var(--obsidian)]">{hostelLabel}</strong>
                  </>
                ) : (
                  <>
                    pickup date &amp; time at <strong className="text-[var(--obsidian)]">{order.pickupStation}</strong>
                  </>
                )}
                .
              </li>
              <li>
                Complete payment via <strong className="text-[var(--obsidian)]">DuitNow QR</strong>.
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
            className="p-3 bg-[var(--cream)] border border-[var(--burgundy)] text-xs text-[var(--obsidian)] flex flex-wrap items-center justify-between gap-2.5"
          >
            <div className="flex items-start gap-2 min-w-0">
              <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0 mt-0.5" aria-hidden="true" />
              <span>
                Saved safely on this device — retrying Google Sheets sync. Send via WhatsApp below so we receive your order right away.
              </span>
            </div>
            <button
              type="button"
              onClick={handleRetrySync}
              disabled={retryingSync}
              data-testid="receipt-retry-button"
              className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3 !py-1.5"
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
          className="editorial-btn editorial-btn-primary w-full !min-h-[48px]"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>Send via WhatsApp</span>
        </a>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handlePrintSave}
            data-testid="receipt-print-button"
            className="editorial-btn editorial-btn-secondary w-full"
          >
            <Printer className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
            <span>Save PDF</span>
          </button>

          <button
            type="button"
            onClick={handleShareConfirmation}
            data-testid="receipt-share-button"
            className="editorial-btn editorial-btn-secondary w-full"
          >
            {sharedFeedback === 'shared' || sharedFeedback === 'copied' ? (
              <>
                <Check className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                <span className="text-[var(--obsidian)] whitespace-nowrap">
                  {sharedFeedback === 'shared' ? 'Shared' : 'Copied'}
                </span>
              </>
            ) : sharedFeedback === 'failed' ? (
              <span className="text-[var(--burgundy)] whitespace-nowrap">Copy Unavailable</span>
            ) : (
              <>
                <ShareNetwork className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                <span>Share</span>
              </>
            )}
          </button>
        </div>

        <button
          type="button"
          onClick={onDone}
          className="w-full min-h-[44px] px-4 py-2 border border-transparent hover:border-[var(--line)] text-xs font-semibold uppercase tracking-[0.14em] text-[var(--muted)] hover:text-[var(--obsidian)] cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
        >
          Done · Return to Store
        </button>
      </div>
    </div>
  );
};
