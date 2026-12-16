import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DEFAULT_COST_SETTINGS,
  INITIAL_BOTTLE_STOCK_BY_SIZE,
  ORDER_STATUSES,
  UTM_HOSTELS_DELIVERY_AREA,
  UTM_HOSTELS_DELIVERY_FEE,
  UTM_HOSTEL_COLLEGES,
  calculateUnitCostRM,
  getDeliveryFeeRM,
  getDeliveryStatusLabel,
  isDeliveryArea,
  isFreeDeliveryArea,
  normalizeDeliveryArea,
  normalizeOrderStatus,
} from '../src/config/pricing.ts';
import {
  getCartCapacityError,
  sanitizeServerCapacityError,
  validateMalaysianPhone,
} from '../src/utils/checkoutValidation.ts';

test('calculateUnitCostRM matches all four nuza-pricing-costs verification values at full precision', () => {
  const sig30 = calculateUnitCostRM(30, 30);
  const sig50 = calculateUnitCostRM(50, 30);
  const int30 = calculateUnitCostRM(30, 50);
  const int50 = calculateUnitCostRM(50, 50);

  assert.ok(Math.abs(sig30 - 7.8865) < 1e-12, `Expected 7.8865, got ${sig30}`);
  assert.ok(Math.abs(sig50 - 9.6565) < 1e-12, `Expected 9.6565, got ${sig50}`);
  assert.ok(Math.abs(int30 - 9.2905) < 1e-12, `Expected 9.2905, got ${int30}`);
  assert.ok(Math.abs(int50 - 11.9965) < 1e-12, `Expected 11.9965, got ${int50}`);
});

test('calculateUnitCostRM supports Settings overrides and custom ml / oil % at full precision', () => {
  // Custom blend: 20ml at 35% oil -> 20*0.35*0.2523 + 20*0.65*0.0183 + 4.35 + 0.8815 = 7.2355
  const custom20_35 = calculateUnitCostRM(20, 35, DEFAULT_COST_SETTINGS);
  const expected = 20 * 0.35 * 0.2523 + 20 * 0.65 * 0.0183 + 4.35 + 0.8815;
  assert.ok(Math.abs(custom20_35 - expected) < 1e-12);

  // Per-order bag mode omits perfumeBagCost from per-bottle unit cost
  const perOrderUnit = calculateUnitCostRM(30, 30, {
    ...DEFAULT_COST_SETTINGS,
    bagMode: 'per_order',
  });
  assert.ok(Math.abs(perOrderUnit - (7.8865 - 0.8815)) < 1e-12);

  // Overridden oil cost rate from Settings tab flows directly into unit cost
  const overridden = calculateUnitCostRM(30, 30, {
    ...DEFAULT_COST_SETTINGS,
    oilCostPerMl: 0.3,
  });
  const expectedOverridden = 30 * 0.3 * 0.3 + 30 * 0.7 * 0.0183 + 4.35 + 0.8815;
  assert.ok(Math.abs(overridden - expectedOverridden) < 1e-12);
});

test('status workflow & bottle stock constants match Drop 01 configuration', () => {
  assert.deepEqual([...ORDER_STATUSES], [
    'Awaiting payment',
    'Paid',
    'Compounded',
    'Delivered',
    'Ghosted',
  ]);
  assert.equal(normalizeOrderStatus('Pending'), 'Awaiting payment');
  assert.equal(normalizeOrderStatus('Awaiting payment confirmation'), 'Awaiting payment');
  assert.equal(normalizeOrderStatus('Collected'), 'Delivered');
  assert.equal(normalizeOrderStatus('Compounded'), 'Compounded');
  assert.equal(normalizeOrderStatus('Ghosted'), 'Ghosted');

  assert.equal(INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'], 50);
  assert.equal(INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'], 50);
  assert.equal(INITIAL_BOTTLE_STOCK_BY_SIZE.totalBottles, 100);
  assert.equal(INITIAL_BOTTLE_STOCK_BY_SIZE.silverAtomizers, 100);
});

test('delivery areas include free zones and RM 3 UTM Hostels delivery', () => {
  assert.equal(UTM_HOSTELS_DELIVERY_FEE, 3);
  assert.equal(getDeliveryFeeRM('Melawis Apartments'), 0);
  assert.equal(getDeliveryFeeRM('Desa Skudai'), 0);
  assert.equal(getDeliveryFeeRM(UTM_HOSTELS_DELIVERY_AREA), 3);
  assert.equal(getDeliveryFeeRM('Other area'), 0);

  assert.equal(isFreeDeliveryArea('Melawis Apartments'), true);
  assert.equal(isFreeDeliveryArea(UTM_HOSTELS_DELIVERY_AREA), false);
  assert.equal(isDeliveryArea(UTM_HOSTELS_DELIVERY_AREA), true);
  assert.equal(normalizeDeliveryArea(UTM_HOSTELS_DELIVERY_AREA), UTM_HOSTELS_DELIVERY_AREA);
  assert.equal(getDeliveryStatusLabel(UTM_HOSTELS_DELIVERY_AREA), 'UTM Hostels Delivery (RM 3)');
  assert.ok(UTM_HOSTEL_COLLEGES.length >= 10);
});

test('custom blend mixed-cart capacity validation never leaks 30ml / ml / oil%', () => {
  const one30mlLeft = { '30ml': { left: 1 }, '50ml': { left: 5 } };
  const zero30mlLeft = { '30ml': { left: 0 }, '50ml': { left: 5 } };

  const mixedErr = getCartCapacityError(
    [
      { type: 'custom', quantity: 1 },
      { type: 'standard', size: '30ml', quantity: 1 },
    ],
    one30mlLeft
  );
  assert.ok(mixedErr);
  assert.equal(/\bml\b|30ml|50ml|oil/i.test(mixedErr), false, `Leaked size/ml in mixed error: ${mixedErr}`);

  const mixedEmptyErr = getCartCapacityError(
    [
      { type: 'custom', quantity: 1 },
      { type: 'standard', size: '30ml', quantity: 1 },
    ],
    zero30mlLeft
  );
  assert.ok(mixedEmptyErr);
  assert.equal(/\bml\b|30ml|50ml|oil/i.test(mixedEmptyErr), false);

  const customOnlyErr = getCartCapacityError([{ type: 'custom', quantity: 2 }], one30mlLeft);
  assert.ok(customOnlyErr);
  assert.equal(/\bml\b|30ml|50ml|oil/i.test(customOnlyErr), false);

  const stdErr = getCartCapacityError([{ type: 'standard', size: '30ml', quantity: 2 }], one30mlLeft);
  assert.equal(stdErr, 'Only 1 bottle(s) of 30ml left.');

  assert.equal(
    /\bml\b|30ml/i.test(sanitizeServerCapacityError('Only 1 bottle(s) of 30ml left.', true)),
    false
  );
  assert.equal(
    sanitizeServerCapacityError('Only 1 bottle(s) of 30ml left.', false),
    'Only 1 bottle(s) of 30ml left.'
  );
});

test('validateMalaysianPhone normalizes all local and +60 formats identically', () => {
  for (const input of ['012-345 6789', '123456789', '+6012-3456789', '0060 12 345 6789']) {
    const res = validateMalaysianPhone(input);
    assert.equal(res.isValid, true, `Expected valid for ${input}`);
    assert.equal(res.normalized, '+60123456789');
  }
});
