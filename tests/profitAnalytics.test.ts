import assert from 'node:assert/strict';
import test from 'node:test';
import { DEFAULT_COST_SETTINGS } from '../src/config/pricing.ts';
import type { LabInventoryStock, OrderRecord } from '../src/utils/orderTracker.ts';
import {
  analyzeOrderFinancials,
  checkCustomBlend50mlShortfall,
  computeProfitDashboardMetrics,
  computeStockBySize,
} from '../src/utils/profitAnalytics.ts';

const BASE_STOCK: LabInventoryStock = {
  initialBottles: 100,
  initialBottles30ml: 50,
  initialBottles50ml: 50,
  initialAlcoholMl: 11000,
  initialOilMl: 11000,
  initialAtomizers: 100,
};

function makeOrder(partial: Partial<OrderRecord>): OrderRecord {
  return {
    id: 'NUZA-261203-001',
    timestamp: '2026-12-03T02:00:00.000Z', // 10:00 MYT on 2026-12-03
    studentName: 'Test Student',
    studentPhone: '0123456789',
    collegeHostel: 'Campus Hub',
    items: [],
    totalBottles: 1,
    originalPrice: 49,
    totalPrice: 49,
    pickupStation: 'Arked Meranti',
    deliveryArea: 'Other area',
    notes: '',
    oilConsumedMl: 9,
    alcoholConsumedMl: 21,
    status: 'Paid',
    ...partial,
  };
}

test('headline totals count Paid, Compounded, and Delivered only; Awaiting payment separate; Ghosted excluded', () => {
  const nowMs = Date.parse('2026-12-04T06:00:00.000Z');
  const orders: OrderRecord[] = [
    // 1) Paid Dior Sauvage Signature 30ml: rev 49, cost 7.8865 -> profit 41.1135
    makeOrder({
      id: 'ORD-PAID',
      status: 'Paid',
      deliveryArea: 'Melawis Apartments',
      items: [
        {
          type: 'standard',
          fragranceId: 'dior-sauvage',
          fragranceName: 'Dior Sauvage',
          fullName: 'Dior Sauvage',
          brand: 'Dior',
          size: '30ml',
          tierName: 'Nuza Signature',
          concentration: 30,
          price: 49,
          quantity: 1,
        },
      ],
      originalPrice: 49,
      totalPrice: 49,
      totalBottles: 1,
    }),
    // 2) Compounded Creed Aventus Intense 50ml: rev 89, cost 11.9965 -> profit 77.0035
    makeOrder({
      id: 'ORD-COMP',
      status: 'Compounded',
      timestamp: '2026-12-02T17:00:00.000Z', // 2026-12-03 01:00 MYT (same day!)
      items: [
        {
          type: 'standard',
          fragranceId: 'creed-aventus',
          fragranceName: 'Creed Aventus',
          fullName: 'Creed Aventus',
          brand: 'Creed',
          size: '50ml',
          tierName: 'Nuza Intense',
          concentration: 50,
          price: 89,
          quantity: 1,
        },
      ],
      originalPrice: 89,
      totalPrice: 89,
      totalBottles: 1,
    }),
    // 3) Delivered YSL Y Signature 50ml: rev 69, cost 9.6565 -> profit 59.3435
    makeOrder({
      id: 'ORD-DELIV',
      status: 'Delivered',
      deliveryArea: 'Desa Skudai',
      items: [
        {
          type: 'standard',
          fragranceId: 'ysl-y',
          fragranceName: 'YSL Y',
          fullName: 'YSL Y',
          brand: 'YSL',
          size: '50ml',
          tierName: 'Nuza Signature',
          concentration: 30,
          price: 69,
          quantity: 1,
        },
      ],
      originalPrice: 69,
      totalPrice: 69,
      totalBottles: 1,
    }),
    // 4) Awaiting payment > 24h (should NOT count in headline totals, DOES reserve 30ml stock)
    makeOrder({
      id: 'ORD-AWAIT',
      status: 'Awaiting payment',
      timestamp: '2026-12-02T01:00:00.000Z', // 53 hours old
      items: [
        {
          type: 'standard',
          fragranceId: 'versace-eros',
          fragranceName: 'Versace Eros',
          fullName: 'Versace Eros',
          brand: 'Versace',
          size: '30ml',
          tierName: 'Nuza Signature',
          concentration: 30,
          price: 49,
          quantity: 1,
        },
      ],
      originalPrice: 49,
      totalPrice: 49,
      totalBottles: 1,
    }),
    // 5) Ghosted (excluded from totals AND releases stock)
    makeOrder({
      id: 'ORD-GHOST',
      status: 'Ghosted',
      items: [
        {
          type: 'standard',
          fragranceId: 'jpg-le-male',
          fragranceName: 'JPG Le Male',
          fullName: 'JPG Le Male',
          brand: 'JPG',
          size: '30ml',
          tierName: 'Nuza Signature',
          concentration: 30,
          price: 49,
          quantity: 2,
        },
      ],
      originalPrice: 98,
      totalPrice: 98,
      totalBottles: 2,
    }),
  ];

  const metrics = computeProfitDashboardMetrics(orders, BASE_STOCK, DEFAULT_COST_SETTINGS, nowMs);

  assert.equal(metrics.realizedOrdersCount, 3);
  assert.equal(metrics.realizedBottlesCount, 3);
  assert.ok(Math.abs(metrics.realizedRevenue - 207) < 1e-12);
  const expectedCost = 7.8865 + 11.9965 + 9.6565;
  assert.ok(Math.abs(metrics.realizedCost - expectedCost) < 1e-12);
  assert.ok(Math.abs(metrics.realizedProfit - (207 - expectedCost)) < 1e-12);

  // Separate Awaiting payment metrics
  assert.equal(metrics.awaitingPaymentCount, 1);
  assert.equal(metrics.awaitingPaymentBottles, 1);
  assert.equal(metrics.awaitingPaymentRevenue, 49);
  assert.equal(metrics.overdueAwaitingPaymentCount, 1);

  // Stock by size: Ghosted released its 2 bottles; Awaiting payment reserves 1x 30ml
  // Taken: 30ml = 2 (ORD-PAID + ORD-AWAIT), 50ml = 2 (ORD-COMP + ORD-DELIV)
  assert.equal(metrics.stockBySize['30ml'].taken, 2);
  assert.equal(metrics.stockBySize['30ml'].left, 48);
  assert.equal(metrics.stockBySize['50ml'].taken, 2);
  assert.equal(metrics.stockBySize['50ml'].left, 48);

  // Top sellers sorted by profit descending: Creed Aventus (77.00) -> YSL Y (59.34) -> Dior Sauvage (41.11)
  assert.deepEqual(
    metrics.byPerfume.map((p) => p.label),
    ['Creed Aventus', 'YSL Y', 'Dior Sauvage']
  );

  // Free delivery (Melawis + Desa Skudai = 2 orders) vs Other area (1 order)
  const freeRow = metrics.byDeliveryZone.find((z) => z.key === 'free')!;
  const otherRow = metrics.byDeliveryZone.find((z) => z.key === 'other')!;
  assert.equal(freeRow.orders, 2);
  assert.equal(otherRow.orders, 1);
});

test('custom blends: uncosted waits in revenue & excluded from profit; entering >30ml moves 30ml->50ml & warns on empty 50ml', () => {
  const customPending = makeOrder({
    id: 'ORD-CUST-1',
    status: 'Paid',
    items: [
      {
        type: 'custom',
        fragranceId: 'dior-sauvage',
        fragranceName: 'Dior Sauvage',
        fullName: 'Custom Budget Blend: Dior Sauvage | RM 50',
        brand: 'NUZA Bespoke',
        budget: 50,
        price: 50,
        quantity: 1,
        oilPercent: null,
        volume: null,
      },
    ],
    originalPrice: 50,
    totalPrice: 50,
    totalBottles: 1,
  });

  const metricsPending = computeProfitDashboardMetrics([customPending], BASE_STOCK, DEFAULT_COST_SETTINGS);
  assert.equal(metricsPending.realizedRevenue, 50);
  assert.equal(metricsPending.realizedProfit, 0);
  assert.equal(metricsPending.awaitingCostOrdersCount, 1);
  assert.equal(metricsPending.realizedAwaitingCostCount, 1);
  assert.equal(metricsPending.analyzedByOrderId['ORD-CUST-1'].costPending, true);
  // Reserves 1 x 30ml at order time
  assert.equal(metricsPending.stockBySize['30ml'].taken, 1);
  assert.equal(metricsPending.stockBySize['50ml'].taken, 0);

  // If 50ml stock is empty (50 of 50 taken), trying to enter 50ml (over 30ml) warns cleanly
  const fiftyTakenOrder = makeOrder({
    id: 'ORD-50-FULL',
    status: 'Paid',
    items: [
      {
        type: 'standard',
        fragranceId: 'ysl-y',
        fragranceName: 'YSL Y',
        fullName: 'YSL Y',
        brand: 'YSL',
        size: '50ml',
        tierName: 'Nuza Signature',
        concentration: 30,
        price: 69,
        quantity: 50,
      },
    ],
    totalBottles: 50,
    originalPrice: 3450,
    totalPrice: 3450,
  });

  const shortfall = checkCustomBlend50mlShortfall(
    [customPending, fiftyTakenOrder],
    BASE_STOCK,
    'ORD-CUST-1',
    0,
    50
  );
  assert.equal(shortfall.hasShortfall, true);
  assert.equal(shortfall.remaining50ml, 0);
  assert.equal(shortfall.warning, 'No 50ml bottle left for this blend');

  // If founder enters 40ml at 35% oil (when 50ml pool has room), pool moves 30ml -> 50ml & profit computes at full precision
  const customCosted: OrderRecord = {
    ...customPending,
    items: [
      {
        ...customPending.items[0],
        type: 'custom',
        actualMl: 40,
        actualOilPercent: 35,
      },
    ],
  };
  const snapAfter = computeStockBySize([customCosted], BASE_STOCK);
  assert.equal(snapAfter['30ml'].taken, 0);
  assert.equal(snapAfter['50ml'].taken, 1);

  const analyzedCosted = analyzeOrderFinancials(customCosted, DEFAULT_COST_SETTINGS);
  const expectedCustomCost = 40 * 0.35 * 0.2523 + 40 * 0.65 * 0.0183 + 4.35 + 0.8815;
  assert.equal(analyzedCosted.costPending, false);
  assert.ok(Math.abs((analyzedCosted.cost ?? 0) - expectedCustomCost) < 1e-12);
  assert.ok(Math.abs((analyzedCosted.profit ?? 0) - (50 - expectedCustomCost)) < 1e-12);
});

test('UTM Hostels RM 3 delivery adds to order total and populates hostels delivery zone', () => {
  const hostelOrder = makeOrder({
    id: 'ORD-HOSTEL-1',
    status: 'Paid',
    deliveryArea: 'UTM Hostels',
    deliveryFee: 3,
    collegeHostel: 'Kolej Tun Fatimah (KTF)',
    items: [
      {
        type: 'standard',
        fragranceId: 'dior-sauvage',
        fragranceName: 'Dior Sauvage',
        fullName: 'Dior Sauvage',
        brand: 'Dior',
        size: '30ml',
        tierName: 'Nuza Signature',
        concentration: 30,
        price: 49,
        quantity: 1,
      },
    ],
    originalPrice: 49,
    totalPrice: 52, // RM 49 bottle + RM 3 delivery
    totalBottles: 1,
  });

  const metrics = computeProfitDashboardMetrics([hostelOrder], BASE_STOCK, DEFAULT_COST_SETTINGS);
  assert.equal(metrics.realizedRevenue, 52);
  const hostelZone = metrics.byDeliveryZone.find((z) => z.key === 'hostels');
  assert.ok(hostelZone);
  assert.equal(hostelZone.orders, 1);
  assert.equal(hostelZone.revenue, 52);
  const dior = metrics.byPerfume.find((p) => p.key === 'Dior Sauvage');
  assert.ok(dior);
  assert.equal(dior.revenue, 49);
});
