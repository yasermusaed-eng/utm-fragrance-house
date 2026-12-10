import {
  OIL_CONCENTRATION,
  DROP_CONFIG,
  DROP_CLAIMED_BOTTLES,
  MIN_BUDGET,
  clampConcentration,
  type ValidConcentration,
  SAMPLE_SET_OIL_CONCENTRATION,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_VIAL_SIZE_ML,
  formatRM,
  getCatalogPrice,
  getTierName,
} from '../config/fragranceConfig';
import {
  DEFAULT_COST_SETTINGS,
  INITIAL_BOTTLE_STOCK_BY_SIZE,
  calculateUnitCostRM,
  doesStatusReserveStock,
  getDeliveryFeeRM,
  getDeliveryStatusLabel,
  isFreeDeliveryArea,
  normalizeDeliveryArea,
  normalizeOrderStatus,
  type CostSettings,
  type DeliveryAreaOption,
  type OrderStatus,
} from '../config/pricing';
import {
  checkCustomBlend50mlShortfall,
  computeStockBySize,
  type StockBySizeSnapshot,
} from './profitAnalytics';
import { type BottleSize } from '../data/fragrances';
import type { CartLineItem } from '../types/cart';
import { ORDERS_UPDATED_EVENT } from './orderSummaryLite';
import {
  buildCreateOrderPayload,
  enqueuePendingRetryOrder,
  generateClientRequestId,
  getPendingRetryQueue,
  isSheetsConfigured,
  postOrderToSheets,
  removePendingRetryOrder,
} from './sheetsApi';

export { ORDERS_UPDATED_EVENT };

function emitOrdersUpdated() {
  if (typeof window !== 'undefined') {
    window.dispatchEvent(new CustomEvent(ORDERS_UPDATED_EVENT));
  }
}

export interface StandardOrderItem {
  type?: 'standard';
  fragranceId: string;
  fragranceName: string;
  fullName: string;
  brand: string;
  size: BottleSize;
  tierName?: string;
  concentration: ValidConcentration;
  price: number;
  unitCost?: number;
  quantity: number;
}

export interface CustomOrderItem {
  type: 'custom';
  fragranceId: string;
  fragranceName: string;
  fullName: string;
  brand: string;
  budget: number;
  notes?: string;
  price: number;
  quantity: number;
  /** Internal-only manual preparation fields — never rendered to customers */
  oilPercent: null;
  volume: null;
  /** Founder-only cost fields saved from Dashboard / Sheet OrderItems tab (never rendered to customers) */
  actualMl?: number | null;
  actualOilPercent?: number | null;
  unitCost?: number | null;
}

export type OrderItem = StandardOrderItem | CustomOrderItem;

export function isCustomOrderItem(item: OrderItem): item is CustomOrderItem {
  return item.type === 'custom';
}

export function cartItemToOrderItem(item: CartLineItem): OrderItem {
  if (item.type === 'custom') {
    return {
      type: 'custom',
      fragranceId: item.productId,
      fragranceName: item.perfumeName,
      fullName: `Custom Budget Blend: ${item.perfumeName} | ${formatRM(item.budget)}`,
      brand: 'NUZA Bespoke',
      budget: item.budget,
      notes: item.notes,
      price: item.unitPrice,
      quantity: item.quantity,
      oilPercent: null,
      volume: null,
    };
  }

  return {
    type: 'standard',
    fragranceId: item.productId,
    fragranceName: item.name,
    fullName: item.name,
    brand: item.house,
    size: item.size,
    tierName: getTierName(clampConcentration(item.oilPercent)),
    concentration: clampConcentration(item.oilPercent),
    price: item.unitPrice,
    quantity: item.quantity,
  };
}

export interface StoredSampleSet {
  enabled: boolean;
  perfumes: {
    id: string;
    name: string;
    brand: string;
  }[];
  price: number;
  concentration: ValidConcentration;
  vialSizeMl: number;
}

export interface OrderRecord {
  id: string;
  timestamp: string;
  studentName: string;
  studentPhone: string;
  studentEmail?: string;
  collegeHostel: string;
  items: OrderItem[];
  sampleSet?: StoredSampleSet;
  totalBottles: number;
  originalPrice: number;
  discountCode?: string;
  discountAmount?: number;
  totalPrice: number;
  pickupStation: string;
  deliveryArea?: DeliveryAreaOption;
  deliveryFee?: number;
  deliveryFree?: boolean;
  deliveryStatus?: string;
  notes: string;
  certificateRange?: string;
  oilConsumedMl: number;
  alcoholConsumedMl: number;
  status: OrderStatus;
  localId?: string;
  clientRequestId?: string;
  syncState?: 'synced' | 'pending_retry' | 'local_only';
  syncError?: string;
  extraOrderCost?: number;
  rejectedByStock?: boolean;
  stockRejected?: boolean;
  voucherRejected?: boolean;
  rejectionMessage?: string;
  serverStockBySize?: StockBySizeSnapshot;
}

export interface LabInventoryStock {
  initialBottles: number;
  initialBottles30ml?: number;
  initialBottles50ml?: number;
  initialAlcoholMl: number;
  initialOilMl: number;
  initialAtomizers: number;
}

const PRIMARY_STORAGE_KEY = 'nuza_fragrance_orders';
const LEGACY_STORAGE_KEY = 'utm_fragrance_orders';
const BACKUP_STORAGE_KEY = 'nuza_orders_vault_backup';

const STOCK_STORAGE_KEY = 'nuza_lab_initial_stock';
const LEGACY_STOCK_STORAGE_KEY = 'utm_lab_initial_stock';
const DEFAULT_BATCH_CAPACITY = INITIAL_BOTTLE_STOCK_BY_SIZE.totalBottles;

// Initial lab stock: 50 x 30ml + 50 x 50ml = 100 bottles, 100 silver atomizers, 11L oil & alcohol
export const DEFAULT_LAB_STOCK: LabInventoryStock = {
  initialBottles: INITIAL_BOTTLE_STOCK_BY_SIZE.totalBottles,
  initialBottles30ml: INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'],
  initialBottles50ml: INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'],
  initialAlcoholMl: 11000,
  initialOilMl: 11000,
  initialAtomizers: INITIAL_BOTTLE_STOCK_BY_SIZE.silverAtomizers,
};

export function getLabStock(): LabInventoryStock {
  try {
    const raw =
      localStorage.getItem(STOCK_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_LAB_STOCK;
    const parsed = JSON.parse(raw);
    const stock30 =
      typeof parsed.initialBottles30ml === 'number'
        ? Math.max(0, Math.round(parsed.initialBottles30ml))
        : INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'];
    const stock50 =
      typeof parsed.initialBottles50ml === 'number'
        ? Math.max(0, Math.round(parsed.initialBottles50ml))
        : INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'];
    const mergedAtomizers =
      typeof parsed.initialBottles30ml === 'number' || typeof parsed.initialBottles50ml === 'number'
        ? Math.max(0, Math.round(parsed.initialAtomizers || stock30 + stock50))
        : INITIAL_BOTTLE_STOCK_BY_SIZE.silverAtomizers;

    // Automatically upgrade legacy stock defaults while preserving custom founder adjustments
    return {
      ...DEFAULT_LAB_STOCK,
      ...parsed,
      initialBottles30ml: stock30,
      initialBottles50ml: stock50,
      initialBottles: stock30 + stock50,
      initialAtomizers: mergedAtomizers,
      initialAlcoholMl:
        !parsed.initialAlcoholMl || parsed.initialAlcoholMl < 10000 ? 11000 : parsed.initialAlcoholMl,
      initialOilMl:
        !parsed.initialOilMl || parsed.initialOilMl < 10000 ? 11000 : parsed.initialOilMl,
    };
  } catch {
    return DEFAULT_LAB_STOCK;
  }
}

export function saveLabStock(stock: LabInventoryStock) {
  const s30 = Math.max(
    0,
    Math.round(stock.initialBottles30ml ?? INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'])
  );
  const s50 = Math.max(
    0,
    Math.round(stock.initialBottles50ml ?? INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'])
  );
  const sanitizedStock: LabInventoryStock = {
    initialBottles30ml: s30,
    initialBottles50ml: s50,
    initialBottles: s30 + s50,
    initialAlcoholMl: Math.max(0, Number(stock.initialAlcoholMl || 0)),
    initialOilMl: Math.max(0, Number(stock.initialOilMl || 0)),
    initialAtomizers: Math.max(0, Math.round(stock.initialAtomizers || 0)),
  };
  try {
    localStorage.setItem(STOCK_STORAGE_KEY, JSON.stringify(sanitizedStock));
    localStorage.setItem(LEGACY_STOCK_STORAGE_KEY, JSON.stringify(sanitizedStock));
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to save lab stock to localStorage', err);
  }
}

// Retrieve stored orders with triple-redundant resilience (primary, legacy, and vault backup)
export function getStoredOrders(): OrderRecord[] {
  try {
    let raw = localStorage.getItem(PRIMARY_STORAGE_KEY);
    if (!raw) {
      raw = localStorage.getItem(LEGACY_STORAGE_KEY);
    }
    if (!raw) {
      raw = localStorage.getItem(BACKUP_STORAGE_KEY);
    }
    if (!raw) return [];

    const parsed: OrderRecord[] = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const sanitized: OrderRecord[] = parsed
      .map((order) => {
        if (!order || typeof order !== 'object') return null;

        const updatedItems = (order.items || []).map((item) => {
          if (!item || typeof item !== 'object') return item;
          if (isCustomOrderItem(item)) {
            return {
              ...item,
              type: 'custom' as const,
              oilPercent: item.oilPercent ?? null,
              volume: item.volume ?? null,
            };
          }

          const legacySize = item.size as string;
          const normalizedSize: BottleSize = legacySize === '30ml' ? '30ml' : '50ml';
          const rawConc = item.concentration;
          const normalizedConc: ValidConcentration = rawConc === 50 ? 50 : 30;
          const expectedTier = getTierName(normalizedConc);
          const needsConcFix = rawConc !== 30 && rawConc !== 50;
          const needsSizeFix = legacySize !== normalizedSize;
          const needsTierFix = item.tierName !== expectedTier;

          if (needsConcFix || needsSizeFix || needsTierFix) {
            return {
              ...item,
              size: normalizedSize,
              tierName: expectedTier,
              concentration: normalizedConc,
            };
          }
          return item;
        }).filter(Boolean);

        let updatedSampleSet = order.sampleSet;
        if (
          updatedSampleSet &&
          updatedSampleSet.concentration !== 30 &&
          updatedSampleSet.concentration !== 50
        ) {
          updatedSampleSet = {
            ...updatedSampleSet,
            concentration: clampConcentration(updatedSampleSet.concentration),
          };
        }

        return {
          ...order,
          status: normalizeOrderStatus(order.status),
          items: updatedItems,
          sampleSet: updatedSampleSet,
        } as OrderRecord;
      })
      .filter((o): o is OrderRecord => o !== null);

    // Synchronize across all persistence keys so code edits never drop orders
    try {
      const serialized = JSON.stringify(sanitized);
      localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
      localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
      localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    } catch {
      // quota or private mode safeguard
    }

    return sanitized;
  } catch (err) {
    console.warn('Error reading stored orders, checking vault backup', err);
    try {
      const backupRaw = localStorage.getItem(BACKUP_STORAGE_KEY);
      if (backupRaw) {
        const backupParsed = JSON.parse(backupRaw);
        if (Array.isArray(backupParsed) && backupParsed.length > 0) {
          return backupParsed;
        }
      }
    } catch {
      // ignore
    }
    return [];
  }
}

export function clearStoredOrders() {
  try {
    localStorage.removeItem(PRIMARY_STORAGE_KEY);
    localStorage.removeItem(LEGACY_STORAGE_KEY);
    localStorage.removeItem(BACKUP_STORAGE_KEY);
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to clear stored orders', err);
  }
}

export function saveMultiItemOrder(order: {
  studentName: string;
  studentPhone: string;
  studentEmail?: string;
  collegeHostel?: string;
  items: OrderItem[];
  sampleSet?: StoredSampleSet;
  originalPrice?: number;
  discountCode?: string;
  discountAmount?: number;
  totalPrice: number;
  pickupStation: string;
  deliveryArea?: DeliveryAreaOption;
  notes: string;
}): OrderRecord {
  const orders = getStoredOrders();
  const activeBottlesBefore = orders
    .filter(o => o.status !== 'Ghosted')
    .reduce((sum, o) => sum + (o.totalBottles ?? 1), 0);

  let totalOilConsumed = 0;
  let totalAlcoholConsumed = 0;
  let totalBottles = 0;
  let authoritativeSubtotal = 0;

  // Validate product prices from src/config/pricing.ts for standard bottles; preserve manual null spec for custom lines
  const validatedItems: OrderItem[] = order.items.map(item => {
    const safeQuantity = Math.max(1, Math.round(item.quantity));

    if (isCustomOrderItem(item)) {
      const safeBudget = Math.max(
        MIN_BUDGET,
        Math.round(Number(item.budget ?? item.price) || MIN_BUDGET)
      );
      totalBottles += safeQuantity;
      authoritativeSubtotal += safeBudget * safeQuantity;

      return {
        type: 'custom',
        fragranceId: item.fragranceId,
        fragranceName: item.fragranceName,
        fullName: item.fullName || `Custom Budget Blend: ${item.fragranceName} | ${formatRM(safeBudget)}`,
        brand: item.brand || 'NUZA Bespoke',
        budget: safeBudget,
        notes: item.notes?.trim() || undefined,
        price: safeBudget,
        quantity: safeQuantity,
        oilPercent: null,
        volume: null,
      };
    }

    const safeSize: BottleSize = item.size === '30ml' ? '30ml' : '50ml';
    const sizeMl = parseInt(safeSize, 10);
    const conc = clampConcentration(item.concentration);
    const tierName = getTierName(conc);
    const authoritativeUnitPrice = getCatalogPrice(item.fragranceId, safeSize, conc);

    const oilPerBottle = (sizeMl * conc) / 100;
    const alcoholPerBottle = (sizeMl * (100 - conc)) / 100;

    totalOilConsumed += oilPerBottle * safeQuantity;
    totalAlcoholConsumed += alcoholPerBottle * safeQuantity;
    totalBottles += safeQuantity;
    authoritativeSubtotal += authoritativeUnitPrice * safeQuantity;

    return {
      ...item,
      type: 'standard',
      size: safeSize,
      tierName,
      price: authoritativeUnitPrice,
      quantity: safeQuantity,
      concentration: conc
    };
  });

  // Include sample set volumetric oil/alcohol if present
  let validatedSampleSet = order.sampleSet;
  if (validatedSampleSet && validatedSampleSet.enabled && validatedSampleSet.perfumes.length > 0) {
    const sampleVialsCount = validatedSampleSet.perfumes.length;
    const sampleVialMl = validatedSampleSet.vialSizeMl || SAMPLE_SET_VIAL_SIZE_ML;
    const sampleConc = clampConcentration(validatedSampleSet.concentration || SAMPLE_SET_OIL_CONCENTRATION);
    const sampleOil = (sampleVialsCount * sampleVialMl * sampleConc) / 100;
    const sampleAlcohol = (sampleVialsCount * sampleVialMl * (100 - sampleConc)) / 100;

    validatedSampleSet = {
      ...validatedSampleSet,
      price: SAMPLE_SET_PRICE,
      concentration: sampleConc,
      vialSizeMl: sampleVialMl,
    };

    totalOilConsumed += sampleOil;
    totalAlcoholConsumed += sampleAlcohol;
    authoritativeSubtotal += SAMPLE_SET_PRICE;
  }

  const safeDiscountAmount = Math.max(0, Math.min(authoritativeSubtotal, order.discountAmount || 0));
  const resolvedDeliveryArea = normalizeDeliveryArea(order.deliveryArea);
  const deliveryFee = getDeliveryFeeRM(resolvedDeliveryArea);
  const deliveryFree = isFreeDeliveryArea(resolvedDeliveryArea);
  const deliveryStatus = getDeliveryStatusLabel(resolvedDeliveryArea);
  const safeFinalTotal = Math.max(0, authoritativeSubtotal - safeDiscountAmount) + deliveryFee;

  const claimedBefore = DROP_CLAIMED_BOTTLES + activeBottlesBefore;
  const startSerial = Math.min(DROP_CONFIG.maxBottles, claimedBefore + 1);
  const endSerial = Math.min(DROP_CONFIG.maxBottles, claimedBefore + Math.max(1, totalBottles));
  const certificateRange =
    totalBottles <= 1 || startSerial === endSerial
      ? `#${String(startSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles}`
      : `#${String(startSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles} – #${String(endSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles}`;

  const clientRequestId = generateClientRequestId();
  const localId = `NUZA-D01-${String(orders.length + 1).padStart(4, '0')}`;

  const newOrder: OrderRecord = {
    id: localId,
    localId,
    clientRequestId,
    syncState: isSheetsConfigured() ? 'pending_retry' : 'local_only',
    timestamp: new Date().toISOString(),
    studentName: order.studentName,
    studentPhone: order.studentPhone,
    studentEmail: order.studentEmail?.trim() || undefined,
    collegeHostel: order.collegeHostel || 'Campus Hub',
    items: validatedItems,
    sampleSet: validatedSampleSet,
    totalBottles,
    originalPrice: authoritativeSubtotal,
    discountCode: order.discountCode,
    discountAmount: safeDiscountAmount,
    totalPrice: safeFinalTotal,
    pickupStation: order.pickupStation,
    deliveryArea: resolvedDeliveryArea,
    deliveryFee,
    deliveryFree,
    ...(deliveryFee > 0 || deliveryFree ? { deliveryStatus } : {}),
    notes: order.notes,
    certificateRange,
    oilConsumedMl: Number(totalOilConsumed.toFixed(1)),
    alcoholConsumedMl: Number(totalAlcoholConsumed.toFixed(1)),
    status: 'Awaiting payment' as OrderStatus,
  };

  orders.unshift(newOrder);
  try {
    const serialized = JSON.stringify(orders);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to save order to localStorage', err);
    emitOrdersUpdated();
  }

  return newOrder;
}

export function updateOrderStatus(orderId: string, status: OrderStatus) {
  const normalized = normalizeOrderStatus(status);
  const orders = getStoredOrders();
  const updated = orders.map(o =>
    o.id === orderId || o.localId === orderId ? { ...o, status: normalized } : o
  );
  try {
    const serialized = JSON.stringify(updated);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to update order status', err);
  }
  return updated;
}

export function updateCustomItemCostLocal(
  orderId: string,
  itemIndex: number,
  actualMl: number,
  actualOilPercent: number,
  force = false,
  costSettings: CostSettings = DEFAULT_COST_SETTINGS
): {
  ok: boolean;
  warning?: string;
  shortfall50ml?: boolean;
  orders?: OrderRecord[];
} {
  if (!Number.isFinite(actualMl) || actualMl <= 0) {
    return { ok: false, warning: 'Volume (ml) must be greater than 0.' };
  }
  if (!Number.isFinite(actualOilPercent) || actualOilPercent < 0 || actualOilPercent > 100) {
    return { ok: false, warning: 'Oil % must be between 0 and 100.' };
  }

  const orders = getStoredOrders();
  const labStock = getLabStock();
  if (!force) {
    const shortfall = checkCustomBlend50mlShortfall(
      orders,
      labStock,
      orderId,
      itemIndex,
      actualMl
    );
    if (shortfall.hasShortfall) {
      return {
        ok: false,
        shortfall50ml: true,
        warning: shortfall.warning || 'No 50ml bottle left for this blend',
      };
    }
  }

  const unitCost = calculateUnitCostRM(actualMl, actualOilPercent, costSettings);
  const updated = orders.map((o) => {
    if (o.id !== orderId && o.localId !== orderId) return o;
    const nextItems = (o.items || []).map((item, idx) => {
      if (idx !== itemIndex || item.type !== 'custom') return item;
      return {
        ...item,
        actualMl,
        actualOilPercent,
        unitCost,
      };
    });
    return { ...o, items: nextItems };
  });

  try {
    const serialized = JSON.stringify(updated);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to save custom blend cost locally', err);
  }
  return { ok: true, orders: updated };
}

export function removeStoredOrderById(targetId: string): void {
  const orders = getStoredOrders();
  const next = orders.filter(
    (o) => o.id !== targetId && o.localId !== targetId && o.clientRequestId !== targetId
  );
  if (next.length === orders.length) return;
  try {
    const serialized = JSON.stringify(next);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    emitOrdersUpdated();
  } catch {
    // ignore
  }
}

export function markOrderSynced(
  targetId: string,
  serverData: { orderId: string; certificateRange?: string; status?: OrderRecord['status'] }
): OrderRecord | null {
  const orders = getStoredOrders();
  let matchedOrder: OrderRecord | null = null;
  const updated = orders.map((o) => {
    if (o.id === targetId || o.localId === targetId || o.clientRequestId === targetId) {
      matchedOrder = {
        ...o,
        id: serverData.orderId || o.id,
        certificateRange: serverData.certificateRange || o.certificateRange,
        status: serverData.status || o.status,
        syncState: 'synced',
        syncError: undefined,
      };
      return matchedOrder;
    }
    return o;
  });

  if (matchedOrder) {
    try {
      const serialized = JSON.stringify(updated);
      localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
      localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
      localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    } catch {
      // ignore
    }
    emitOrdersUpdated();
  }
  return matchedOrder;
}

export function markOrderSyncFailed(targetId: string, errorMessage: string): void {
  const orders = getStoredOrders();
  const updated = orders.map((o) => {
    if (o.id === targetId || o.localId === targetId || o.clientRequestId === targetId) {
      return {
        ...o,
        syncState: 'pending_retry' as const,
        syncError: errorMessage,
      };
    }
    return o;
  });
  try {
    const serialized = JSON.stringify(updated);
    localStorage.setItem(PRIMARY_STORAGE_KEY, serialized);
    localStorage.setItem(LEGACY_STORAGE_KEY, serialized);
    localStorage.setItem(BACKUP_STORAGE_KEY, serialized);
    emitOrdersUpdated();
  } catch {
    // ignore
  }
}

export function getStoredOrderByIdOrClientId(idOrClientId: string): OrderRecord | null {
  const orders = getStoredOrders();
  return (
    orders.find(
      (o) =>
        o.id === idOrClientId ||
        o.localId === idOrClientId ||
        o.clientRequestId === idOrClientId
    ) || null
  );
}

let retryInFlight = false;
let retryTimerId: ReturnType<typeof setTimeout> | null = null;

function scheduleRetryAttempt(delayMs: number) {
  if (typeof window === 'undefined' || retryTimerId) return;
  retryTimerId = setTimeout(() => {
    retryTimerId = null;
    void flushPendingOrderRetries();
  }, delayMs);
}

export async function submitOrderWithResilientSync(
  order: OrderRecord,
  websiteHp = ''
): Promise<OrderRecord> {
  if (!isSheetsConfigured() || websiteHp.trim()) {
    return order;
  }

  const clientRequestId = order.clientRequestId || generateClientRequestId();
  const payload = buildCreateOrderPayload(order, clientRequestId, websiteHp);
  const res = await postOrderToSheets(payload);

  if (res.ok && res.orderId) {
    removePendingRetryOrder(clientRequestId);
    const updated = markOrderSynced(order.localId || order.id, {
      orderId: res.orderId,
      certificateRange: res.certificateRange,
      status: res.status,
    });
    return updated || { ...order, id: res.orderId, syncState: 'synced' };
  }

  if (!res.ok && res.stockError) {
    removePendingRetryOrder(clientRequestId);
    removeStoredOrderById(order.localId || order.id);
    return {
      ...order,
      stockRejected: true,
      rejectionMessage: res.error || 'Selected bottle size has run out.',
      serverStockBySize: res.stockBySize,
    };
  }

  if (!res.ok && res.voucherError) {
    removePendingRetryOrder(clientRequestId);
    removeStoredOrderById(order.localId || order.id);
    return {
      ...order,
      voucherRejected: true,
      rejectionMessage: res.error || 'This code has already been used',
    };
  }

  const errMsg = res.error || 'Could not reach Google Sheets.';
  enqueuePendingRetryOrder(payload);
  markOrderSyncFailed(order.localId || order.id, errMsg);
  scheduleRetryAttempt(8000);
  return (
    getStoredOrderByIdOrClientId(order.localId || order.id) || {
      ...order,
      syncState: 'pending_retry',
      syncError: errMsg,
    }
  );
}

export async function flushPendingOrderRetries(): Promise<number> {
  if (!isSheetsConfigured() || retryInFlight) return 0;
  const queue = getPendingRetryQueue();
  if (queue.length === 0) return 0;

  retryInFlight = true;
  let syncedCount = 0;
  try {
    for (const payload of queue) {
      const res = await postOrderToSheets(payload);
      if (res.ok && res.orderId) {
        syncedCount += 1;
        removePendingRetryOrder(payload.clientRequestId);
        markOrderSynced(payload.localOrderId || payload.clientRequestId, {
          orderId: res.orderId,
          certificateRange: res.certificateRange,
          status: res.status,
        });
      }
    }
    if (getPendingRetryQueue().length > 0) {
      scheduleRetryAttempt(20000);
    }
  } finally {
    retryInFlight = false;
  }
  return syncedCount;
}

export function exportStoredOrdersAsJson(
  overrideOrders?: OrderRecord[],
  overrideLabStock?: LabInventoryStock,
  sourceLabel = 'browser_localStorage'
): string {
  const orders = overrideOrders ?? getStoredOrders();
  const labStock = overrideLabStock ?? getLabStock();
  return JSON.stringify(
    {
      exportedAt: new Date().toISOString(),
      source: sourceLabel,
      orderCount: orders.length,
      labStock,
      orders,
    },
    null,
    2
  );
}

export function downloadOrdersBackupJson(
  overrideOrders?: OrderRecord[],
  overrideLabStock?: LabInventoryStock,
  sourceLabel?: string
): number {
  const orders = overrideOrders ?? getStoredOrders();
  const jsonText = exportStoredOrdersAsJson(orders, overrideLabStock, sourceLabel);
  const blob = new Blob([jsonText], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute(
    'download',
    `NUZA_Orders_Backup_${new Date().toISOString().slice(0, 10)}.json`
  );
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
  return orders.length;
}

export function computeOperationsSummary(
  orders: OrderRecord[],
  labStock: LabInventoryStock,
  extraCostPerOrderDefault = 0,
  costSettings: CostSettings = DEFAULT_COST_SETTINGS
) {

  // Filter out ghosted/cancelled orders from actual capacity count
  const activeOrders = orders.filter(o => doesStatusReserveStock(o.status));
  const stockBySize = computeStockBySize(orders, labStock);
  const totalBottlesSold = activeOrders.reduce((sum, o) => sum + (o.totalBottles ?? 1), 0);
  const totalSampleSetsSold = activeOrders.reduce((sum, o) => sum + (o.sampleSet?.enabled ? 1 : 0), 0);
  const totalSampleVialsUsed = activeOrders.reduce(
    (sum, o) => sum + (o.sampleSet?.enabled ? o.sampleSet.perfumes.length : 0),
    0
  );
  const totalGrossRevenue = activeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const totalOilUsedMl = Number(activeOrders.reduce((sum, o) => sum + o.oilConsumedMl, 0).toFixed(1));
  const totalAlcoholUsedMl = Number(activeOrders.reduce((sum, o) => sum + o.alcoholConsumedMl, 0).toFixed(1));

  // Exact catalog unit costs from src/config/pricing.ts (zero guesswork on Custom Budget Blend oil%/ml)
  let totalStandardCost = 0;
  let totalStandardRevenueBeforeDiscount = 0;
  let standardBottlesCount = 0;
  let customBottlesCount = 0;
  let customGrossRevenue = 0;
  let totalStandardDiscounts = 0;

  activeOrders.forEach((o) => {
    let orderStdRev = 0;
    if (o.items) {
      o.items.forEach((item) => {
        if (isCustomOrderItem(item)) {
          customBottlesCount += item.quantity;
          customGrossRevenue += item.price * item.quantity;
          return;
        }
        const sizeMl = parseInt(item.size, 10);
        const conc = item.concentration || OIL_CONCENTRATION;
        const lineUnitCost =
          typeof item.unitCost === 'number' && Number.isFinite(item.unitCost)
            ? item.unitCost
            : calculateUnitCostRM(sizeMl, conc, costSettings);
        totalStandardCost += lineUnitCost * item.quantity;
        const lineRev = item.price * item.quantity;
        orderStdRev += lineRev;
        totalStandardRevenueBeforeDiscount += lineRev;
        standardBottlesCount += item.quantity;
      });
    }
    totalStandardCost += o.extraOrderCost ?? extraCostPerOrderDefault;
    const orderDiscount = o.discountAmount || 0;
    const orderOrig = o.originalPrice || orderStdRev;
    if (orderDiscount > 0 && orderOrig > 0 && orderStdRev > 0) {
      totalStandardDiscounts += orderDiscount * (orderStdRev / orderOrig);
    }
  });

  totalStandardCost = Number(totalStandardCost.toFixed(2));
  const totalStandardNetRevenue = Math.max(0, totalStandardRevenueBeforeDiscount - totalStandardDiscounts);
  const estimatedNetProfit = Number((totalStandardNetRevenue - totalStandardCost).toFixed(2));

  const remainingBottles = Math.max(0, labStock.initialBottles - totalBottlesSold);
  const remainingAlcoholMl = Math.max(0, Number((labStock.initialAlcoholMl - totalAlcoholUsedMl).toFixed(1)));
  const remainingOilMl = Math.max(0, Number((labStock.initialOilMl - totalOilUsedMl).toFixed(1)));
  const remainingAtomizers = Math.max(0, labStock.initialAtomizers - totalBottlesSold);

  const oilBreakdown: Record<string, number> = {};
  activeOrders.forEach(o => {
    if (o.items) {
      o.items.forEach(item => {
        if (isCustomOrderItem(item)) return;
        const sizeMl = parseInt(item.size, 10);
        const conc = item.concentration || OIL_CONCENTRATION;
        const oilMl = (sizeMl * conc * item.quantity) / 100;
        const key = `${item.fullName || item.fragranceName} · ${getTierName(conc)}`;
        oilBreakdown[key] = Number(((oilBreakdown[key] || 0) + oilMl).toFixed(1));
      });
    }
    if (o.sampleSet?.enabled && o.sampleSet.perfumes.length > 0) {
      const sampleVialMl = o.sampleSet.vialSizeMl || SAMPLE_SET_VIAL_SIZE_ML;
      const sampleConc = o.sampleSet.concentration || SAMPLE_SET_OIL_CONCENTRATION;
      const oilPerSample = (sampleVialMl * sampleConc) / 100;
      o.sampleSet.perfumes.forEach(p => {
        const key = p.name;
        oilBreakdown[key] = Number(((oilBreakdown[key] || 0) + oilPerSample).toFixed(1));
      });
    }
  });

  const remainingDrop01Slots = Math.max(
    0,
    DROP_CONFIG.maxBottles - (DROP_CLAIMED_BOTTLES + totalBottlesSold)
  );

  return {
    totalOrders: orders.length,
    activeOrdersCount: activeOrders.length,
    totalBottlesSold,
    totalSampleSetsSold,
    totalSampleVialsUsed,
    batchCapacity: labStock.initialBottles || DEFAULT_BATCH_CAPACITY,
    remainingDrop01Bottles: remainingDrop01Slots,
    totalGrossRevenue,
    totalStandardCost,
    standardBottlesCount,
    customBottlesCount,
    customGrossRevenue,
    estimatedNetProfit,
    totalOilUsedMl,
    totalAlcoholUsedMl,
    labStock,
    stockBySize,
    remainingBottles,
    remainingAlcoholMl,
    remainingOilMl,
    remainingAtomizers,
    oilBreakdown,
  };
}

export function getOperationsSummary() {
  return computeOperationsSummary(getStoredOrders(), getLabStock());
}
