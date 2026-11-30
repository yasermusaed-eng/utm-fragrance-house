import {
  OIL_CONCENTRATION,
  DROP_CONFIG,
  DROP_CLAIMED_BOTTLES,
  MAX_BUDGET,
  MIN_BUDGET,
  NET_MARGIN_RATIO,
  clampConcentration,
  type ValidConcentration,
  SAMPLE_SET_OIL_CONCENTRATION,
  SAMPLE_SET_PRICE,
  SAMPLE_SET_VIAL_SIZE_ML,
  formatRM,
  getProductPriceWithConcentration,
} from '../config/fragranceConfig';
import {
  getProductById,
  getProductPrice,
  MIN_BOTTLE_PRICE,
  type BottleSize
} from '../data/fragrances';
import type { CartLineItem } from '../types/cart';

export const ORDERS_UPDATED_EVENT = 'utm-orders-updated';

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
  concentration: ValidConcentration;
  price: number;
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
  notes: string;
  certificateRange?: string;
  oilConsumedMl: number;
  alcoholConsumedMl: number;
  status: 'Pending' | 'Compounded' | 'Collected' | 'Ghosted';
}

export interface LabInventoryStock {
  initialBottles: number;
  initialAlcoholMl: number;
  initialOilMl: number;
  initialAtomizers: number;
}

const PRIMARY_STORAGE_KEY = 'nuza_fragrance_orders';
const LEGACY_STORAGE_KEY = 'utm_fragrance_orders';
const BACKUP_STORAGE_KEY = 'nuza_orders_vault_backup';

const STOCK_STORAGE_KEY = 'nuza_lab_initial_stock';
const LEGACY_STOCK_STORAGE_KEY = 'utm_lab_initial_stock';
const DEFAULT_BATCH_CAPACITY = DROP_CONFIG.maxBottles;

// Initial lab stock: strictly 11 Litres oil and 11 Litres alcohol
export const DEFAULT_LAB_STOCK: LabInventoryStock = {
  initialBottles: DEFAULT_BATCH_CAPACITY,
  initialAlcoholMl: 11000,
  initialOilMl: 11000,
  initialAtomizers: DEFAULT_BATCH_CAPACITY,
};

export function getLabStock(): LabInventoryStock {
  try {
    const raw =
      localStorage.getItem(STOCK_STORAGE_KEY) ||
      localStorage.getItem(LEGACY_STOCK_STORAGE_KEY);
    if (!raw) return DEFAULT_LAB_STOCK;
    const parsed = JSON.parse(raw);
    // Automatically update to 11 Litres standard if stored with legacy smaller amounts
    if (
      !parsed.initialOilMl ||
      parsed.initialOilMl < 10000 ||
      !parsed.initialAlcoholMl ||
      parsed.initialAlcoholMl < 10000
    ) {
      return {
        ...DEFAULT_LAB_STOCK,
        ...parsed,
        initialAlcoholMl: 11000,
        initialOilMl: 11000,
      };
    }
    return { ...DEFAULT_LAB_STOCK, ...parsed };
  } catch {
    return DEFAULT_LAB_STOCK;
  }
}

export function saveLabStock(stock: LabInventoryStock) {
  const sanitizedStock: LabInventoryStock = {
    initialBottles: Math.max(0, Math.round(stock.initialBottles || 0)),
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
          const needsConcFix = rawConc !== 30 && rawConc !== 50;
          const needsSizeFix = legacySize !== normalizedSize;

          if (needsConcFix || needsSizeFix) {
            return {
              ...item,
              size: normalizedSize,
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

        return { ...order, items: updatedItems, sampleSet: updatedSampleSet } as OrderRecord;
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

function resolveAuthoritativePrice(fragranceId: string, size: BottleSize, fallbackPrice?: number): number {
  const product = getProductById(fragranceId);
  if (product) return getProductPrice(product, size);
  return fallbackPrice ?? MIN_BOTTLE_PRICE;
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

  // Validate product prices from products.json for standard bottles; preserve manual null spec for custom lines
  const validatedItems: OrderItem[] = order.items.map(item => {
    const safeQuantity = Math.max(1, Math.round(item.quantity));

    if (isCustomOrderItem(item)) {
      const safeBudget = Math.max(
        MIN_BUDGET,
        Math.min(MAX_BUDGET, Math.round(Number(item.budget ?? item.price) || MIN_BUDGET))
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
    const basePrice = resolveAuthoritativePrice(item.fragranceId, safeSize, item.price);
    const authoritativeUnitPrice = getProductPriceWithConcentration(basePrice, safeSize, conc);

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
  const safeFinalTotal = Math.max(0, authoritativeSubtotal - safeDiscountAmount);

  const claimedBefore = DROP_CLAIMED_BOTTLES + activeBottlesBefore;
  const startSerial = Math.min(DROP_CONFIG.maxBottles, claimedBefore + 1);
  const endSerial = Math.min(DROP_CONFIG.maxBottles, claimedBefore + Math.max(1, totalBottles));
  const certificateRange =
    totalBottles <= 1 || startSerial === endSerial
      ? `#${String(startSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles}`
      : `#${String(startSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles} – #${String(endSerial).padStart(2, '0')}/${DROP_CONFIG.maxBottles}`;

  const newOrder: OrderRecord = {
    id: `NUZA-D01-${String(orders.length + 1).padStart(4, '0')}`,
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
    notes: order.notes,
    certificateRange,
    oilConsumedMl: Number(totalOilConsumed.toFixed(1)),
    alcoholConsumedMl: Number(totalAlcoholConsumed.toFixed(1)),
    status: 'Pending',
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

export function updateOrderStatus(orderId: string, status: OrderRecord['status']) {
  const orders = getStoredOrders();
  const updated = orders.map(o => (o.id === orderId ? { ...o, status } : o));
  try {
    localStorage.setItem(PRIMARY_STORAGE_KEY, JSON.stringify(updated));
    emitOrdersUpdated();
  } catch (err) {
    console.error('Failed to update order status', err);
  }
  return updated;
}

export function getOperationsSummary() {
  const orders = getStoredOrders();
  const labStock = getLabStock();

  // Filter out ghosted/cancelled orders from actual capacity count
  const activeOrders = orders.filter(o => o.status !== 'Ghosted');
  const totalBottlesSold = activeOrders.reduce((sum, o) => sum + (o.totalBottles ?? 1), 0);
  const totalSampleSetsSold = activeOrders.reduce((sum, o) => sum + (o.sampleSet?.enabled ? 1 : 0), 0);
  const totalSampleVialsUsed = activeOrders.reduce(
    (sum, o) => sum + (o.sampleSet?.enabled ? o.sampleSet.perfumes.length : 0),
    0
  );
  const totalGrossRevenue = activeOrders.reduce((sum, o) => sum + o.totalPrice, 0);
  const totalOilUsedMl = Number(activeOrders.reduce((sum, o) => sum + o.oilConsumedMl, 0).toFixed(1));
  const totalAlcoholUsedMl = Number(activeOrders.reduce((sum, o) => sum + o.alcoholConsumedMl, 0).toFixed(1));

  const estimatedNetProfit = Math.round(totalGrossRevenue * NET_MARGIN_RATIO);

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
        const key = item.fullName || item.fragranceName;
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
    estimatedNetProfit,
    totalOilUsedMl,
    totalAlcoholUsedMl,
    labStock,
    remainingBottles,
    remainingAlcoholMl,
    remainingOilMl,
    remainingAtomizers,
    oilBreakdown,
  };
}
