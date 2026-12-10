import { DROP_CONFIG, WHATSAPP_NUMBER, formatRM, getTierName } from '../config/fragranceConfig';
import {
  FREE_DELIVERY_BADGE_TEXT,
  getDeliveryFeeRM,
  isFreeDeliveryArea,
  isUtmHostelDeliveryArea,
} from '../config/pricing';
import { isCustomOrderItem, type OrderRecord } from './orderTracker';

function buildOrderWhatsAppMessage(order: OrderRecord): string {
  const formattedLines = order.items
    .map((item, idx) => {
      const lineTotal = formatRM(item.price * item.quantity);
      if (isCustomOrderItem(item)) {
        const noteText = item.notes ? ` | Notes: ${item.notes}` : '';
        return `${idx + 1}. ${item.fullName} x${item.quantity}${noteText} — ${lineTotal}`;
      }
      const tierName = item.tierName || getTierName(item.concentration);
      return `${idx + 1}. ${item.fullName} · ${tierName} (${item.size}, ${item.concentration}% oil) x${item.quantity} — ${lineTotal}`;
    })
    .join('\n');

  const sampleLine =
    order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0
      ? `\nDiscovery Sample Set (${order.sampleSet.perfumes.length} x ${order.sampleSet.vialSizeMl}ml · ${getTierName(order.sampleSet.concentration)}, ${order.sampleSet.concentration}% oil): ${order.sampleSet.perfumes.map((p) => p.name).join(', ')} — ${formatRM(order.sampleSet.price)}`
      : '';

  const emailLine = order.studentEmail ? `Email: ${order.studentEmail}\n` : '';
  const notesLine = order.notes ? `Notes: ${order.notes}\n` : '';

  const discountLine =
    (order.discountAmount ?? 0) > 0
      ? `Survey Discount${order.discountCode ? ` (${order.discountCode})` : ''}: -${formatRM(order.discountAmount!)}\n`
      : '';

  const isFreeArea = isFreeDeliveryArea(order.deliveryArea);
  const isHostelArea = isUtmHostelDeliveryArea(order.deliveryArea);
  const deliveryFee = getDeliveryFeeRM(order.deliveryArea);
  const hostelDetail =
    isHostelArea && order.collegeHostel && order.collegeHostel !== 'Campus Hub' && order.collegeHostel !== 'UTM Hostels'
      ? ` (${order.collegeHostel})`
      : '';
  const fulfillmentLine = isFreeArea
    ? `Delivery Area: ${order.deliveryArea} (${FREE_DELIVERY_BADGE_TEXT})\n`
    : isHostelArea
      ? `Delivery Area: UTM Hostels${hostelDetail} (${formatRM(deliveryFee)} delivery)\n`
      : `Campus Hub: ${order.pickupStation} (RM 0 pickup)\n`;
  const feeLine = isFreeArea
    ? `${FREE_DELIVERY_BADGE_TEXT}\n`
    : isHostelArea
      ? `Delivery Fee: ${formatRM(deliveryFee)}\n`
      : 'Pickup Fee: RM 0\n';
  const closingLine = isFreeArea
    ? `Please confirm my order for free delivery at ${order.deliveryArea}. Thank you!`
    : isHostelArea
      ? `Please confirm my order for UTM Hostels delivery${hostelDetail}. Thank you!`
      : `Please confirm my order for pickup at ${order.pickupStation}. Thank you!`;

  return (
    `Hi NUZA Fragrance House!\n\n` +
    `Order ID: ${order.id}\n` +
    `Status: Pending, we'll confirm your order\n` +
    `Batch: ${DROP_CONFIG.dropNumber} (${DROP_CONFIG.editionLabel})\n\n` +
    `Name: ${order.studentName}\n` +
    `Phone: ${order.studentPhone}\n` +
    `${emailLine}` +
    `${fulfillmentLine}` +
    `${notesLine}\n` +
    `Order Items:\n${formattedLines}${sampleLine}\n\n` +
    `${discountLine}` +
    `${feeLine}` +
    `Grand Total: ${formatRM(order.totalPrice)}\n\n` +
    `${closingLine}`
  );
}

export function buildOrderWhatsAppUrl(order: OrderRecord): string {
  const message = buildOrderWhatsAppMessage(order);
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}
