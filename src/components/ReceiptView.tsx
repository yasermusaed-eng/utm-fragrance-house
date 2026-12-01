import React, { useMemo, useState } from 'react';
import {
  Award,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  MapPin,
  Printer,
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { formatRM } from '../config/fragranceConfig';
import { isCustomOrderItem, type OrderRecord } from '../utils/orderTracker';
import { buildOrderWhatsAppUrl } from '../utils/whatsappReceipt';

interface ReceiptViewProps {
  order: OrderRecord;
  onDone: () => void;
}

export const ReceiptView: React.FC<ReceiptViewProps> = ({ order, onDone }) => {
  const [copiedId, setCopiedId] = useState(false);

  const whatsappUrl = useMemo(() => buildOrderWhatsAppUrl(order), [order]);

  const formattedDateTime = useMemo(() => {
    try {
      return new Date(order.timestamp).toLocaleString('en-MY', {
        dateStyle: 'medium',
        timeStyle: 'short',
      });
    } catch {
      return order.timestamp;
    }
  }, [order.timestamp]);

  const handleCopyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(order.id);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2500);
    } catch {
      // Fallback copy if clipboard permissions are restricted
      const input = document.createElement('input');
      input.value = order.id;
      document.body.appendChild(input);
      input.select();
      document.execCommand('copy');
      document.body.removeChild(input);
      setCopiedId(true);
      setTimeout(() => setCopiedId(false), 2500);
    }
  };

  const handlePrintReceipt = () => {
    window.print();
  };

  return (
    <div className="space-y-6" data-testid="order-receipt">
      {/* Printable Receipt Document */}
      <div className="printable-receipt rounded-2xl bg-[#140307] border border-[#D4AF37]/40 p-5 sm:p-7 space-y-6 text-left">
        {/* Receipt Title & Status */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#D4AF37]/25">
          <div>
            <div className="flex items-center gap-2 text-emerald-300 text-xs font-bold uppercase tracking-wider mb-1.5">
              <CheckCircle2 className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span>Order Recorded</span>
            </div>
            <h3 className="font-cinzel text-2xl font-bold text-white print-accent">
              NUZA Fragrance House Receipt
            </h3>
            <p className="text-xs text-[#C5B3A3] mt-1">
              Drop 01 · Official Student Allocation Confirmation
            </p>
          </div>

          <div
            data-testid="receipt-status"
            className="print-surface inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-amber-950/70 border border-amber-500/40 text-xs font-semibold text-amber-200 self-start sm:self-center"
          >
            <Clock className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span>Pending, we&apos;ll confirm your order</span>
          </div>
        </div>

        {/* Core Metadata Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          <div className="print-surface p-3.5 rounded-xl bg-[#1b050b] border border-[#D4AF37]/25">
            <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
              Order ID
            </span>
            <strong
              data-testid="receipt-order-id"
              className="font-mono text-sm font-bold text-[#F6E3B4] block mt-1 lining-nums"
            >
              {order.id}
            </strong>
          </div>

          <div className="print-surface p-3.5 rounded-xl bg-[#1b050b] border border-[#D4AF37]/25">
            <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
              Date &amp; Time
            </span>
            <strong className="text-xs sm:text-sm font-semibold text-white block mt-1 lining-nums">
              {formattedDateTime}
            </strong>
          </div>

          <div className="print-surface p-3.5 rounded-xl bg-[#1b050b] border border-[#D4AF37]/25">
            <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
              Campus Hub
            </span>
            <strong className="text-xs sm:text-sm font-semibold text-white flex items-center gap-1.5 mt-1">
              <MapPin className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{order.pickupStation} (RM 0)</span>
            </strong>
          </div>

          <div className="print-surface p-3.5 rounded-xl bg-[#1b050b] border border-[#D4AF37]/25">
            <span className="text-[10px] uppercase tracking-wider text-[#B8A79A] block">
              Drop 01 Certificate
            </span>
            <strong
              data-testid="receipt-certificate"
              className="text-xs sm:text-sm font-bold text-[#F6E3B4] flex items-center gap-1.5 mt-1 lining-nums"
            >
              <Award className="w-3.5 h-3.5 text-[#D4AF37] shrink-0" aria-hidden="true" />
              <span>{order.certificateRange || 'Assigned at pickup'}</span>
            </strong>
          </div>
        </div>

        {/* Customer Info */}
        <div className="print-surface p-4 rounded-xl bg-[#1b050b] border border-[#D4AF37]/20 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
          <div>
            <span className="text-[#B8A79A] block text-[11px]">Customer Name</span>
            <strong className="text-white font-semibold">{order.studentName}</strong>
          </div>
          <div>
            <span className="text-[#B8A79A] block text-[11px]">WhatsApp Number</span>
            <strong className="text-white font-semibold lining-nums">{order.studentPhone}</strong>
          </div>
          {order.studentEmail && (
            <div>
              <span className="text-[#B8A79A] block text-[11px]">Email</span>
              <strong className="text-white font-semibold">{order.studentEmail}</strong>
            </div>
          )}
          {order.notes && (
            <div className="sm:col-span-3 pt-2 border-t border-[#D4AF37]/15">
              <span className="text-[#B8A79A] block text-[11px]">Pickup Notes</span>
              <span className="text-[#E0D0C2] italic">{order.notes}</span>
            </div>
          )}
        </div>

        {/* Receipt Line Items */}
        <div>
          <h4 className="font-cinzel text-xs font-bold uppercase tracking-widest text-[#F6E3B4] mb-3">
            Order Summary ({order.totalBottles} item{order.totalBottles === 1 ? '' : 's'})
          </h4>
          <ul
            data-testid="receipt-items"
            className="divide-y divide-[#D4AF37]/20 border border-[#D4AF37]/25 rounded-xl bg-[#18040a] print-surface"
          >
            {order.items.map((item, idx) => {
              const lineTotal = item.price * item.quantity;
              if (isCustomOrderItem(item)) {
                return (
                  <li
                    key={`${item.fragranceId}-custom-${idx}`}
                    data-item-type="custom"
                    className="p-3.5 sm:p-4 flex items-start justify-between gap-4"
                  >
                    <div className="min-w-0">
                      <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] block mb-0.5">
                        Custom Blend
                      </span>
                      <strong className="font-cinzel text-sm font-bold text-white block">
                        {item.fullName}
                      </strong>
                      {item.notes && (
                        <p className="text-xs text-[#C5B3A3] italic mt-1">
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

              return (
                <li
                  key={`${item.fragranceId}-${item.size}-${idx}`}
                  data-item-type="standard"
                  className="p-3.5 sm:p-4 flex items-start justify-between gap-4"
                >
                  <div className="min-w-0">
                    <strong className="font-cinzel text-sm font-bold text-white block">
                      {item.fullName}
                    </strong>
                    <span className="text-xs text-[#C5B3A3] block mt-0.5 lining-nums">
                      {item.size} · {item.concentration}% oil concentration · Qty {item.quantity} · {formatRM(item.price)} each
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
                className="p-3.5 sm:p-4 flex items-start justify-between gap-4"
              >
                <div className="min-w-0">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-[#D4AF37] block mb-0.5">
                    Discovery Sample Set Add-On
                  </span>
                  <strong className="font-cinzel text-sm font-bold text-white block lining-nums">
                    {order.sampleSet.perfumes.length} × {order.sampleSet.vialSizeMl}ml Sample Vials ({order.sampleSet.concentration}% Oil)
                  </strong>
                  <span className="text-xs text-[#C5B3A3] block mt-0.5">
                    {order.sampleSet.perfumes.map((p) => p.name).join(', ')}
                  </span>
                </div>
                <strong className="font-cinzel text-sm sm:text-base font-bold text-[#F6E3B4] shrink-0 lining-nums">
                  {formatRM(order.sampleSet.price)}
                </strong>
              </li>
            )}
          </ul>
        </div>

        {/* Totals Footer */}
        <div className="pt-4 border-t border-[#D4AF37]/30 space-y-2 text-sm">
          {(order.discountAmount ?? 0) > 0 && (
            <div className="flex items-center justify-between text-xs text-emerald-300 lining-nums">
              <span>
                VIP Discount{order.discountCode ? ` (${order.discountCode})` : ''}
              </span>
              <span className="font-semibold">-{formatRM(order.discountAmount!)}</span>
            </div>
          )}
          <div className="flex items-center justify-between text-xs text-[#C5B3A3] lining-nums">
            <span>Campus Pickup Fee ({order.pickupStation})</span>
            <span className="text-emerald-300 font-semibold">{formatRM(0)}</span>
          </div>
          <div className="flex items-baseline justify-between pt-2 border-t border-[#D4AF37]/20">
            <span className="font-cinzel text-base font-bold text-white uppercase tracking-wider">
              Grand Total
            </span>
            <strong
              data-testid="receipt-grand-total"
              className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums"
            >
              {formatRM(order.totalPrice)}
            </strong>
          </div>
        </div>
      </div>

      {/* Receipt Actions (hidden when printing) */}
      <div className="no-print grid grid-cols-1 sm:grid-cols-3 gap-3">
        <a
          href={whatsappUrl}
          target="_blank"
          rel="noopener noreferrer"
          data-testid="receipt-whatsapp-link"
          className="btn-gold-primary gold-shimmer min-h-[46px] px-4 py-3 rounded-xl text-xs uppercase tracking-wider font-bold flex items-center justify-center gap-2 cursor-pointer"
        >
          <WhatsAppIcon className="w-4 h-4" />
          <span>Send via WhatsApp</span>
        </a>

        <button
          type="button"
          onClick={handlePrintReceipt}
          data-testid="receipt-print-button"
          className="btn-gold-outline min-h-[46px] px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          <Printer className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
          <span>Print / Save PDF</span>
        </button>

        <button
          type="button"
          onClick={handleCopyOrderId}
          data-testid="receipt-copy-id"
          className="btn-gold-outline min-h-[46px] px-4 py-3 rounded-xl text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer"
        >
          {copiedId ? (
            <>
              <Check className="w-4 h-4 text-emerald-400" aria-hidden="true" />
              <span className="text-emerald-300">Copied {order.id}!</span>
            </>
          ) : (
            <>
              <Copy className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
              <span>Copy Order ID</span>
            </>
          )}
        </button>
      </div>

      <div className="no-print flex justify-center">
        <button
          type="button"
          onClick={onDone}
          className="min-h-[44px] px-6 py-2.5 rounded-xl btn-ghost text-xs uppercase tracking-wider cursor-pointer"
        >
          Done · Return to Store
        </button>
      </div>
    </div>
  );
};
