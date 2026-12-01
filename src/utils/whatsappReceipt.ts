import { DROP_CONFIG, WHATSAPP_NUMBER, formatRM } from '../config/fragranceConfig';
import { isCustomOrderItem, type OrderRecord } from './orderTracker';

export function buildOrderWhatsAppMessage(order: OrderRecord): string {
  const formattedLines = order.items
    .map((item, idx) => {
      const lineTotal = formatRM(item.price * item.quantity);
      if (isCustomOrderItem(item)) {
        const noteText = item.notes ? ` | Notes: ${item.notes}` : '';
        return `${idx + 1}. ${item.fullName} x${item.quantity}${noteText} — ${lineTotal}`;
      }
      return `${idx + 1}. ${item.fullName} (${item.size}, ${item.concentration}% oil concentration) x${item.quantity} — ${lineTotal}`;
    })
    .join('\n');

  const sampleLine =
    order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0
      ? `\nDiscovery Sample Set (${order.sampleSet.perfumes.length} x ${order.sampleSet.vialSizeMl}ml, ${order.sampleSet.concentration}% oil): ${order.sampleSet.perfumes.map((p) => p.name).join(', ')} — ${formatRM(order.sampleSet.price)}`
      : '';

  const certificateLine = order.certificateRange
    ? `Drop 01 Numbered Certificate: ${order.certificateRange}\n`
    : '';
  const emailLine = order.studentEmail ? `Email: ${order.studentEmail}\n` : '';
  const notesLine = order.notes ? `Pickup Notes: ${order.notes}\n` : '';

  const discountLine =
    (order.discountAmount ?? 0) > 0
      ? `VIP Voucher${order.discountCode ? ` (${order.discountCode})` : ''}: -${formatRM(order.discountAmount!)}\n`
      : '';

  return (
    `Hi NUZA Fragrance House!\n\n` +
    `Order ID: ${order.id}\n` +
    `Status: Pending, we'll confirm your order\n` +
    `Batch: ${DROP_CONFIG.dropNumber} (${DROP_CONFIG.editionLabel})\n` +
    `${certificateLine}\n` +
    `Name: ${order.studentName}\n` +
    `Phone: ${order.studentPhone}\n` +
    `${emailLine}` +
    `Campus Hub: ${order.pickupStation} (RM 0 pickup)\n` +
    `${notesLine}\n` +
    `Order Items:\n${formattedLines}${sampleLine}\n\n` +
    `${discountLine}` +
    `Pickup Fee: RM 0\n` +
    `Grand Total: ${formatRM(order.totalPrice)}\n\n` +
    `Please confirm my order for pickup at ${order.pickupStation}. Thank you!`
  );
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
