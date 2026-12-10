import {
  DEFAULT_COST_SETTINGS,
  INITIAL_BOTTLE_STOCK_BY_SIZE,
  ORDER_STATUSES,
  calculateUnitCostRM,
  clampConcentration,
  doesStatusReserveStock,
  getDeliveryFeeRM,
  getTierName,
  isFreeDeliveryArea,
  isHeadlineProfitStatus,
  isUtmHostelDeliveryArea,
  normalizeOrderStatus,
  type BottleSize,
  type CostSettings,
  type OrderStatus,
} from '../config/pricing.ts';
import type {
  CustomOrderItem,
  LabInventoryStock,
  OrderItem,
  OrderRecord,
} from './orderTracker.ts';

export interface AnalyzedOrderLine {
  index: number;
  type: 'standard' | 'custom';
  fragranceId: string;
  fragranceName: string;
  tierName: string;
  size: BottleSize | null;
  concentration: number | null;
  quantity: number;
  unitPrice: number;
  grossRevenue: number;
  netRevenue: number;
  unitCost: number | null;
  lineCost: number | null;
  lineProfit: number | null;
  marginPct: number | null;
  costPending: boolean;
  actualMl: number | null;
  actualOilPercent: number | null;
  reservedPool: BottleSize;
}

export interface AnalyzedOrder {
  orderId: string;
  status: OrderStatus;
  isHeadline: boolean;
  isAwaitingPayment: boolean;
  isOverdueAwaitingPayment: boolean;
  ageHours: number;
  isFreeDelivery: boolean;
  isHostelDelivery: boolean;
  totalBottles: number;
  revenue: number;
  cost: number | null;
  profit: number | null;
  marginPct: number | null;
  costPending: boolean;
  lines: AnalyzedOrderLine[];
}

export interface SizePoolStats {
  size: BottleSize;
  total: number;
  taken: number;
  left: number;
  rawLeft: number;
  lowStock: boolean;
  shortfall: boolean;
}

export interface StockBySizeSnapshot {
  '30ml': SizePoolStats;
  '50ml': SizePoolStats;
  atomizers: {
    total: number;
    taken: number;
    left: number;
    rawLeft: number;
    lowStock: boolean;
  };
}

export interface ProfitBreakdownRow {
  key: string;
  label: string;
  orders: number;
  bottles: number;
  revenue: number;
  costedRevenue: number;
  cost: number;
  profit: number;
  marginPct: number;
  pendingCostOrders: number;
}

export interface StatusCountRow {
  status: OrderStatus;
  count: number;
  bottles: number;
  revenue: number;
  isHeadline: boolean;
  overdueCount: number;
}

export interface ProfitDashboardMetrics {
  // Headline metrics (Paid + Compounded + Delivered only)
  realizedOrdersCount: number;
  realizedBottlesCount: number;
  realizedRevenue: number;
  costedRealizedOrdersCount: number;
  costedRealizedRevenue: number;
  realizedCost: number;
  realizedProfit: number;
  realizedMarginPct: number;
  realizedAwaitingCostCount: number;

  // Separate Awaiting payment metrics
  awaitingPaymentCount: number;
  awaitingPaymentBottles: number;
  awaitingPaymentRevenue: number;
  awaitingPaymentEstimatedProfit: number;
  awaitingPaymentPendingCostCount: number;
  overdueAwaitingPaymentCount: number;

  // Total custom orders needing ml / oil% entry (all active statuses)
  awaitingCostOrdersCount: number;

  // Breakdowns
  statusCounts: StatusCountRow[];
  byTier: ProfitBreakdownRow[];
  bySize: ProfitBreakdownRow[];
  byPerfume: ProfitBreakdownRow[];
  byDeliveryZone: ProfitBreakdownRow[];
  byDay: ProfitBreakdownRow[];
  byWeek: ProfitBreakdownRow[];
  byMonth: ProfitBreakdownRow[];
  stockBySize: StockBySizeSnapshot;
  analyzedByOrderId: Record<string, AnalyzedOrder>;
}

const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;

export function hasValidCustomCost(item: CustomOrderItem): boolean {
  return (
    typeof item.actualMl === 'number' &&
    Number.isFinite(item.actualMl) &&
    item.actualMl > 0 &&
    typeof item.actualOilPercent === 'number' &&
    Number.isFinite(item.actualOilPercent) &&
    item.actualOilPercent >= 0 &&
    item.actualOilPercent <= 100
  );
}

export function getItemBottlePool(item: OrderItem): BottleSize {
  if (item.type === 'custom') {
    const customItem = item as CustomOrderItem;
    if (
      typeof customItem.actualMl === 'number' &&
      Number.isFinite(customItem.actualMl) &&
      customItem.actualMl > 30
    ) {
      return '50ml';
    }
    return '30ml';
  }
  return item.size === '30ml' ? '30ml' : '50ml';
}

export function computeStockBySize(
  orders: OrderRecord[],
  labStock: Partial<LabInventoryStock> = {}
): StockBySizeSnapshot {
  const total30 = Math.max(
    0,
    Math.round(labStock.initialBottles30ml ?? INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'])
  );
  const total50 = Math.max(
    0,
    Math.round(labStock.initialBottles50ml ?? INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'])
  );
  const totalAtomizers = Math.max(
    0,
    Math.round(labStock.initialAtomizers ?? INITIAL_BOTTLE_STOCK_BY_SIZE.silverAtomizers)
  );

  let taken30 = 0;
  let taken50 = 0;

  for (const order of orders) {
    if (!order || !doesStatusReserveStock(order.status)) continue;
    for (const item of order.items || []) {
      const qty = Math.max(0, Math.round(item.quantity || 0));
      if (getItemBottlePool(item) === '50ml') {
        taken50 += qty;
      } else {
        taken30 += qty;
      }
    }
  }

  const rawLeft30 = total30 - taken30;
  const rawLeft50 = total50 - taken50;
  const takenTotal = taken30 + taken50;
  const rawLeftAtomizers = totalAtomizers - takenTotal;

  return {
    '30ml': {
      size: '30ml',
      total: total30,
      taken: taken30,
      left: Math.max(0, rawLeft30),
      rawLeft: rawLeft30,
      lowStock: rawLeft30 <= 5,
      shortfall: rawLeft30 < 0,
    },
    '50ml': {
      size: '50ml',
      total: total50,
      taken: taken50,
      left: Math.max(0, rawLeft50),
      rawLeft: rawLeft50,
      lowStock: rawLeft50 <= 5,
      shortfall: rawLeft50 < 0,
    },
    atomizers: {
      total: totalAtomizers,
      taken: takenTotal,
      left: Math.max(0, rawLeftAtomizers),
      rawLeft: rawLeftAtomizers,
      lowStock: rawLeftAtomizers <= 5,
    },
  };
}

export function checkCustomBlend50mlShortfall(
  orders: OrderRecord[],
  labStock: Partial<LabInventoryStock>,
  orderId: string,
  itemIndex: number,
  nextActualMl: number
): { hasShortfall: boolean; remaining50ml: number; warning: string | null } {
  if (!(nextActualMl > 30)) {
    return { hasShortfall: false, remaining50ml: computeStockBySize(orders, labStock)['50ml'].rawLeft, warning: null };
  }

  const targetOrder = orders.find((o) => o.id === orderId || o.localId === orderId);
  if (!targetOrder || !doesStatusReserveStock(targetOrder.status)) {
    return { hasShortfall: false, remaining50ml: computeStockBySize(orders, labStock)['50ml'].rawLeft, warning: null };
  }

  const targetItem = targetOrder.items[itemIndex];
  if (!targetItem || targetItem.type !== 'custom') {
    return { hasShortfall: false, remaining50ml: computeStockBySize(orders, labStock)['50ml'].rawLeft, warning: null };
  }

  const currentPool = getItemBottlePool(targetItem);
  if (currentPool === '50ml') {
    const snap = computeStockBySize(orders, labStock)['50ml'];
    if (snap.rawLeft < 0) {
      return {
        hasShortfall: true,
        remaining50ml: snap.rawLeft,
        warning: 'No 50ml bottle left for this blend',
      };
    }
    return { hasShortfall: false, remaining50ml: snap.rawLeft, warning: null };
  }

  const qty = Math.max(1, Math.round(targetItem.quantity || 1));
  const snap50 = computeStockBySize(orders, labStock)['50ml'];
  if (snap50.rawLeft - qty < 0) {
    return {
      hasShortfall: true,
      remaining50ml: snap50.rawLeft,
      warning: 'No 50ml bottle left for this blend',
    };
  }
  return { hasShortfall: false, remaining50ml: snap50.rawLeft - qty, warning: null };
}

export function analyzeOrderFinancials(
  order: OrderRecord,
  costSettings: CostSettings = DEFAULT_COST_SETTINGS,
  nowMs = Date.now()
): AnalyzedOrder {
  const status = normalizeOrderStatus(order.status);
  const isHeadline = isHeadlineProfitStatus(status);
  const isAwaitingPayment = status === 'Awaiting payment';
  const parsedTs = Date.parse(order.timestamp);
  const ageHours = Number.isFinite(parsedTs)
    ? Math.max(0, (nowMs - parsedTs) / 3_600_000)
    : 0;
  const isOverdueAwaitingPayment = isAwaitingPayment && ageHours > 24;
  const isFreeDelivery = isFreeDeliveryArea(order.deliveryArea);
  const isHostelDelivery = isUtmHostelDeliveryArea(order.deliveryArea);
  const deliveryFee =
    typeof order.deliveryFee === 'number' && Number.isFinite(order.deliveryFee)
      ? Math.max(0, order.deliveryFee)
      : getDeliveryFeeRM(order.deliveryArea);

  const rawItems = order.items || [];
  let subtotal = 0;
  for (const item of rawItems) {
    subtotal += (item.price || 0) * (item.quantity || 0);
  }
  if (order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0) {
    subtotal += order.sampleSet.price || 0;
  }

  const orderRevenue = Math.max(0, order.totalPrice || 0);
  const productRevenue = Math.max(0, orderRevenue - deliveryFee);
  const revRatio = subtotal > 0 ? productRevenue / subtotal : 1;

  let orderHasPendingCustomCost = false;
  let itemsBaseCostSum = 0;

  const draftLines: AnalyzedOrderLine[] = rawItems.map((item, index) => {
    const qty = Math.max(0, Math.round(item.quantity || 0));
    const unitPrice = item.price || 0;
    const grossRevenue = unitPrice * qty;
    const netRevenue = grossRevenue * revRatio;
    const reservedPool = getItemBottlePool(item);

    if (item.type === 'custom') {
      const customItem = item as CustomOrderItem;
      const validCustom = hasValidCustomCost(customItem);
      if (!validCustom) {
        orderHasPendingCustomCost = true;
        return {
          index,
          type: 'custom',
          fragranceId: customItem.fragranceId,
          fragranceName: customItem.fragranceName || customItem.fullName,
          tierName: 'Custom Budget Blend',
          size: null,
          concentration: null,
          quantity: qty,
          unitPrice,
          grossRevenue,
          netRevenue,
          unitCost: null,
          lineCost: null,
          lineProfit: null,
          marginPct: null,
          costPending: true,
          actualMl: customItem.actualMl ?? null,
          actualOilPercent: customItem.actualOilPercent ?? null,
          reservedPool,
        };
      }

      const actualMl = customItem.actualMl!;
      const actualOilPercent = customItem.actualOilPercent!;
      const unitCost =
        typeof customItem.unitCost === 'number' && Number.isFinite(customItem.unitCost)
          ? customItem.unitCost
          : calculateUnitCostRM(actualMl, actualOilPercent, costSettings);
      const lineBaseCost = unitCost * qty;
      itemsBaseCostSum += lineBaseCost;

      return {
        index,
        type: 'custom',
        fragranceId: customItem.fragranceId,
        fragranceName: customItem.fragranceName || customItem.fullName,
        tierName: 'Custom Budget Blend',
        size: actualMl > 30 ? '50ml' : '30ml',
        concentration: actualOilPercent,
        quantity: qty,
        unitPrice,
        grossRevenue,
        netRevenue,
        unitCost,
        lineCost: lineBaseCost,
        lineProfit: netRevenue - lineBaseCost,
        marginPct: netRevenue > 0 ? ((netRevenue - lineBaseCost) / netRevenue) * 100 : 0,
        costPending: false,
        actualMl,
        actualOilPercent,
        reservedPool,
      };
    }

    const sizeStr: BottleSize = item.size === '30ml' ? '30ml' : '50ml';
    const sizeMl = sizeStr === '30ml' ? 30 : 50;
    const conc = clampConcentration(item.concentration);
    const unitCost = calculateUnitCostRM(sizeMl, conc, costSettings);
    const lineBaseCost = unitCost * qty;
    itemsBaseCostSum += lineBaseCost;

    return {
      index,
      type: 'standard',
      fragranceId: item.fragranceId,
      fragranceName: item.fullName || item.fragranceName,
      tierName: item.tierName || getTierName(conc),
      size: sizeStr,
      concentration: conc,
      quantity: qty,
      unitPrice,
      grossRevenue,
      netRevenue,
      unitCost,
      lineCost: lineBaseCost,
      lineProfit: netRevenue - lineBaseCost,
      marginPct: netRevenue > 0 ? ((netRevenue - lineBaseCost) / netRevenue) * 100 : 0,
      costPending: false,
      actualMl: sizeMl,
      actualOilPercent: conc,
      reservedPool: sizeStr,
    };
  });

  const totalBottles = order.totalBottles ?? draftLines.reduce((s, l) => s + l.quantity, 0);

  if (orderHasPendingCustomCost) {
    return {
      orderId: order.id,
      status,
      isHeadline,
      isAwaitingPayment,
      isOverdueAwaitingPayment,
      ageHours,
      isFreeDelivery,
      isHostelDelivery,
      totalBottles,
      revenue: orderRevenue,
      cost: null,
      profit: null,
      marginPct: null,
      costPending: true,
      lines: draftLines,
    };
  }

  const perOrderExtra =
    (order.extraOrderCost ?? costSettings.extraCostPerOrder) +
    (costSettings.bagMode === 'per_order' && totalBottles > 0
      ? costSettings.perfumeBagCost
      : 0);

  const lines = draftLines.map((line) => {
    const baseCost = line.lineCost ?? 0;
    const extraShare =
      perOrderExtra > 0 && itemsBaseCostSum > 0
        ? perOrderExtra * (baseCost / itemsBaseCostSum)
        : 0;
    const allocatedCost = baseCost + extraShare;
    const allocatedProfit = line.netRevenue - allocatedCost;
    const allocatedMargin =
      line.netRevenue > 0 ? (allocatedProfit / line.netRevenue) * 100 : 0;
    return {
      ...line,
      lineCost: allocatedCost,
      lineProfit: allocatedProfit,
      marginPct: allocatedMargin,
    };
  });

  const orderCost = itemsBaseCostSum + perOrderExtra;
  const orderProfit = orderRevenue - orderCost;
  const orderMarginPct = orderRevenue > 0 ? (orderProfit / orderRevenue) * 100 : 0;

  return {
    orderId: order.id,
    status,
    isHeadline,
    isAwaitingPayment,
    isOverdueAwaitingPayment,
    ageHours,
    isFreeDelivery,
    isHostelDelivery,
    totalBottles,
    revenue: orderRevenue,
    cost: orderCost,
    profit: orderProfit,
    marginPct: orderMarginPct,
    costPending: false,
    lines,
  };
}

function makeEmptyBucket(key: string, label: string): ProfitBreakdownRow {
  return {
    key,
    label,
    orders: 0,
    bottles: 0,
    revenue: 0,
    costedRevenue: 0,
    cost: 0,
    profit: 0,
    marginPct: 0,
    pendingCostOrders: 0,
  };
}

function finalizeBucket(row: ProfitBreakdownRow): ProfitBreakdownRow {
  return {
    ...row,
    marginPct: row.costedRevenue > 0 ? (row.profit / row.costedRevenue) * 100 : 0,
  };
}

function getMytCalendarKeys(timestampIso: string): {
  dayKey: string;
  weekKey: string;
  weekLabel: string;
  monthKey: string;
  monthLabel: string;
} {
  const parsed = Date.parse(timestampIso);
  const d = new Date((Number.isFinite(parsed) ? parsed : Date.now()) + MYT_OFFSET_MS);
  const y = d.getUTCFullYear();
  const m = d.getUTCMonth() + 1;
  const day = d.getUTCDate();
  const mm = String(m).padStart(2, '0');
  const dd = String(day).padStart(2, '0');

  const dayKey = `${y}-${mm}-${dd}`;
  const monthKey = `${y}-${mm}`;
  const MONTH_NAMES = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const monthLabel = `${MONTH_NAMES[m - 1]} ${y}`;

  // Monday-based week start in MYT
  const dow = d.getUTCDay(); // 0=Sun..6=Sat
  const diffToMonday = dow === 0 ? 6 : dow - 1;
  const monday = new Date(d.getTime() - diffToMonday * 86_400_000);
  const wy = monday.getUTCFullYear();
  const wm = String(monday.getUTCMonth() + 1).padStart(2, '0');
  const wd = String(monday.getUTCDate()).padStart(2, '0');
  const weekKey = `${wy}-${wm}-${wd}`;

  return {
    dayKey,
    weekKey,
    weekLabel: `Wk of ${weekKey}`,
    monthKey,
    monthLabel,
  };
}

export function computeProfitDashboardMetrics(
  orders: OrderRecord[],
  labStock: Partial<LabInventoryStock> = {},
  costSettings: CostSettings = DEFAULT_COST_SETTINGS,
  nowMs = Date.now()
): ProfitDashboardMetrics {
  const stockBySize = computeStockBySize(orders, labStock);
  const analyzedByOrderId: Record<string, AnalyzedOrder> = {};

  const statusMap = new Map<OrderStatus, StatusCountRow>();
  for (const s of ORDER_STATUSES) {
    statusMap.set(s, {
      status: s,
      count: 0,
      bottles: 0,
      revenue: 0,
      isHeadline: isHeadlineProfitStatus(s),
      overdueCount: 0,
    });
  }

  let realizedOrdersCount = 0;
  let realizedBottlesCount = 0;
  let realizedRevenue = 0;
  let costedRealizedOrdersCount = 0;
  let costedRealizedRevenue = 0;
  let realizedCost = 0;
  let realizedProfit = 0;
  let realizedAwaitingCostCount = 0;

  let awaitingPaymentCount = 0;
  let awaitingPaymentBottles = 0;
  let awaitingPaymentRevenue = 0;
  let awaitingPaymentEstimatedProfit = 0;
  let awaitingPaymentPendingCostCount = 0;
  let overdueAwaitingPaymentCount = 0;
  let awaitingCostOrdersCount = 0;

  const tierMap = new Map<string, ProfitBreakdownRow>([
    ['Nuza Signature', makeEmptyBucket('Nuza Signature', 'Nuza Signature (30% oil)')],
    ['Nuza Intense', makeEmptyBucket('Nuza Intense', 'Nuza Intense (50% oil)')],
    ['Custom Budget Blend', makeEmptyBucket('Custom Budget Blend', 'Custom Budget Blend')],
  ]);
  const sizeMap = new Map<string, ProfitBreakdownRow>([
    ['30ml', makeEmptyBucket('30ml', '30ml Bottles')],
    ['50ml', makeEmptyBucket('50ml', '50ml Bottles')],
  ]);
  const zoneMap = new Map<string, ProfitBreakdownRow>([
    ['free', makeEmptyBucket('free', 'Free Delivery (Melawis / Desa Skudai)')],
    ['hostels', makeEmptyBucket('hostels', 'UTM Hostels Delivery (RM 3)')],
    ['other', makeEmptyBucket('other', 'Other Area / Campus Pickup')],
  ]);
  const perfumeMap = new Map<string, ProfitBreakdownRow>();
  const dayMap = new Map<string, ProfitBreakdownRow>();
  const weekMap = new Map<string, ProfitBreakdownRow>();
  const monthMap = new Map<string, ProfitBreakdownRow>();

  for (const order of orders) {
    const analyzed = analyzeOrderFinancials(order, costSettings, nowMs);
    analyzedByOrderId[order.id] = analyzed;

    const statusRow = statusMap.get(analyzed.status)!;
    statusRow.count += 1;
    statusRow.bottles += analyzed.totalBottles;
    statusRow.revenue += analyzed.revenue;
    if (analyzed.isOverdueAwaitingPayment) {
      statusRow.overdueCount += 1;
    }

    if (analyzed.status !== 'Ghosted' && analyzed.costPending) {
      awaitingCostOrdersCount += 1;
    }

    if (analyzed.isAwaitingPayment) {
      awaitingPaymentCount += 1;
      awaitingPaymentBottles += analyzed.totalBottles;
      awaitingPaymentRevenue += analyzed.revenue;
      if (analyzed.profit !== null) {
        awaitingPaymentEstimatedProfit += analyzed.profit;
      }
      if (analyzed.costPending) {
        awaitingPaymentPendingCostCount += 1;
      }
      if (analyzed.isOverdueAwaitingPayment) {
        overdueAwaitingPaymentCount += 1;
      }
      continue;
    }

    if (!analyzed.isHeadline) {
      // Ghosted excluded from all revenue/cost/profit totals
      continue;
    }

    realizedOrdersCount += 1;
    realizedBottlesCount += analyzed.totalBottles;
    realizedRevenue += analyzed.revenue;

    if (analyzed.costPending) {
      realizedAwaitingCostCount += 1;
    } else if (analyzed.cost !== null && analyzed.profit !== null) {
      costedRealizedOrdersCount += 1;
      costedRealizedRevenue += analyzed.revenue;
      realizedCost += analyzed.cost;
      realizedProfit += analyzed.profit;
    }

    // Delivery zone bucket
    const zoneKey = analyzed.isFreeDelivery ? 'free' : analyzed.isHostelDelivery ? 'hostels' : 'other';
    const zRow = zoneMap.get(zoneKey)!;
    zRow.orders += 1;
    zRow.bottles += analyzed.totalBottles;
    zRow.revenue += analyzed.revenue;
    if (analyzed.costPending) {
      zRow.pendingCostOrders += 1;
    } else if (analyzed.cost !== null && analyzed.profit !== null) {
      zRow.costedRevenue += analyzed.revenue;
      zRow.cost += analyzed.cost;
      zRow.profit += analyzed.profit;
    }

    // Time period buckets (MYT)
    const keys = getMytCalendarKeys(order.timestamp);
    const periodEntries: Array<[Map<string, ProfitBreakdownRow>, string, string]> = [
      [dayMap, keys.dayKey, keys.dayKey],
      [weekMap, keys.weekKey, keys.weekLabel],
      [monthMap, keys.monthKey, keys.monthLabel],
    ];
    for (const [map, k, lbl] of periodEntries) {
      const existing = map.get(k) ?? makeEmptyBucket(k, lbl);
      existing.orders += 1;
      existing.bottles += analyzed.totalBottles;
      existing.revenue += analyzed.revenue;
      if (analyzed.costPending) {
        existing.pendingCostOrders += 1;
      } else if (analyzed.cost !== null && analyzed.profit !== null) {
        existing.costedRevenue += analyzed.revenue;
        existing.cost += analyzed.cost;
        existing.profit += analyzed.profit;
      }
      map.set(k, existing);
    }

    // Line-level breakdowns: Tier, Size, Perfume
    for (const line of analyzed.lines) {
      const tierRow = tierMap.get(line.tierName) ?? makeEmptyBucket(line.tierName, line.tierName);
      tierRow.bottles += line.quantity;
      tierRow.revenue += line.netRevenue;
      if (line.costPending || analyzed.costPending) {
        tierRow.pendingCostOrders += 1;
      } else if (line.lineCost !== null && line.lineProfit !== null) {
        tierRow.costedRevenue += line.netRevenue;
        tierRow.cost += line.lineCost;
        tierRow.profit += line.lineProfit;
      }
      tierMap.set(line.tierName, tierRow);

      if (line.size) {
        const sizeRow = sizeMap.get(line.size)!;
        sizeRow.bottles += line.quantity;
        sizeRow.revenue += line.netRevenue;
        if (line.costPending || analyzed.costPending) {
          sizeRow.pendingCostOrders += 1;
        } else if (line.lineCost !== null && line.lineProfit !== null) {
          sizeRow.costedRevenue += line.netRevenue;
          sizeRow.cost += line.lineCost;
          sizeRow.profit += line.lineProfit;
        }
      }

      const pKey = line.fragranceName;
      const pRow = perfumeMap.get(pKey) ?? makeEmptyBucket(pKey, pKey);
      pRow.bottles += line.quantity;
      pRow.revenue += line.netRevenue;
      if (line.costPending || analyzed.costPending) {
        pRow.pendingCostOrders += 1;
      } else if (line.lineCost !== null && line.lineProfit !== null) {
        pRow.costedRevenue += line.netRevenue;
        pRow.cost += line.lineCost;
        pRow.profit += line.lineProfit;
      }
      perfumeMap.set(pKey, pRow);
    }
  }

  const realizedMarginPct =
    costedRealizedRevenue > 0 ? (realizedProfit / costedRealizedRevenue) * 100 : 0;

  return {
    realizedOrdersCount,
    realizedBottlesCount,
    realizedRevenue,
    costedRealizedOrdersCount,
    costedRealizedRevenue,
    realizedCost,
    realizedProfit,
    realizedMarginPct,
    realizedAwaitingCostCount,
    awaitingPaymentCount,
    awaitingPaymentBottles,
    awaitingPaymentRevenue,
    awaitingPaymentEstimatedProfit,
    awaitingPaymentPendingCostCount,
    overdueAwaitingPaymentCount,
    awaitingCostOrdersCount,
    statusCounts: Array.from(statusMap.values()),
    byTier: Array.from(tierMap.values()).map(finalizeBucket),
    bySize: Array.from(sizeMap.values()).map(finalizeBucket),
    byPerfume: Array.from(perfumeMap.values())
      .map(finalizeBucket)
      .sort((a, b) => b.profit - a.profit || b.revenue - a.revenue),
    byDeliveryZone: Array.from(zoneMap.values()).map(finalizeBucket),
    byDay: Array.from(dayMap.values())
      .map(finalizeBucket)
      .sort((a, b) => b.key.localeCompare(a.key)),
    byWeek: Array.from(weekMap.values())
      .map(finalizeBucket)
      .sort((a, b) => b.key.localeCompare(a.key)),
    byMonth: Array.from(monthMap.values())
      .map(finalizeBucket)
      .sort((a, b) => b.key.localeCompare(a.key)),
    stockBySize,
    analyzedByOrderId,
  };
}
