/**
 * NUZA Fragrance House — Google Sheets & Apps Script Web App Backend
 *
 * Setup steps: see SETUP-SHEETS.md in the repository root.
 *   1. Run setup() once from the Apps Script editor.
 *   2. Add Script Property: DASHBOARD_TOKEN = <strong secret token>.
 *   3. Deploy -> New deployment -> Web app (Execute as: Me, Who has access: Anyone).
 */

var TIMEZONE = 'Asia/Kuala_Lumpur';
var DROP_MAX_BOTTLES = 100;
var DEFAULT_STATUSES_LIST = ['Awaiting payment', 'Paid', 'Compounded', 'Delivered', 'Ghosted'];
var VOUCHER_SAFE_ALPHABET = '23456789ABCDEFGHJKMNPQRSTUVWXYZ';
var VOUCHER_BRAND_NAME = 'NUZA Fragrance House';
var VOUCHER_SENDER_NAME = 'NUZA Fragrance House';
var VOUCHER_DEFAULT_URL = 'https://nuzafh.com';

var CATALOG_PRODUCTS = [
  { id: 'dior-sauvage', name: 'Dior Sauvage', s30: 49, s50: 69, i30: 59, i50: 79 },
  { id: 'ysl-y', name: 'YSL Y', s30: 49, s50: 69, i30: 59, i50: 79 },
  { id: 'versace-eros', name: 'Versace Eros', s30: 49, s50: 69, i30: 59, i50: 79 },
  { id: 'jpg-le-male', name: 'JPG Le Male', s30: 49, s50: 69, i30: 59, i50: 79 },
  { id: 'surrati-ehsas-al-arabia', name: 'Surrati Ehsas Al Arabia', s30: 49, s50: 69, i30: 59, i50: 79 },
  { id: 'creed-aventus', name: 'Creed Aventus', s30: 55, s50: 79, i30: 65, i50: 89 },
  { id: 'creed-silver-mountain-water', name: 'Creed Silver Mountain Water', s30: 59, s50: 85, i30: 69, i50: 99 },
  { id: 'lv-ombre-nomade', name: 'LV Ombre Nomade', s30: 59, s50: 85, i30: 69, i50: 99 },
  { id: 'mfk-baccarat-rouge-540', name: 'MFK Baccarat Rouge 540', s30: 59, s50: 85, i30: 69, i50: 99 },
  { id: 'surrati-black-oud', name: 'Surrati Black Oud', s30: 59, s50: 85, i30: 69, i50: 99 },
  { id: 'azzaro-the-most-wanted', name: 'Azzaro The Most Wanted', s30: 59, s50: 85, i30: 69, i50: 99 },
];

var DEFAULT_SETTINGS = {
  oil_cost_per_ml: 0.2523,
  alcohol_cost_per_ml: 0.0183,
  bottle_set_cost: 4.35,
  perfume_bag_cost: 0.8815,
  bag_mode: 'per_bottle',
  extra_cost_per_order: 0,
  free_delivery_areas: 'Melawis Apartments, Desa Skudai',
  utm_hostel_delivery_areas: 'UTM Hostels',
  utm_hostel_delivery_fee: 3,
  order_statuses: 'Awaiting payment, Paid, Compounded, Delivered, Ghosted',
  stock_30ml: 50,
  stock_50ml: 50,
  initial_bottles: 100,
  initial_alcohol_ml: 11000,
  initial_oil_ml: 11000,
  initial_atomizers: 100,
};

var ORDERS_HEADERS = [
  'Order ID',
  'Created At',
  'Status',
  'Customer Name',
  'Phone',
  'Email',
  'Delivery Area',
  'Free Delivery',
  'Delivery Status',
  'Pickup Hub',
  'Discount Code',
  'Discount (RM)',
  'Subtotal (RM)',
  'Total (RM)',
  'Extra Order Cost (RM)',
  'Items Unit Cost Total (RM)',
  'Total Cost (RM)',
  'Total Bottles',
  'Oil Used (ml)',
  'Alcohol Used (ml)',
  'Certificate Range',
  'Items Summary',
  'Notes',
  'Client Request ID',
];

var ORDER_ITEMS_HEADERS = [
  'Order ID',
  'Created At',
  'Status',
  'Item Type',
  'Fragrance ID',
  'Fragrance Name',
  'Tier Name',
  'Bottle Size (ml)',
  'Oil %',
  'Quantity',
  'Unit Price (RM)',
  'Unit Cost (RM)',
  'Line Revenue (RM)',
  'Line Cost (RM)',
  'Line Profit (RM)',
  'Notes',
];

var VOUCHERS_HEADERS = [
  'Code',
  'Discount_Percent',
  'Email',
  'Survey_Language',
  'Status',
  'Used_At',
  'Order_ID',
  'Email_Status',
  'Email_Sent_At',
  'Email_Error',
  'Notes',
];

/**
 * Run once manually in the Apps Script editor to initialize tabs, headers,
 * Settings defaults/prices from nuza-pricing-costs, status data validation,
 * and live Summary formulas.
 */
function setup() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  ss.setSpreadsheetTimeZone(TIMEZONE);

  var settingsSheet = getOrCreateSheet_(ss, 'Settings');
  initSettingsSheet_(settingsSheet);
  var settings = readSettingsMap_(settingsSheet);
  var statusList = getStatusListFromSettings_(settings);

  var ordersSheet = getOrCreateSheet_(ss, 'Orders');
  ensureHeaders_(ordersSheet, ORDERS_HEADERS, 2);
  applyStatusValidation_(ordersSheet, 3, statusList);

  var itemsSheet = getOrCreateSheet_(ss, 'OrderItems');
  ensureHeaders_(itemsSheet, ORDER_ITEMS_HEADERS, 2);
  applyStatusValidation_(itemsSheet, 3, statusList);

  var summarySheet = getOrCreateSheet_(ss, 'Summary');
  buildSummarySheet_(summarySheet);

  var vouchersSheet = getOrCreateSheet_(ss, 'Vouchers');
  ensureHeaders_(vouchersSheet, VOUCHERS_HEADERS, 6);
  if (vouchersSheet.getMaxRows() > 1) {
    vouchersSheet.getRange(2, 9, vouchersSheet.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
  applyStatusValidation_(vouchersSheet, 5, ['Unused', 'Used']);

  Logger.log('NUZA Sheets setup completed cleanly.');
}

function getOrCreateSheet_(ss, name) {
  var sheet = ss.getSheetByName(name);
  if (!sheet) {
    sheet = ss.insertSheet(name);
  }
  return sheet;
}

function ensureHeaders_(sheet, headers, dateColIndex) {
  var headerRange = sheet.getRange(1, 1, 1, headers.length);
  headerRange.setValues([headers]);
  headerRange
    .setBackground('#240710')
    .setFontColor('#F6E3B4')
    .setFontWeight('bold');
  sheet.setFrozenRows(1);
  if (dateColIndex && sheet.getMaxRows() > 1) {
    sheet.getRange(2, dateColIndex, sheet.getMaxRows() - 1, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
  }
}

function applyStatusValidation_(sheet, statusColIndex, statusList) {
  if (sheet.getMaxRows() <= 1) return;
  var rule = SpreadsheetApp.newDataValidation()
    .requireValueInList(statusList, true)
    .setAllowInvalid(false)
    .build();
  sheet.getRange(2, statusColIndex, sheet.getMaxRows() - 1, 1).setDataValidation(rule);
}

function initSettingsSheet_(sheet) {
  sheet.getRange(1, 1, 1, 3).setValues([['Setting Key', 'Value', 'Description']]);
  sheet.getRange(1, 1, 1, 3).setBackground('#240710').setFontColor('#F6E3B4').setFontWeight('bold');

  var existing = {};
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    var cur = sheet.getRange(2, 1, Math.min(lastRow - 1, 16), 2).getValues();
    for (var i = 0; i < cur.length; i++) {
      var k = String(cur[i][0] || '').trim();
      if (k) existing[k] = cur[i][1];
    }
  }

  function valOr(key, fallback) {
    return Object.prototype.hasOwnProperty.call(existing, key) && existing[key] !== ''
      ? existing[key]
      : fallback;
  }

  var stock30 = Number(valOr('stock_30ml', DEFAULT_SETTINGS.stock_30ml)) || 50;
  var stock50 = Number(valOr('stock_50ml', DEFAULT_SETTINGS.stock_50ml)) || 50;

  var settingsRows = [
    ['oil_cost_per_ml', valOr('oil_cost_per_ml', DEFAULT_SETTINGS.oil_cost_per_ml), 'RM per ml of fragrance oil'],
    ['alcohol_cost_per_ml', valOr('alcohol_cost_per_ml', DEFAULT_SETTINGS.alcohol_cost_per_ml), 'RM per ml of perfumer alcohol'],
    ['bottle_set_cost', valOr('bottle_set_cost', DEFAULT_SETTINGS.bottle_set_cost), 'RM per bottle set'],
    ['perfume_bag_cost', valOr('perfume_bag_cost', DEFAULT_SETTINGS.perfume_bag_cost), 'RM per perfume bag'],
    ['bag_mode', valOr('bag_mode', DEFAULT_SETTINGS.bag_mode), 'per_bottle (1 bag per bottle sold) or per_order'],
    ['extra_cost_per_order', valOr('extra_cost_per_order', DEFAULT_SETTINGS.extra_cost_per_order), 'Extra RM cost per active order (default 0)'],
    ['free_delivery_areas', valOr('free_delivery_areas', DEFAULT_SETTINGS.free_delivery_areas), 'Comma-separated free delivery zones'],
    ['utm_hostel_delivery_areas', valOr('utm_hostel_delivery_areas', DEFAULT_SETTINGS.utm_hostel_delivery_areas), 'Flat-rate UTM Hostels delivery zone label'],
    ['utm_hostel_delivery_fee', valOr('utm_hostel_delivery_fee', DEFAULT_SETTINGS.utm_hostel_delivery_fee), 'RM per delivery to all UTM Hostels'],
    ['order_statuses', valOr('order_statuses', DEFAULT_SETTINGS.order_statuses), 'Single source of truth workflow statuses'],
    ['stock_30ml', stock30, 'Starting 30ml bottle inventory'],
    ['stock_50ml', stock50, 'Starting 50ml bottle inventory'],
    ['initial_bottles', stock30 + stock50, 'Total starting bottles (30ml + 50ml)'],
    ['initial_alcohol_ml', valOr('initial_alcohol_ml', DEFAULT_SETTINGS.initial_alcohol_ml), 'Starting alcohol stock (ml)'],
    ['initial_oil_ml', valOr('initial_oil_ml', DEFAULT_SETTINGS.initial_oil_ml), 'Starting oil stock (ml)'],
    ['initial_atomizers', valOr('initial_atomizers', stock30 + stock50), 'Starting silver atomizer stock'],
  ];

  sheet.getRange(2, 1, settingsRows.length, 3).setValues(settingsRows);
  sheet.setFrozenRows(1);

  // Catalog selling price reference table (nuza-pricing-costs SSOT)
  var priceHeaderRow = 18;
  sheet.getRange(priceHeaderRow, 1, 1, 6).setValues([[
    'Fragrance ID',
    'Perfume',
    'Nuza Signature 30ml (RM)',
    'Nuza Signature 50ml (RM)',
    'Nuza Intense 30ml (RM)',
    'Nuza Intense 50ml (RM)',
  ]]);
  sheet.getRange(priceHeaderRow, 1, 1, 6).setBackground('#240710').setFontColor('#F6E3B4').setFontWeight('bold');

  var priceRows = [];
  for (var p = 0; p < CATALOG_PRODUCTS.length; p++) {
    var prod = CATALOG_PRODUCTS[p];
    priceRows.push([prod.id, prod.name, prod.s30, prod.s50, prod.i30, prod.i50]);
  }
  sheet.getRange(priceHeaderRow + 1, 1, priceRows.length, 6).setValues(priceRows);
}

function buildHeadlineSumFormula_(sumRange, extraConds) {
  var c = extraConds ? extraConds + ',' : '';
  return (
    '=SUMIFS(' + sumRange + ',' + c + 'Orders!$C$2:$C,"Paid")' +
    '+SUMIFS(' + sumRange + ',' + c + 'Orders!$C$2:$C,"Compounded")' +
    '+SUMIFS(' + sumRange + ',' + c + 'Orders!$C$2:$C,"Delivered")'
  );
}

function buildHeadlineCountFormula_(extraConds) {
  var c = extraConds ? extraConds + ',' : '';
  return (
    '=COUNTIFS(' + c + 'Orders!$C$2:$C,"Paid")' +
    '+COUNTIFS(' + c + 'Orders!$C$2:$C,"Compounded")' +
    '+COUNTIFS(' + c + 'Orders!$C$2:$C,"Delivered")'
  );
}

function buildItemHeadlineSum_(sumRange, extraConds) {
  var c = extraConds ? extraConds + ',' : '';
  return (
    '=SUMIFS(' + sumRange + ',' + c + 'OrderItems!$C$2:$C,"Paid")' +
    '+SUMIFS(' + sumRange + ',' + c + 'OrderItems!$C$2:$C,"Compounded")' +
    '+SUMIFS(' + sumRange + ',' + c + 'OrderItems!$C$2:$C,"Delivered")'
  );
}

function buildSummarySheet_(sheet) {
  sheet.clearContents();
  sheet.clearFormats();

  sheet.getRange('A1:F1').setValues([['NUZA FRAGRANCE HOUSE — LIVE OPERATIONS SUMMARY (Paid + Compounded + Delivered)', '', '', '', '', '']]);
  sheet.getRange('A1:F1').setBackground('#240710').setFontColor('#F6E3B4').setFontWeight('bold').setFontSize(12);

  // Period Summary Table (Day / Week / Month / All Time / Awaiting payment)
  sheet.getRange('A3:F3').setValues([['Period', 'Orders', 'Revenue (RM)', 'Total Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A3:F3').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');

  var periodRows = [
    [
      'Today',
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&TODAY(),Orders!$B$2:$B,"<"&(TODAY()+1)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&TODAY(),Orders!$B$2:$B,"<"&(TODAY()+1)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&TODAY(),Orders!$B$2:$B,"<"&(TODAY()+1)'),
      '=C4-D4',
      '=IF(C4>0,E4/C4,0)',
    ],
    [
      'This Week (Mon–Sun)',
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&(TODAY()-WEEKDAY(TODAY(),3)),Orders!$B$2:$B,"<"&(TODAY()-WEEKDAY(TODAY(),3)+7)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&(TODAY()-WEEKDAY(TODAY(),3)),Orders!$B$2:$B,"<"&(TODAY()-WEEKDAY(TODAY(),3)+7)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&(TODAY()-WEEKDAY(TODAY(),3)),Orders!$B$2:$B,"<"&(TODAY()-WEEKDAY(TODAY(),3)+7)'),
      '=C5-D5',
      '=IF(C5>0,E5/C5,0)',
    ],
    [
      'This Month',
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),Orders!$B$2:$B,"<"&EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),1)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),Orders!$B$2:$B,"<"&EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),1)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&DATE(YEAR(TODAY()),MONTH(TODAY()),1),Orders!$B$2:$B,"<"&EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),1)'),
      '=C6-D6',
      '=IF(C6>0,E6/C6,0)',
    ],
    [
      'All Time (Realized)',
      buildHeadlineCountFormula_('Orders!$A$2:$A,"<>"'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$A$2:$A,"<>"'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$A$2:$A,"<>"'),
      '=C7-D7',
      '=IF(C7>0,E7/C7,0)',
    ],
    [
      'Awaiting payment (Separate)',
      '=COUNTIFS(Orders!$A$2:$A,"<>",Orders!$C$2:$C,"Awaiting payment")',
      '=SUMIFS(Orders!$N$2:$N,Orders!$A$2:$A,"<>",Orders!$C$2:$C,"Awaiting payment")',
      0,
      0,
      0,
    ],
  ];
  sheet.getRange(4, 1, periodRows.length, 6).setValues(periodRows);
  sheet.getRange(4, 3, periodRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(4, 6, periodRows.length, 1).setNumberFormat('0.0%');

  // Signature vs Intense (+ Custom Budget Blend)
  sheet.getRange('A11:F11').setValues([['Product Tier', 'Bottles Sold', 'Revenue (RM)', 'Item Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A11:F11').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var tierNames = ['Nuza Signature', 'Nuza Intense', 'Custom Budget Blend'];
  var tierRows = [];
  for (var t = 0; t < tierNames.length; t++) {
    var r = 12 + t;
    tierRows.push([
      tierNames[t],
      buildItemHeadlineSum_('OrderItems!$J$2:$J', 'OrderItems!$G$2:$G,A' + r),
      buildItemHeadlineSum_('OrderItems!$M$2:$M', 'OrderItems!$G$2:$G,A' + r),
      buildItemHeadlineSum_('OrderItems!$N$2:$N', 'OrderItems!$G$2:$G,A' + r),
      '=C' + r + '-D' + r,
      '=IF(C' + r + '>0,E' + r + '/C' + r + ',0)',
    ]);
  }
  sheet.getRange(12, 1, tierRows.length, 6).setValues(tierRows);
  sheet.getRange(12, 3, tierRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(12, 6, tierRows.length, 1).setNumberFormat('0.0%');

  // By Bottle Size (30ml vs 50ml)
  sheet.getRange('A16:F16').setValues([['Bottle Size (ml)', 'Bottles Sold', 'Revenue (RM)', 'Item Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A16:F16').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var sizes = [30, 50];
  var sizeRows = [];
  for (var s = 0; s < sizes.length; s++) {
    var sr = 17 + s;
    sizeRows.push([
      sizes[s],
      buildItemHeadlineSum_('OrderItems!$J$2:$J', 'OrderItems!$H$2:$H,A' + sr),
      buildItemHeadlineSum_('OrderItems!$M$2:$M', 'OrderItems!$H$2:$H,A' + sr),
      buildItemHeadlineSum_('OrderItems!$N$2:$N', 'OrderItems!$H$2:$H,A' + sr),
      '=C' + sr + '-D' + sr,
      '=IF(C' + sr + '>0,E' + sr + '/C' + sr + ',0)',
    ]);
  }
  sheet.getRange(17, 1, sizeRows.length, 6).setValues(sizeRows);
  sheet.getRange(17, 3, sizeRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(17, 6, sizeRows.length, 1).setNumberFormat('0.0%');

  // By Perfume (All 11 Scents)
  sheet.getRange('A20:F20').setValues([['Perfume', 'Bottles Sold', 'Revenue (RM)', 'Item Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A20:F20').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var perfumeRows = [];
  for (var p = 0; p < CATALOG_PRODUCTS.length; p++) {
    var pr = 21 + p;
    perfumeRows.push([
      CATALOG_PRODUCTS[p].name,
      buildItemHeadlineSum_('OrderItems!$J$2:$J', 'OrderItems!$F$2:$F,A' + pr),
      buildItemHeadlineSum_('OrderItems!$M$2:$M', 'OrderItems!$F$2:$F,A' + pr),
      buildItemHeadlineSum_('OrderItems!$N$2:$N', 'OrderItems!$F$2:$F,A' + pr),
      '=C' + pr + '-D' + pr,
      '=IF(C' + pr + '>0,E' + pr + '/C' + pr + ',0)',
    ]);
  }
  sheet.getRange(21, 1, perfumeRows.length, 6).setValues(perfumeRows);
  sheet.getRange(21, 3, perfumeRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(21, 6, perfumeRows.length, 1).setNumberFormat('0.0%');

  // Free Delivery vs Campus Pickup
  sheet.getRange('A33:F33').setValues([['Delivery Type', 'Orders', 'Revenue (RM)', 'Total Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A33:F33').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var zoneRows = [
    [
      'Free Delivery',
      buildHeadlineCountFormula_('Orders!$H$2:$H,TRUE'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$H$2:$H,TRUE'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$H$2:$H,TRUE'),
      '=C34-D34',
      '=IF(C34>0,E34/C34,0)',
    ],
    [
      'Campus Pickup (Other)',
      buildHeadlineCountFormula_('Orders!$H$2:$H,FALSE'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$H$2:$H,FALSE'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$H$2:$H,FALSE'),
      '=C35-D35',
      '=IF(C35>0,E35/C35,0)',
    ],
  ];
  sheet.getRange(34, 1, zoneRows.length, 6).setValues(zoneRows);
  sheet.getRange(34, 3, zoneRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(34, 6, zoneRows.length, 1).setNumberFormat('0.0%');

  // Rolling Daily Breakdown (Last 14 Days)
  sheet.getRange('A37:F37').setValues([['By Day (Last 14 Days)', 'Orders', 'Revenue (RM)', 'Total Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A37:F37').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var dayRows = [];
  for (var d = 0; d < 14; d++) {
    var dr = 38 + d;
    dayRows.push([
      '=TODAY()-' + d,
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&A' + dr + ',Orders!$B$2:$B,"<"&(A' + dr + '+1)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&A' + dr + ',Orders!$B$2:$B,"<"&(A' + dr + '+1)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&A' + dr + ',Orders!$B$2:$B,"<"&(A' + dr + '+1)'),
      '=C' + dr + '-D' + dr,
      '=IF(C' + dr + '>0,E' + dr + '/C' + dr + ',0)',
    ]);
  }
  sheet.getRange(38, 1, dayRows.length, 6).setValues(dayRows);
  sheet.getRange(38, 1, dayRows.length, 1).setNumberFormat('yyyy-mm-dd');
  sheet.getRange(38, 3, dayRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(38, 6, dayRows.length, 1).setNumberFormat('0.0%');

  // Rolling Weekly Breakdown (Last 8 Weeks)
  sheet.getRange('A53:F53').setValues([['By Week (Week Starting Mon)', 'Orders', 'Revenue (RM)', 'Total Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A53:F53').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var weekRows = [];
  for (var w = 0; w < 8; w++) {
    var wr = 54 + w;
    weekRows.push([
      '=TODAY()-WEEKDAY(TODAY(),3)-' + (w * 7),
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&A' + wr + ',Orders!$B$2:$B,"<"&(A' + wr + '+7)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&A' + wr + ',Orders!$B$2:$B,"<"&(A' + wr + '+7)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&A' + wr + ',Orders!$B$2:$B,"<"&(A' + wr + '+7)'),
      '=C' + wr + '-D' + wr,
      '=IF(C' + wr + '>0,E' + wr + '/C' + wr + ',0)',
    ]);
  }
  sheet.getRange(54, 1, weekRows.length, 6).setValues(weekRows);
  sheet.getRange(54, 1, weekRows.length, 1).setNumberFormat('yyyy-mm-dd');
  sheet.getRange(54, 3, weekRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(54, 6, weekRows.length, 1).setNumberFormat('0.0%');

  // Rolling Monthly Breakdown (Last 6 Months)
  sheet.getRange('A63:F63').setValues([['By Month', 'Orders', 'Revenue (RM)', 'Total Cost (RM)', 'Profit (RM)', 'Margin %']]);
  sheet.getRange('A63:F63').setBackground('#1d050c').setFontColor('#F6E3B4').setFontWeight('bold');
  var monthRows = [];
  for (var m = 0; m < 6; m++) {
    var mr = 64 + m;
    monthRows.push([
      '=EDATE(DATE(YEAR(TODAY()),MONTH(TODAY()),1),-' + m + ')',
      buildHeadlineCountFormula_('Orders!$B$2:$B,">="&A' + mr + ',Orders!$B$2:$B,"<"&EDATE(A' + mr + ',1)'),
      buildHeadlineSumFormula_('Orders!$N$2:$N', 'Orders!$B$2:$B,">="&A' + mr + ',Orders!$B$2:$B,"<"&EDATE(A' + mr + ',1)'),
      buildHeadlineSumFormula_('Orders!$Q$2:$Q', 'Orders!$B$2:$B,">="&A' + mr + ',Orders!$B$2:$B,"<"&EDATE(A' + mr + ',1)'),
      '=C' + mr + '-D' + mr,
      '=IF(C' + mr + '>0,E' + mr + '/C' + mr + ',0)',
    ]);
  }
  sheet.getRange(64, 1, monthRows.length, 6).setValues(monthRows);
  sheet.getRange(64, 1, monthRows.length, 1).setNumberFormat('yyyy-mm');
  sheet.getRange(64, 3, monthRows.length, 3).setNumberFormat('"RM "#,##0.00');
  sheet.getRange(64, 6, monthRows.length, 1).setNumberFormat('0.0%');
}

/**
 * Public endpoint: returns ONLY remaining bottle counts per size (`30ml` and `50ml`)
 * and zero order/customer/custom-size data.
 */
function doGet(e) {
  var action = e && e.parameter && e.parameter.action ? String(e.parameter.action) : 'stock';
  if (action === 'stock' || action === '') {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = ss.getSheetByName('Orders');
    var itemsSheet = ss.getSheetByName('OrderItems');
    var settingsSheet = ss.getSheetByName('Settings');
    if (!settingsSheet) {
      return jsonOut_({
        ok: true,
        stockBySize: {
          '30ml': { size: '30ml', total: 50, taken: 0, left: 50 },
          '50ml': { size: '50ml', total: 50, taken: 0, left: 50 },
        },
        updatedAt: new Date().toISOString(),
      });
    }
    var settings = readSettingsMap_(settingsSheet);
    var fullStock = computeStockBySize_(ordersSheet, itemsSheet, settings);
    return jsonOut_({
      ok: true,
      stockBySize: toPublicStockBySize_(fullStock),
      updatedAt: new Date().toISOString(),
    });
  }

  return jsonOut_({
    ok: true,
    service: 'nuza-sheets-webapp',
    timestamp: new Date().toISOString(),
  });
}

function doPost(e) {
  try {
    var raw = e && e.postData && e.postData.contents ? String(e.postData.contents) : '';
    if (!raw || raw.length > 65536) {
      return jsonOut_({ ok: false, error: 'Invalid or oversized request payload.' });
    }
    var payload = JSON.parse(raw);
    if (!payload || typeof payload !== 'object') {
      return jsonOut_({ ok: false, error: 'Invalid JSON body.' });
    }

    var action = cleanStr_(payload.action, 40);
    if (action === 'createOrder') {
      return handleCreateOrder_(payload);
    }
    if (action === 'validateVoucher') {
      return handleValidateVoucher_(payload);
    }

    // All founder actions require server-verified Script Property token
    if (!isTokenValid_(payload.token)) {
      return jsonOut_({
        ok: false,
        unauthorized: true,
        error: 'Unauthorized: Invalid or missing DASHBOARD_TOKEN.',
      });
    }

    if (action === 'dashboard') {
      return handleGetDashboard_();
    }
    if (action === 'updateStatus') {
      return handleUpdateStatus_(payload);
    }
    if (action === 'updateCustomCost') {
      return handleUpdateCustomCost_(payload);
    }
    if (action === 'saveStock') {
      return handleSaveStock_(payload);
    }
    if (action === 'reissueVoucher') {
      return handleReissueVoucher_(payload);
    }

    return jsonOut_({ ok: false, error: 'Unsupported action.' });
  } catch (err) {
    return jsonOut_({
      ok: false,
      error: err && err.message ? String(err.message) : 'Unexpected server error.',
    });
  }
}

function jsonOut_(obj) {
  return ContentService
    .createTextOutput(JSON.stringify(obj))
    .setMimeType(ContentService.MimeType.JSON);
}

function isTokenValid_(candidate) {
  var expected = PropertiesService.getScriptProperties().getProperty('DASHBOARD_TOKEN');
  if (!expected || !candidate) return false;
  var a = String(candidate).trim();
  var b = String(expected).trim();
  if (!a || a.length !== b.length) return false;
  var diff = 0;
  for (var i = 0; i < a.length; i++) {
    diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return diff === 0;
}

function cleanStr_(val, maxLen) {
  if (val === null || val === undefined) return '';
  var s = String(val).replace(/[\r\n\t]+/g, ' ').trim();
  if (maxLen && s.length > maxLen) {
    s = s.slice(0, maxLen);
  }
  return s;
}

function sanitizeCell_(val) {
  if (val === null || val === undefined) return '';
  if (typeof val === 'number' || typeof val === 'boolean' || val instanceof Date) {
    return val;
  }
  var s = String(val).trim();
  if (!s) return '';
  if (/^[\s]*[=+\-@\t\r]/.test(s)) {
    return "'" + s;
  }
  return s;
}

function unsanitizeCell_(val) {
  if (val === null || val === undefined) return '';
  var s = String(val);
  if (s.charAt(0) === "'" && s.length > 1 && /^[=+\-@]/.test(s.charAt(1))) {
    return s.slice(1);
  }
  return s;
}

function normalizeStatus_(raw) {
  var cleaned = cleanStr_(raw, 40).toLowerCase();
  if (!cleaned || cleaned === 'pending' || cleaned === 'awaiting payment' || cleaned === 'awaiting payment confirmation') {
    return 'Awaiting payment';
  }
  if (cleaned === 'paid') return 'Paid';
  if (cleaned === 'compounded') return 'Compounded';
  if (cleaned === 'collected' || cleaned === 'delivered') return 'Delivered';
  if (cleaned === 'ghosted') return 'Ghosted';
  return 'Awaiting payment';
}

function getStatusListFromSettings_(settings) {
  var raw = String(settings.order_statuses || DEFAULT_SETTINGS.order_statuses || '');
  var parts = raw.split(',').map(function (s) { return s.trim(); }).filter(Boolean);
  return parts.length > 0 ? parts : DEFAULT_STATUSES_LIST;
}

function readSettingsMap_(settingsSheet) {
  var out = {};
  for (var k in DEFAULT_SETTINGS) {
    if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, k)) {
      out[k] = DEFAULT_SETTINGS[k];
    }
  }
  var lastRow = settingsSheet.getLastRow();
  if (lastRow >= 2) {
    var rows = settingsSheet.getRange(2, 1, Math.min(lastRow - 1, 16), 2).getValues();
    for (var i = 0; i < rows.length; i++) {
      var key = String(rows[i][0] || '').trim();
      var val = rows[i][1];
      if (key && val !== '' && val !== null && val !== undefined) {
        out[key] = typeof DEFAULT_SETTINGS[key] === 'number' ? Number(val) : String(val).trim();
      }
    }
  }
  return out;
}

function toFrontendCostSettings_(settings) {
  return {
    oilCostPerMl: Number(settings.oil_cost_per_ml || DEFAULT_SETTINGS.oil_cost_per_ml),
    alcoholCostPerMl: Number(settings.alcohol_cost_per_ml || DEFAULT_SETTINGS.alcohol_cost_per_ml),
    bottleSetCost: Number(settings.bottle_set_cost || DEFAULT_SETTINGS.bottle_set_cost),
    perfumeBagCost: Number(settings.perfume_bag_cost || DEFAULT_SETTINGS.perfume_bag_cost),
    extraCostPerOrder: Number(settings.extra_cost_per_order || 0),
    bagMode: String(settings.bag_mode || 'per_bottle') === 'per_order' ? 'per_order' : 'per_bottle',
  };
}

function getCatalogProduct_(id) {
  for (var i = 0; i < CATALOG_PRODUCTS.length; i++) {
    if (CATALOG_PRODUCTS[i].id === id) return CATALOG_PRODUCTS[i];
  }
  return null;
}

/** Full precision unit cost (never rounds intermediate values). */
function computeUnitCostRM_(sizeMl, concPercent, settings) {
  var oilFraction = concPercent > 1 ? concPercent / 100 : concPercent;
  var alcoholFraction = 1 - oilFraction;
  var bagCost = String(settings.bag_mode) === 'per_order' ? 0 : Number(settings.perfume_bag_cost);
  return (
    sizeMl * oilFraction * Number(settings.oil_cost_per_ml) +
    sizeMl * alcoholFraction * Number(settings.alcohol_cost_per_ml) +
    Number(settings.bottle_set_cost) +
    bagCost
  );
}

function computeStockBySize_(ordersSheet, itemsSheet, settings) {
  var total30 = Math.max(0, Math.round(Number(settings.stock_30ml !== undefined ? settings.stock_30ml : 50)));
  var total50 = Math.max(0, Math.round(Number(settings.stock_50ml !== undefined ? settings.stock_50ml : 50)));

  var orderStatusById = {};
  if (ordersSheet && ordersSheet.getLastRow() >= 2) {
    var oRows = ordersSheet.getRange(2, 1, ordersSheet.getLastRow() - 1, 3).getValues();
    for (var i = 0; i < oRows.length; i++) {
      var oid = unsanitizeCell_(oRows[i][0]);
      if (oid) {
        orderStatusById[oid] = normalizeStatus_(oRows[i][2]);
      }
    }
  }

  var taken30 = 0;
  var taken50 = 0;
  if (itemsSheet && itemsSheet.getLastRow() >= 2) {
    var iRows = itemsSheet.getRange(2, 1, itemsSheet.getLastRow() - 1, 10).getValues();
    for (var j = 0; j < iRows.length; j++) {
      var itemOid = unsanitizeCell_(iRows[j][0]);
      var status = itemOid && orderStatusById[itemOid] ? orderStatusById[itemOid] : normalizeStatus_(iRows[j][2]);
      if (status === 'Ghosted') continue;
      var itemType = String(iRows[j][3] || 'standard') === 'custom' ? 'custom' : 'standard';
      var qty = Math.max(0, Math.round(Number(iRows[j][9] || 0)));
      var sizeMl = Number(iRows[j][7] || 0);
      if (itemType === 'custom') {
        if (sizeMl > 30) {
          taken50 += qty;
        } else {
          taken30 += qty;
        }
      } else if (sizeMl === 30) {
        taken30 += qty;
      } else {
        taken50 += qty;
      }
    }
  }

  var rawLeft30 = total30 - taken30;
  var rawLeft50 = total50 - taken50;
  return {
    '30ml': { size: '30ml', total: total30, taken: taken30, left: Math.max(0, rawLeft30), rawLeft: rawLeft30 },
    '50ml': { size: '50ml', total: total50, taken: taken50, left: Math.max(0, rawLeft50), rawLeft: rawLeft50 },
  };
}

function toPublicStockBySize_(fullStock) {
  return {
    '30ml': {
      size: '30ml',
      total: fullStock['30ml'].total,
      taken: fullStock['30ml'].taken,
      left: fullStock['30ml'].left,
    },
    '50ml': {
      size: '50ml',
      total: fullStock['50ml'].total,
      taken: fullStock['50ml'].taken,
      left: fullStock['50ml'].left,
    },
  };
}

function handleCreateOrder_(payload) {
  var honeypot = cleanStr_(payload.websiteHp || payload.website || payload.company || '', 120);
  if (honeypot) {
    return jsonOut_({ ok: false, error: 'Order rejected.' });
  }

  var studentName = cleanStr_(payload.studentName, 80);
  var studentPhone = cleanStr_(payload.studentPhone, 24);
  var studentEmail = cleanStr_(payload.studentEmail, 120);
  var deliveryAreaRaw = cleanStr_(payload.deliveryArea, 60);
  var collegeHostel = cleanStr_(payload.collegeHostel, 80);
  var pickupStation = cleanStr_(payload.pickupStation, 80) || 'Arked Meranti';
  var discountCode = cleanStr_(payload.discountCode, 32).toUpperCase();
  var notes = cleanStr_(payload.notes, 300);
  var clientRequestId = cleanStr_(payload.clientRequestId, 64);

  if (!studentName || studentName.length < 2) {
    return jsonOut_({ ok: false, error: 'Customer name is required.' });
  }
  if (!studentPhone || studentPhone.replace(/\D/g, '').length < 8) {
    return jsonOut_({ ok: false, error: 'Valid phone number is required.' });
  }
  if (!Array.isArray(payload.items) || payload.items.length === 0 || payload.items.length > 20) {
    return jsonOut_({ ok: false, error: 'Order must contain 1 to 20 items.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = ss.getSheetByName('Orders');
    var itemsSheet = ss.getSheetByName('OrderItems');
    var settingsSheet = ss.getSheetByName('Settings');
    if (!ordersSheet || !itemsSheet || !settingsSheet) {
      setup();
      ordersSheet = ss.getSheetByName('Orders');
      itemsSheet = ss.getSheetByName('OrderItems');
      settingsSheet = ss.getSheetByName('Settings');
    }

    var settings = readSettingsMap_(settingsSheet);
    var ordersLastRow = ordersSheet.getLastRow();
    var vouchersSheet = getOrCreateSheet_(ss, 'Vouchers');

    if (clientRequestId && ordersLastRow >= 2) {
      var existingIdRows = ordersSheet.getRange(2, 1, ordersLastRow - 1, 24).getValues();
      for (var r = 0; r < existingIdRows.length; r++) {
        if (unsanitizeCell_(existingIdRows[r][23]) === clientRequestId) {
          var dupStock = computeStockBySize_(ordersSheet, itemsSheet, settings);
          return jsonOut_({
            ok: true,
            duplicate: true,
            orderId: unsanitizeCell_(existingIdRows[r][0]),
            certificateRange: unsanitizeCell_(existingIdRows[r][20]),
            status: normalizeStatus_(existingIdRows[r][2]),
            stockBySize: toPublicStockBySize_(dupStock),
          });
        }
      }
    }

    // Validate voucher inside LockService before modifying inventory or orders
    var matchedVoucher = null;
    if (discountCode) {
      matchedVoucher = findVoucherByCode_(vouchersSheet, discountCode);
      if (!matchedVoucher) {
        return jsonOut_({
          ok: false,
          voucherError: true,
          error: 'Invalid voucher code. Please check your email.',
        });
      }
      if (matchedVoucher.status === 'Used') {
        return jsonOut_({
          ok: false,
          voucherError: true,
          used: true,
          error: 'This code has already been used',
        });
      }
    }

    // Re-check remaining stock per size inside LockService before creating order
    var currentStock = computeStockBySize_(ordersSheet, itemsSheet, settings);
    var reqNeed30 = 0;
    var reqNeed50 = 0;
    var hasCustomReq = false;
    for (var sIdx = 0; sIdx < payload.items.length; sIdx++) {
      var reqItem = payload.items[sIdx];
      if (!reqItem || typeof reqItem !== 'object') continue;
      var reqQty = Math.max(1, Math.min(50, Math.round(Number(reqItem.quantity) || 1)));
      if (reqItem.type === 'custom') {
        hasCustomReq = true;
        reqNeed30 += reqQty;
      } else if (reqItem.size === '30ml') {
        reqNeed30 += reqQty;
      } else {
        reqNeed50 += reqQty;
      }
    }

    if (reqNeed30 > currentStock['30ml'].left) {
      var msg30 = hasCustomReq && reqNeed30 === 1 && currentStock['30ml'].left === 0
        ? 'Custom Budget Blend is currently unavailable for Drop 01.'
        : (currentStock['30ml'].left === 0
            ? '30ml bottles are sold out for Drop 01.'
            : 'Only ' + currentStock['30ml'].left + ' bottle(s) of 30ml left.');
      return jsonOut_({
        ok: false,
        stockError: true,
        error: msg30,
        stockBySize: toPublicStockBySize_(currentStock),
      });
    }
    if (reqNeed50 > currentStock['50ml'].left) {
      var msg50 = currentStock['50ml'].left === 0
        ? '50ml bottles are sold out for Drop 01.'
        : 'Only ' + currentStock['50ml'].left + ' bottle(s) of 50ml left.';
      return jsonOut_({
        ok: false,
        stockError: true,
        error: msg50,
        stockBySize: toPublicStockBySize_(currentStock),
      });
    }

    var now = new Date();
    var yymmdd = Utilities.formatDate(now, TIMEZONE, 'yyMMdd');
    var prefix = 'NUZA-' + yymmdd + '-';
    var maxSeq = 0;
    var activeBottlesBefore = 0;

    if (ordersLastRow >= 2) {
      var existingOrders = ordersSheet.getRange(2, 1, ordersLastRow - 1, 18).getValues();
      for (var i = 0; i < existingOrders.length; i++) {
        var existingOrderId = unsanitizeCell_(existingOrders[i][0]);
        if (existingOrderId.indexOf(prefix) === 0) {
          var tail = parseInt(existingOrderId.slice(prefix.length), 10);
          if (!isNaN(tail) && tail > maxSeq) maxSeq = tail;
        }
        var rowStatus = normalizeStatus_(existingOrders[i][2]);
        if (rowStatus !== 'Ghosted') {
          activeBottlesBefore += Number(existingOrders[i][17] || 0);
        }
      }
    }

    var orderId = prefix + String(maxSeq + 1).padStart(3, '0');
    var initialStatus = 'Awaiting payment';

    var freeZones = String(settings.free_delivery_areas || '')
      .split(',')
      .map(function (z) { return z.trim().toLowerCase(); })
      .filter(Boolean);
    var utmHostelZones = String(settings.utm_hostel_delivery_areas || 'UTM Hostels')
      .split(',')
      .map(function (z) { return z.trim().toLowerCase(); })
      .filter(Boolean);
    var isFreeDelivery = freeZones.indexOf(deliveryAreaRaw.toLowerCase()) !== -1;
    var isUtmHostelDelivery = !isFreeDelivery && utmHostelZones.indexOf(deliveryAreaRaw.toLowerCase()) !== -1;
    var normalizedArea = isFreeDelivery ? deliveryAreaRaw : (isUtmHostelDelivery ? 'UTM Hostels' : 'Other area');
    var deliveryFee = isUtmHostelDelivery ? Math.max(0, Number(settings.utm_hostel_delivery_fee || 3)) : 0;
    var deliveryStatus = isFreeDelivery
      ? 'Delivery: Free'
      : (isUtmHostelDelivery ? 'UTM Hostels Delivery (RM ' + deliveryFee + ')' : 'Campus Pickup (RM 0)');
    var effectiveStation = isUtmHostelDelivery ? (collegeHostel || pickupStation || 'UTM Hostels') : pickupStation;

    var subtotal = 0;
    var totalBottles = 0;
    var totalOilMl = 0;
    var totalAlcoholMl = 0;
    var itemsUnitCostTotal = 0;
    var hasUncostedCustom = false;
    var itemRows = [];
    var itemSummaries = [];

    for (var idx = 0; idx < payload.items.length; idx++) {
      var item = payload.items[idx];
      if (!item || typeof item !== 'object') {
        return jsonOut_({ ok: false, error: 'Invalid item entry.' });
      }
      var qty = Math.max(1, Math.min(50, Math.round(Number(item.quantity) || 1)));
      var itemType = item.type === 'custom' ? 'custom' : 'standard';
      var prod = getCatalogProduct_(cleanStr_(item.fragranceId, 60));

      if (itemType === 'custom') {
        var customName = prod ? prod.name : cleanStr_(item.fragranceName, 60);
        var budget = Math.max(10, Math.round(Number(item.budget || item.price) || 10));
        var lineRevCustom = budget * qty;
        var customNotes = cleanStr_(item.notes, 200);

        subtotal += lineRevCustom;
        totalBottles += qty;
        hasUncostedCustom = true;

        // custom-blend-rules: oil% and ml volume MUST remain blank/null on custom rows until founder enters them
        itemRows.push([
          sanitizeCell_(orderId),
          now,
          initialStatus,
          'custom',
          sanitizeCell_(prod ? prod.id : cleanStr_(item.fragranceId, 60)),
          sanitizeCell_(customName),
          'Custom Budget Blend',
          '',
          '',
          qty,
          budget,
          '',
          lineRevCustom,
          '',
          '',
          sanitizeCell_(customNotes),
        ]);
        itemSummaries.push('Custom Budget Blend: ' + customName + ' | RM ' + budget + ' x' + qty);
      } else {
        if (!prod) {
          return jsonOut_({ ok: false, error: 'Unknown catalog fragrance ID.' });
        }
        var sizeStr = item.size === '30ml' ? '30ml' : '50ml';
        var sizeMl = sizeStr === '30ml' ? 30 : 50;
        var conc = Number(item.concentration) === 50 ? 50 : 30;
        var tierName = conc === 50 ? 'Nuza Intense' : 'Nuza Signature';
        var unitPrice = conc === 50
          ? (sizeMl === 30 ? prod.i30 : prod.i50)
          : (sizeMl === 30 ? prod.s30 : prod.s50);
        var unitCost = computeUnitCostRM_(sizeMl, conc, settings);

        var lineRev = unitPrice * qty;
        var lineCost = unitCost * qty;
        var lineProfit = lineRev - lineCost;

        subtotal += lineRev;
        totalBottles += qty;
        itemsUnitCostTotal += lineCost;
        totalOilMl += (sizeMl * conc * qty) / 100;
        totalAlcoholMl += (sizeMl * (100 - conc) * qty) / 100;

        itemRows.push([
          sanitizeCell_(orderId),
          now,
          initialStatus,
          'standard',
          sanitizeCell_(prod.id),
          sanitizeCell_(prod.name),
          tierName,
          sizeMl,
          conc,
          qty,
          unitPrice,
          unitCost,
          lineRev,
          lineCost,
          lineProfit,
          '',
        ]);
        itemSummaries.push(prod.name + ' · ' + tierName + ' (' + sizeStr + ', ' + conc + '% oil) x' + qty);
      }
    }

    var safeDiscount = matchedVoucher
      ? Math.min(subtotal, Math.round(subtotal * (matchedVoucher.discountPercent / 100)))
      : 0;
    var finalTotal = Math.max(0, Math.round((subtotal - safeDiscount + deliveryFee) * 100) / 100);
    var extraOrderCost = Math.max(0, Number(settings.extra_cost_per_order) || 0);
    var perOrderBagExtra = String(settings.bag_mode) === 'per_order' ? Number(settings.perfume_bag_cost) : 0;
    var orderTotalCost = hasUncostedCustom ? '' : (itemsUnitCostTotal + extraOrderCost + perOrderBagExtra);

    var maxCap = (Number(settings.stock_30ml) || 50) + (Number(settings.stock_50ml) || 50);
    var startSerial = Math.min(maxCap, activeBottlesBefore + 1);
    var endSerial = Math.min(maxCap, activeBottlesBefore + Math.max(1, totalBottles));
    var certRange = totalBottles <= 1 || startSerial === endSerial
      ? '#' + String(startSerial).padStart(2, '0') + '/' + maxCap
      : '#' + String(startSerial).padStart(2, '0') + '/' + maxCap + ' – #' + String(endSerial).padStart(2, '0') + '/' + maxCap;

    var nextOrderRow = ordersLastRow + 1;
    var orderRow = [
      sanitizeCell_(orderId),
      now,
      initialStatus,
      sanitizeCell_(studentName),
      sanitizeCell_(studentPhone),
      sanitizeCell_(studentEmail),
      sanitizeCell_(normalizedArea),
      isFreeDelivery,
      deliveryStatus,
      sanitizeCell_(effectiveStation),
      sanitizeCell_(discountCode),
      safeDiscount,
      subtotal,
      finalTotal,
      extraOrderCost + perOrderBagExtra,
      hasUncostedCustom ? '' : itemsUnitCostTotal,
      orderTotalCost,
      totalBottles,
      Math.round(totalOilMl * 10) / 10,
      Math.round(totalAlcoholMl * 10) / 10,
      sanitizeCell_(certRange),
      sanitizeCell_(itemSummaries.join(' | ')),
      sanitizeCell_(notes),
      sanitizeCell_(clientRequestId),
    ];

    ordersSheet.getRange(nextOrderRow, 1, 1, ORDERS_HEADERS.length).setValues([orderRow]);
    ordersSheet.getRange(nextOrderRow, 2).setNumberFormat('yyyy-mm-dd hh:mm:ss');

    if (itemRows.length > 0) {
      var nextItemRow = itemsSheet.getLastRow() + 1;
      itemsSheet.getRange(nextItemRow, 1, itemRows.length, ORDER_ITEMS_HEADERS.length).setValues(itemRows);
      itemsSheet.getRange(nextItemRow, 2, itemRows.length, 1).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }

    // Mark voucher Used inside the same LockService lock
    if (matchedVoucher) {
      vouchersSheet.getRange(matchedVoucher.rowNum, 5, 1, 3).setValues([['Used', now, sanitizeCell_(orderId)]]);
      vouchersSheet.getRange(matchedVoucher.rowNum, 6).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }

    var afterStock = computeStockBySize_(ordersSheet, itemsSheet, settings);

    return jsonOut_({
      ok: true,
      orderId: orderId,
      createdAt: now.toISOString(),
      certificateRange: certRange,
      status: initialStatus,
      totalPrice: finalTotal,
      stockBySize: toPublicStockBySize_(afterStock),
    });
  } finally {
    lock.releaseLock();
  }
}

function handleGetDashboard_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ordersSheet = ss.getSheetByName('Orders');
  var itemsSheet = ss.getSheetByName('OrderItems');
  var settingsSheet = ss.getSheetByName('Settings');
  if (!ordersSheet || !itemsSheet || !settingsSheet) {
    setup();
    ordersSheet = ss.getSheetByName('Orders');
    itemsSheet = ss.getSheetByName('OrderItems');
    settingsSheet = ss.getSheetByName('Settings');
  }

  var settings = readSettingsMap_(settingsSheet);
  var stockBySize = computeStockBySize_(ordersSheet, itemsSheet, settings);
  var itemsByOrderId = {};
  var itemsLastRow = itemsSheet.getLastRow();
  if (itemsLastRow >= 2) {
    var rawItems = itemsSheet.getRange(2, 1, itemsLastRow - 1, ORDER_ITEMS_HEADERS.length).getValues();
    for (var i = 0; i < rawItems.length; i++) {
      var row = rawItems[i];
      var oid = unsanitizeCell_(row[0]);
      if (!oid) continue;
      if (!itemsByOrderId[oid]) itemsByOrderId[oid] = [];

      var itemType = String(row[3] || 'standard') === 'custom' ? 'custom' : 'standard';
      var qty = Number(row[9] || 1);
      var unitPrice = Number(row[10] || 0);
      if (itemType === 'custom') {
        var fName = unsanitizeCell_(row[5]);
        var hasMl = row[7] !== '' && row[7] !== null && !isNaN(Number(row[7])) && Number(row[7]) > 0;
        var hasOil = row[8] !== '' && row[8] !== null && !isNaN(Number(row[8]));
        var hasUnitCost = row[11] !== '' && row[11] !== null && !isNaN(Number(row[11]));
        itemsByOrderId[oid].push({
          type: 'custom',
          fragranceId: unsanitizeCell_(row[4]),
          fragranceName: fName,
          fullName: 'Custom Budget Blend: ' + fName + ' | RM ' + Math.round(unitPrice),
          brand: 'NUZA Bespoke',
          budget: unitPrice,
          notes: unsanitizeCell_(row[15]) || undefined,
          price: unitPrice,
          quantity: qty,
          oilPercent: null,
          volume: null,
          actualMl: hasMl ? Number(row[7]) : null,
          actualOilPercent: hasOil ? Number(row[8]) : null,
          unitCost: hasUnitCost ? Number(row[11]) : null,
        });
      } else {
        var sizeNum = Number(row[7] || 50);
        var concNum = Number(row[8] || 30) === 50 ? 50 : 30;
        var prod = getCatalogProduct_(unsanitizeCell_(row[4]));
        itemsByOrderId[oid].push({
          type: 'standard',
          fragranceId: unsanitizeCell_(row[4]),
          fragranceName: unsanitizeCell_(row[5]),
          fullName: unsanitizeCell_(row[5]),
          brand: prod ? 'NUZA Studio' : 'NUZA',
          size: sizeNum === 30 ? '30ml' : '50ml',
          tierName: unsanitizeCell_(row[6]) || (concNum === 50 ? 'Nuza Intense' : 'Nuza Signature'),
          concentration: concNum,
          price: unitPrice,
          quantity: qty,
          unitCost: row[11] !== '' && row[11] !== null ? Number(row[11]) : undefined,
        });
      }
    }
  }

  var orders = [];
  var ordersLastRow = ordersSheet.getLastRow();
  if (ordersLastRow >= 2) {
    var rawOrders = ordersSheet.getRange(2, 1, ordersLastRow - 1, ORDERS_HEADERS.length).getValues();
    for (var j = rawOrders.length - 1; j >= 0; j--) {
      var o = rawOrders[j];
      var id = unsanitizeCell_(o[0]);
      if (!id) continue;
      var ts = o[1] instanceof Date ? o[1].toISOString() : String(o[1] || '');
      var dArea = unsanitizeCell_(o[6]) || 'Other area';
      var isFree = o[7] === true || String(o[7]).toUpperCase() === 'TRUE';
      var isUtmHostel = dArea === 'UTM Hostels';
      orders.push({
        id: id,
        timestamp: ts,
        status: normalizeStatus_(o[2]),
        studentName: unsanitizeCell_(o[3]),
        studentPhone: unsanitizeCell_(o[4]),
        studentEmail: unsanitizeCell_(o[5]) || undefined,
        collegeHostel: isUtmHostel ? (unsanitizeCell_(o[9]) || 'UTM Hostels') : 'Campus Hub',
        deliveryArea: dArea,
        deliveryFee: isUtmHostel ? Number(settings.utm_hostel_delivery_fee || 3) : 0,
        deliveryFree: isFree,
        deliveryStatus: unsanitizeCell_(o[8]) || undefined,
        pickupStation: unsanitizeCell_(o[9]) || 'Arked Meranti',
        discountCode: unsanitizeCell_(o[10]) || undefined,
        discountAmount: Number(o[11] || 0),
        originalPrice: Number(o[12] || 0),
        totalPrice: Number(o[13] || 0),
        extraOrderCost: Number(o[14] || 0),
        totalBottles: Number(o[17] || 0),
        oilConsumedMl: Number(o[18] || 0),
        alcoholConsumedMl: Number(o[19] || 0),
        certificateRange: unsanitizeCell_(o[20]) || undefined,
        notes: unsanitizeCell_(o[22]) || '',
        items: itemsByOrderId[id] || [],
        syncState: 'synced',
      });
    }
  }

  var stock30 = Number(settings.stock_30ml !== undefined ? settings.stock_30ml : 50);
  var stock50 = Number(settings.stock_50ml !== undefined ? settings.stock_50ml : 50);
  var costSettings = toFrontendCostSettings_(settings);
  var vouchersSheet = ss.getSheetByName('Vouchers');
  var vouchers = readAllVouchers_(vouchersSheet);

  return jsonOut_({
    ok: true,
    orders: orders,
    vouchers: vouchers,
    labStock: {
      initialBottles: stock30 + stock50,
      initialBottles30ml: stock30,
      initialBottles50ml: stock50,
      initialAlcoholMl: Number(settings.initial_alcohol_ml || 11000),
      initialOilMl: Number(settings.initial_oil_ml || 11000),
      initialAtomizers: Number(settings.initial_atomizers || (stock30 + stock50)),
    },
    stockBySize: stockBySize,
    costSettings: costSettings,
    settings: costSettings,
    statuses: getStatusListFromSettings_(settings),
    serverTime: new Date().toISOString(),
  });
}

function handleUpdateStatus_(payload) {
  var orderId = cleanStr_(payload.orderId, 40);
  var status = normalizeStatus_(payload.status);

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = ss.getSheetByName('Orders');
    var itemsSheet = ss.getSheetByName('OrderItems');
    var settingsSheet = ss.getSheetByName('Settings');
    if (!ordersSheet) return jsonOut_({ ok: false, error: 'Orders sheet not found.' });

    var settings = settingsSheet ? readSettingsMap_(settingsSheet) : DEFAULT_SETTINGS;
    var allowed = getStatusListFromSettings_(settings);
    if (!orderId || allowed.indexOf(status) === -1) {
      return jsonOut_({ ok: false, error: 'Invalid orderId or status.' });
    }

    var found = false;
    var ordersLastRow = ordersSheet.getLastRow();
    if (ordersLastRow >= 2) {
      var orderIds = ordersSheet.getRange(2, 1, ordersLastRow - 1, 1).getValues();
      for (var i = 0; i < orderIds.length; i++) {
        if (unsanitizeCell_(orderIds[i][0]) === orderId) {
          ordersSheet.getRange(i + 2, 3).setValue(status);
          found = true;
          break;
        }
      }
    }

    if (itemsSheet && itemsSheet.getLastRow() >= 2) {
      var itemIds = itemsSheet.getRange(2, 1, itemsSheet.getLastRow() - 1, 1).getValues();
      for (var j = 0; j < itemIds.length; j++) {
        if (unsanitizeCell_(itemIds[j][0]) === orderId) {
          itemsSheet.getRange(j + 2, 3).setValue(status);
        }
      }
    }

    var stockBySize = computeStockBySize_(ordersSheet, itemsSheet, settings);
    return jsonOut_({ ok: found, orderId: orderId, status: status, stockBySize: stockBySize });
  } finally {
    lock.releaseLock();
  }
}

function handleUpdateCustomCost_(payload) {
  var orderId = cleanStr_(payload.orderId, 40);
  var itemIndex = Number(payload.itemIndex);
  var actualMl = Number(payload.actualMl);
  var actualOilPercent = Number(payload.actualOilPercent);
  var force = Boolean(payload.force);

  if (!orderId || isNaN(itemIndex) || itemIndex < 0) {
    return jsonOut_({ ok: false, error: 'Invalid orderId or itemIndex.' });
  }
  if (!isFinite(actualMl) || actualMl <= 0) {
    return jsonOut_({ ok: false, error: 'Volume (ml) must be greater than 0.' });
  }
  if (!isFinite(actualOilPercent) || actualOilPercent < 0 || actualOilPercent > 100) {
    return jsonOut_({ ok: false, error: 'Oil % must be between 0 and 100.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var ordersSheet = ss.getSheetByName('Orders');
    var itemsSheet = ss.getSheetByName('OrderItems');
    var settingsSheet = ss.getSheetByName('Settings');
    if (!ordersSheet || !itemsSheet || !settingsSheet) {
      return jsonOut_({ ok: false, error: 'Required sheet tabs are missing.' });
    }

    var settings = readSettingsMap_(settingsSheet);
    var itemsLastRow = itemsSheet.getLastRow();
    if (itemsLastRow < 2) {
      return jsonOut_({ ok: false, error: 'OrderItems sheet is empty.' });
    }

    var itemValues = itemsSheet.getRange(2, 1, itemsLastRow - 1, ORDER_ITEMS_HEADERS.length).getValues();
    var matchCount = 0;
    var targetSheetRow = -1;
    var targetRowData = null;

    for (var i = 0; i < itemValues.length; i++) {
      if (unsanitizeCell_(itemValues[i][0]) === orderId) {
        if (matchCount === itemIndex) {
          targetSheetRow = i + 2;
          targetRowData = itemValues[i];
          break;
        }
        matchCount += 1;
      }
    }

    if (targetSheetRow === -1 || !targetRowData) {
      return jsonOut_({ ok: false, error: 'Custom blend item row not found.' });
    }
    if (String(targetRowData[3] || '') !== 'custom') {
      return jsonOut_({ ok: false, error: 'Only Custom Budget Blend items accept manual ml / oil% entry.' });
    }

    var qty = Math.max(1, Math.round(Number(targetRowData[9] || 1)));
    var prevMl = Number(targetRowData[7] || 0);
    var itemStatus = normalizeStatus_(targetRowData[2]);

    // Check 50ml stock pool if moving from 30ml (<=30 or blank) to 50ml (>30)
    if (!force && itemStatus !== 'Ghosted' && actualMl > 30 && prevMl <= 30) {
      var stockNow = computeStockBySize_(ordersSheet, itemsSheet, settings);
      if (stockNow['50ml'].rawLeft - qty < 0) {
        return jsonOut_({
          ok: false,
          shortfall50ml: true,
          remaining50ml: stockNow['50ml'].rawLeft,
          warning: 'No 50ml bottle left for this blend',
        });
      }
    }

    var unitCost = computeUnitCostRM_(actualMl, actualOilPercent, settings);
    var lineRev = Number(targetRowData[12] || (Number(targetRowData[10] || 0) * qty));
    var lineCost = unitCost * qty;
    var lineProfit = lineRev - lineCost;

    itemsSheet.getRange(targetSheetRow, 8, 1, 2).setValues([[actualMl, actualOilPercent]]);
    itemsSheet.getRange(targetSheetRow, 12).setValue(unitCost);
    itemsSheet.getRange(targetSheetRow, 14, 1, 2).setValues([[lineCost, lineProfit]]);

    // Recompute parent Orders row cost & oil/alcohol consumption
    var refreshedItems = itemsSheet.getRange(2, 1, itemsLastRow - 1, ORDER_ITEMS_HEADERS.length).getValues();
    var allCosted = true;
    var sumItemsCost = 0;
    var sumOilMl = 0;
    var sumAlcoholMl = 0;

    for (var k = 0; k < refreshedItems.length; k++) {
      if (unsanitizeCell_(refreshedItems[k][0]) !== orderId) continue;
      var rQty = Math.max(1, Math.round(Number(refreshedItems[k][9] || 1)));
      var rMl = Number(refreshedItems[k][7] || 0);
      var rConc = refreshedItems[k][8] !== '' && refreshedItems[k][8] !== null ? Number(refreshedItems[k][8]) : NaN;
      var rLineCost = refreshedItems[k][13] !== '' && refreshedItems[k][13] !== null ? Number(refreshedItems[k][13]) : NaN;

      if (isNaN(rLineCost) || rMl <= 0 || isNaN(rConc)) {
        allCosted = false;
      } else {
        sumItemsCost += rLineCost;
        sumOilMl += (rMl * rConc * rQty) / 100;
        sumAlcoholMl += (rMl * (100 - rConc) * rQty) / 100;
      }
    }

    var ordersLastRow = ordersSheet.getLastRow();
    if (ordersLastRow >= 2) {
      var orderRows = ordersSheet.getRange(2, 1, ordersLastRow - 1, ORDERS_HEADERS.length).getValues();
      for (var o = 0; o < orderRows.length; o++) {
        if (unsanitizeCell_(orderRows[o][0]) === orderId) {
          var orderRowNum = o + 2;
          var extraOrd = Number(orderRows[o][14] || 0);
          ordersSheet.getRange(orderRowNum, 16, 1, 2).setValues([[
            allCosted ? sumItemsCost : '',
            allCosted ? (sumItemsCost + extraOrd) : '',
          ]]);
          ordersSheet.getRange(orderRowNum, 19, 1, 2).setValues([[
            Math.round(sumOilMl * 10) / 10,
            Math.round(sumAlcoholMl * 10) / 10,
          ]]);
          break;
        }
      }
    }

    var afterStock = computeStockBySize_(ordersSheet, itemsSheet, settings);
    return jsonOut_({
      ok: true,
      orderId: orderId,
      itemIndex: itemIndex,
      unitCost: unitCost,
      stockBySize: afterStock,
    });
  } finally {
    lock.releaseLock();
  }
}

function handleSaveStock_(payload) {
  var stock = payload.stock;
  if (!stock || typeof stock !== 'object') {
    return jsonOut_({ ok: false, error: 'Invalid stock payload.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var settingsSheet = SpreadsheetApp.getActiveSpreadsheet().getSheetByName('Settings');
    if (!settingsSheet) return jsonOut_({ ok: false, error: 'Settings sheet not found.' });

    var s30 = Math.max(0, Math.round(Number(stock.initialBottles30ml !== undefined ? stock.initialBottles30ml : 50)));
    var s50 = Math.max(0, Math.round(Number(stock.initialBottles50ml !== undefined ? stock.initialBottles50ml : 50)));

    var updates = {
      stock_30ml: s30,
      stock_50ml: s50,
      initial_bottles: s30 + s50,
      initial_alcohol_ml: Math.max(0, Number(stock.initialAlcoholMl) || 0),
      initial_oil_ml: Math.max(0, Number(stock.initialOilMl) || 0),
      initial_atomizers: Math.max(0, Math.round(Number(stock.initialAtomizers) || 0)),
    };

    var lastRow = settingsSheet.getLastRow();
    if (lastRow >= 2) {
      var rows = settingsSheet.getRange(2, 1, Math.min(lastRow - 1, 16), 2).getValues();
      for (var i = 0; i < rows.length; i++) {
        var k = String(rows[i][0] || '').trim();
        if (Object.prototype.hasOwnProperty.call(updates, k)) {
          settingsSheet.getRange(i + 2, 2).setValue(updates[k]);
        }
      }
    }

    return jsonOut_({ ok: true, stock: updates });
  } finally {
    lock.releaseLock();
  }
}


// =============================================================================
// VOUCHERS: SINGLE SOURCE OF TRUTH & LOCK-SAFE VALIDATION / REISSUE
// =============================================================================

function normalizeVoucherPercent_(val) {
  if (typeof val === 'number' && isFinite(val)) {
    return val > 0 && val <= 1 ? Math.round(val * 100) : Math.round(val);
  }
  var s = String(val || '').replace('%', '').trim();
  var n = Number(s);
  return isFinite(n) && n > 0 ? Math.round(n) : 20;
}

function findVoucherByCode_(vouchersSheet, targetCode) {
  if (!vouchersSheet || vouchersSheet.getLastRow() < 2) return null;
  var normalized = cleanStr_(targetCode, 32).toUpperCase();
  if (!normalized) return null;

  var lastRow = vouchersSheet.getLastRow();
  var rows = vouchersSheet.getRange(2, 1, lastRow - 1, VOUCHERS_HEADERS.length).getValues();
  for (var i = 0; i < rows.length; i++) {
    var code = unsanitizeCell_(rows[i][0]).trim().toUpperCase();
    if (code === normalized) {
      var rawStatus = String(rows[i][4] || 'Unused').trim().toLowerCase();
      return {
        rowNum: i + 2,
        code: code,
        discountPercent: normalizeVoucherPercent_(rows[i][1]),
        email: unsanitizeCell_(rows[i][2]).trim(),
        surveyLanguage: cleanStr_(rows[i][3], 20) || 'English',
        status: rawStatus === 'used' ? 'Used' : 'Unused',
        usedAt: rows[i][5] instanceof Date ? rows[i][5].toISOString() : String(rows[i][5] || ''),
        orderId: unsanitizeCell_(rows[i][6]).trim(),
        emailStatus: cleanStr_(rows[i][7], 20),
        emailSentAt: rows[i][8] instanceof Date ? rows[i][8].toISOString() : String(rows[i][8] || ''),
        emailError: unsanitizeCell_(rows[i][9]),
        notes: unsanitizeCell_(rows[i][10]),
      };
    }
  }
  return null;
}

function readAllVouchers_(vouchersSheet) {
  if (!vouchersSheet || vouchersSheet.getLastRow() < 2) return [];
  var rows = vouchersSheet.getRange(2, 1, vouchersSheet.getLastRow() - 1, VOUCHERS_HEADERS.length).getValues();
  var list = [];
  for (var i = 0; i < rows.length; i++) {
    var code = unsanitizeCell_(rows[i][0]).trim().toUpperCase();
    if (!code) continue;
    var rawStatus = String(rows[i][4] || 'Unused').trim().toLowerCase();
    list.push({
      code: code,
      discountPercent: normalizeVoucherPercent_(rows[i][1]),
      email: unsanitizeCell_(rows[i][2]).trim(),
      surveyLanguage: cleanStr_(rows[i][3], 20) || 'English',
      status: rawStatus === 'used' ? 'Used' : 'Unused',
      usedAt: rows[i][5] instanceof Date ? rows[i][5].toISOString() : String(rows[i][5] || ''),
      orderId: unsanitizeCell_(rows[i][6]).trim(),
      emailStatus: cleanStr_(rows[i][7], 20),
      emailSentAt: rows[i][8] instanceof Date ? rows[i][8].toISOString() : String(rows[i][8] || ''),
      emailError: unsanitizeCell_(rows[i][9]),
      notes: unsanitizeCell_(rows[i][10]),
    });
  }
  return list;
}

/**
 * Public endpoint: returns ONLY valid/invalid + discountPercent,
 * never the full code list or any customer email addresses.
 */
function handleValidateVoucher_(payload) {
  var code = cleanStr_(payload.code, 32).toUpperCase();
  if (!code) {
    return jsonOut_({ ok: false, valid: false, error: 'Please enter a voucher code.' });
  }

  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var vouchersSheet = ss.getSheetByName('Vouchers');
  var match = findVoucherByCode_(vouchersSheet, code);
  if (!match) {
    return jsonOut_({
      ok: false,
      valid: false,
      error: 'Invalid voucher code. Please check your email.',
    });
  }
  if (match.status === 'Used') {
    return jsonOut_({
      ok: false,
      valid: false,
      used: true,
      error: 'This code has already been used',
    });
  }

  return jsonOut_({
    ok: true,
    valid: true,
    code: match.code,
    discountPercent: match.discountPercent,
  });
}

function generateUniqueVoucherCode_(existingSet, prefix) {
  var pfx = prefix || 'VIP20-';
  for (var attempt = 0; attempt < 200; attempt++) {
    var suffix = '';
    for (var i = 0; i < 4; i++) {
      var idx = Math.floor(Math.random() * VOUCHER_SAFE_ALPHABET.length);
      suffix += VOUCHER_SAFE_ALPHABET.charAt(idx);
    }
    var candidate = pfx + suffix;
    if (!existingSet[candidate]) {
      return candidate;
    }
  }
  throw new Error('Unable to generate a unique voucher code.');
}

function handleReissueVoucher_(payload) {
  var oldCode = cleanStr_(payload.code, 32).toUpperCase();
  if (!oldCode) {
    return jsonOut_({ ok: false, error: 'Voucher code is required.' });
  }

  var lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var vouchersSheet = getOrCreateSheet_(ss, 'Vouchers');
    var allVouchers = readAllVouchers_(vouchersSheet);
    var existingSet = {};
    for (var i = 0; i < allVouchers.length; i++) {
      existingSet[allVouchers[i].code] = true;
    }

    var match = findVoucherByCode_(vouchersSheet, oldCode);
    if (!match) {
      return jsonOut_({ ok: false, error: 'Voucher code not found.' });
    }

    var now = new Date();
    var dateStamp = Utilities.formatDate(now, TIMEZONE, 'yyyy-MM-dd');
    var prefix = 'VIP' + match.discountPercent + '-';
    var newCode = generateUniqueVoucherCode_(existingSet, prefix);

    var oldUsedAt = match.usedAt ? vouchersSheet.getRange(match.rowNum, 6).getValue() : now;
    var oldNotes = match.notes ? match.notes + ' | ' : '';
    vouchersSheet.getRange(match.rowNum, 5, 1, 2).setValues([['Used', oldUsedAt]]);
    if (!match.usedAt) {
      vouchersSheet.getRange(match.rowNum, 6).setNumberFormat('yyyy-mm-dd hh:mm:ss');
    }
    vouchersSheet.getRange(match.rowNum, 11).setValue(sanitizeCell_(oldNotes + 'Reissued ' + dateStamp + ' -> ' + newCode));

    var nextRow = Math.max(2, vouchersSheet.getLastRow() + 1);
    vouchersSheet.getRange(nextRow, 1, 1, VOUCHERS_HEADERS.length).setValues([[
      sanitizeCell_(newCode),
      match.discountPercent,
      sanitizeCell_(match.email),
      sanitizeCell_(match.surveyLanguage || 'English'),
      'Unused',
      '',
      '',
      '',
      '',
      '',
      sanitizeCell_('Replacement for ' + oldCode),
    ]]);

    return jsonOut_({
      ok: true,
      oldCode: oldCode,
      newCode: newCode,
      vouchers: readAllVouchers_(vouchersSheet),
    });
  } finally {
    lock.releaseLock();
  }
}

// =============================================================================
// SPREADSHEET MENU ONLY: VOUCHER MAILER (NEVER REACHABLE FROM doGet / doPost)
// =============================================================================

function onOpen() {
  SpreadsheetApp.getUi()
    .createMenu('Voucher Mailer')
    .addItem('Send test to me (Row 1)', 'sendTestVoucherEmailMenu')
    .addItem('Send to unsent rows', 'sendUnsentVoucherEmailsMenu')
    .addSeparator()
    .addItem('Check remaining quota', 'checkVoucherMailerQuotaMenu')
    .addItem('Set Reply-To Email', 'setVoucherReplyToMenu')
    .addToUi();
}

function getVoucherReplyTo_() {
  var configured = PropertiesService.getScriptProperties().getProperty('REPLY_TO_EMAIL');
  if (configured && isValidEmailAddress_(configured)) {
    return configured.trim();
  }
  return Session.getActiveUser().getEmail() || '';
}

function isValidEmailAddress_(email) {
  if (!email) return false;
  var s = String(email).trim();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);
}

function buildVoucherEmailTemplate_(row) {
  var code = String(row.code || '').trim().toUpperCase();
  var pct = normalizeVoucherPercent_(row.discountPercent);
  var url = VOUCHER_DEFAULT_URL;
  var isMalay = String(row.surveyLanguage || '').trim().toLowerCase() === 'malay';

  var subjectTemplate = isMalay
    ? 'Baucar {{Discount_Percent}}% Diskaun {{Brand_Name}} Anda!'
    : 'Your {{Brand_Name}} {{Discount_Percent}}% VIP Voucher!';

  var textTemplate = isMalay
    ? [
        'Salam & Hai!',
        '',
        'Anda menerima e-mel ini kerana anda telah menyertai tinjauan wangian kampus kami baru-baru ini.',
        'Sebagai tanda penghargaan dari {{Brand_Name}}, berikut ialah baucar diskaun {{Discount_Percent}}% sekali guna khas untuk anda:',
        '',
        'KOD DISKAUN VIP ANDA: {{Discount_Code}}',
        'NILAI: {{Discount_Percent}}% OFF untuk mana-mana botol Drop 01',
        'PENGAMBILAN KAMPUS: Percuma di Arked Meranti / Foyer Perpustakaan PSZ (Penghantaran percuma di Melawis Apartments & Desa Skudai, RM 3 ke semua Kolej Kediaman UTM)',
        '',
        'Cara menebus:',
        '1. Layari laman web rasmi kami: {{Website_URL}}',
        '2. Pilih wangian dan saiz botol pilihan anda.',
        '3. Masukkan kod {{Discount_Code}} di ruangan Kod Promo semasa checkout untuk diskaun {{Discount_Percent}}% serta-merta.',
        '',
        'Nota: Setiap kod hanya boleh digunakan sekali sahaja.',
        '',
        'Terima kasih,',
        '{{Sender_Name}}',
        '{{Website_URL}}',
        '',
        '---',
        'Untuk berhenti menerima e-mel daripada kami, sila balas e-mel ini dengan subjek "Berhenti".',
      ].join('\n')
    : [
        'Greetings from {{Brand_Name}}!',
        '',
        'You received this email because you participated in our UTM campus fragrance survey.',
        'As promised, here is your exclusive, one-time {{Discount_Percent}}% VIP discount voucher:',
        '',
        'YOUR VIP DISCOUNT CODE: {{Discount_Code}}',
        'VALUE: {{Discount_Percent}}% OFF any Drop 01 bottle',
        'CAMPUS PICKUP: Free at Arked Meranti / PSZ Library Foyer (Free delivery to Melawis Apartments & Desa Skudai, RM 3 to all UTM Hostels)',
        '',
        'How to redeem:',
        '1. Visit our website: {{Website_URL}}',
        '2. Select your fragrance and bottle size.',
        '3. Enter {{Discount_Code}} in the Promo Code field at checkout to apply {{Discount_Percent}}% off instantly.',
        '',
        'Note: Each code is valid for one-time use only.',
        '',
        'Warm regards,',
        '{{Sender_Name}}',
        '{{Website_URL}}',
        '',
        '---',
        'To stop receiving emails from us, simply reply to this email with "Unsubscribe".',
      ].join('\n');

  function applyTokens(str) {
    return str
      .replace(/\{\{Discount_Code\}\}/g, code)
      .replace(/\{\{Discount_Percent\}\}/g, String(pct))
      .replace(/\{\{Website_URL\}\}/g, url)
      .replace(/\{\{Brand_Name\}\}/g, VOUCHER_BRAND_NAME)
      .replace(/\{\{Sender_Name\}\}/g, VOUCHER_SENDER_NAME);
  }

  var subject = applyTokens(subjectTemplate);
  var plainBody = applyTokens(textTemplate);
  var htmlBody = isMalay
    ? [
        '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1f1618;line-height:1.6;">',
        '<h2 style="color:#4a1020;margin-bottom:8px;">' + VOUCHER_BRAND_NAME + '</h2>',
        '<p>Salam &amp; Hai!</p>',
        '<p>Anda menerima e-mel ini kerana anda telah menyertai tinjauan wangian kampus kami baru-baru ini.</p>',
        '<div style="background:#f8f3e8;border:1px solid #d4af37;border-radius:8px;padding:16px;margin:16px 0;text-align:center;">',
        '<div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6b4f1d;">Kod Diskaun VIP (' + pct + '% OFF)</div>',
        '<div style="font-size:24px;font-weight:bold;letter-spacing:2px;color:#240710;margin:6px 0;">' + code + '</div>',
        '<div style="font-size:12px;color:#5a4638;">Sekali guna sahaja &middot; Sah di <a href="' + url + '" style="color:#4a1020;">' + url + '</a></div>',
        '</div>',
        '<p><strong>Cara menebus:</strong><br/>1. Layari <a href="' + url + '">' + url + '</a><br/>2. Pilih wangian dan saiz botol.<br/>3. Masukkan kod <strong>' + code + '</strong> di ruangan Kod Promo.</p>',
        '<p>Terima kasih,<br/><strong>' + VOUCHER_SENDER_NAME + '</strong></p>',
        '<hr style="border:none;border-top:1px solid #e5ddd5;margin:20px 0;"/>',
        '<p style="font-size:11px;color:#7a6b63;">Untuk berhenti menerima e-mel daripada kami, balas e-mel ini dengan &ldquo;Berhenti&rdquo;.</p>',
        '</div>',
      ].join('')
    : [
        '<div style="font-family:Arial,sans-serif;max-width:560px;margin:0 auto;color:#1f1618;line-height:1.6;">',
        '<h2 style="color:#4a1020;margin-bottom:8px;">' + VOUCHER_BRAND_NAME + '</h2>',
        '<p>Greetings from ' + VOUCHER_BRAND_NAME + '!</p>',
        '<p>You received this email because you participated in our UTM campus fragrance survey.</p>',
        '<div style="background:#f8f3e8;border:1px solid #d4af37;border-radius:8px;padding:16px;margin:16px 0;text-align:center;">',
        '<div style="font-size:12px;text-transform:uppercase;letter-spacing:1px;color:#6b4f1d;">Your VIP Discount Code (' + pct + '% OFF)</div>',
        '<div style="font-size:24px;font-weight:bold;letter-spacing:2px;color:#240710;margin:6px 0;">' + code + '</div>',
        '<div style="font-size:12px;color:#5a4638;">One-time use only &middot; Redeem at <a href="' + url + '" style="color:#4a1020;">' + url + '</a></div>',
        '</div>',
        '<p><strong>How to redeem:</strong><br/>1. Visit <a href="' + url + '">' + url + '</a><br/>2. Choose your fragrance and bottle size.<br/>3. Enter <strong>' + code + '</strong> in the Promo Code field at checkout.</p>',
        '<p>Warm regards,<br/><strong>' + VOUCHER_SENDER_NAME + '</strong></p>',
        '<hr style="border:none;border-top:1px solid #e5ddd5;margin:20px 0;"/>',
        '<p style="font-size:11px;color:#7a6b63;">To stop receiving emails from us, simply reply to this email with &ldquo;Unsubscribe&rdquo;.</p>',
        '</div>',
      ].join('');

  return { subject: subject, plainBody: plainBody, htmlBody: htmlBody };
}

function checkVoucherMailerQuotaMenu() {
  var ui = SpreadsheetApp.getUi();
  var quota = MailApp.getRemainingDailyQuota();
  var replyTo = getVoucherReplyTo_();
  ui.alert(
    'Voucher Mailer Quota',
    'Remaining daily MailApp quota: ' + quota + ' recipient(s).\nCurrent Reply-To: ' + (replyTo || '(none set)'),
    ui.ButtonSet.OK
  );
}

function setVoucherReplyToMenu() {
  var ui = SpreadsheetApp.getUi();
  var current = getVoucherReplyTo_();
  var resp = ui.prompt(
    'Set Reply-To Email',
    'Enter the Reply-To email address for Voucher Mailer (current: ' + (current || 'none') + '):',
    ui.ButtonSet.OK_CANCEL
  );
  if (resp.getSelectedButton() !== ui.Button.OK) return;
  var email = resp.getResponseText().trim();
  if (!isValidEmailAddress_(email)) {
    ui.alert('Invalid Email', 'Please enter a valid email address.', ui.ButtonSet.OK);
    return;
  }
  PropertiesService.getScriptProperties().setProperty('REPLY_TO_EMAIL', email);
  ui.alert('Saved', 'Reply-To email updated to: ' + email, ui.ButtonSet.OK);
}

function sendTestVoucherEmailMenu() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Vouchers');
  if (!sheet || sheet.getLastRow() < 2) {
    ui.alert('Vouchers Tab Empty', 'Please import vouchers into the Vouchers tab first.', ui.ButtonSet.OK);
    return;
  }

  var myEmail = Session.getActiveUser().getEmail();
  if (!isValidEmailAddress_(myEmail)) {
    ui.alert('No Owner Email', 'Could not determine your Google account email for the test send.', ui.ButtonSet.OK);
    return;
  }

  var rowVals = sheet.getRange(2, 1, 1, VOUCHERS_HEADERS.length).getValues()[0];
  var sample = {
    code: unsanitizeCell_(rowVals[0]).trim().toUpperCase(),
    discountPercent: normalizeVoucherPercent_(rowVals[1]),
    surveyLanguage: cleanStr_(rowVals[3], 20) || 'English',
  };
  if (!sample.code) {
    ui.alert('Row 1 Empty', 'Row 2 (first voucher row) has no Code.', ui.ButtonSet.OK);
    return;
  }

  var quota = MailApp.getRemainingDailyQuota();
  if (quota < 1) {
    ui.alert('Quota Reached', 'Remaining daily MailApp quota is 0. Try again after 24 hours.', ui.ButtonSet.OK);
    return;
  }

  var msg = buildVoucherEmailTemplate_(sample);
  var replyTo = getVoucherReplyTo_();
  MailApp.sendEmail({
    to: myEmail,
    subject: '[TEST] ' + msg.subject,
    body: msg.plainBody,
    htmlBody: msg.htmlBody,
    name: VOUCHER_SENDER_NAME,
    replyTo: replyTo || myEmail,
  });

  ui.alert(
    'Test Email Sent',
    'Sent test email using Row 1 (' + sample.code + ', ' + sample.surveyLanguage + ') to your own address: ' + myEmail + '\nRemaining quota: ' + MailApp.getRemainingDailyQuota(),
    ui.ButtonSet.OK
  );
}

function sendUnsentVoucherEmailsMenu() {
  var ui = SpreadsheetApp.getUi();
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sheet = ss.getSheetByName('Vouchers');
  if (!sheet || sheet.getLastRow() < 2) {
    ui.alert('Vouchers Tab Empty', 'Please import vouchers into the Vouchers tab first.', ui.ButtonSet.OK);
    return;
  }

  var startMs = new Date().getTime();
  var lastRow = sheet.getLastRow();
  var rows = sheet.getRange(2, 1, lastRow - 1, VOUCHERS_HEADERS.length).getValues();

  var sentEmails = {};
  var eligibleCount = 0;
  for (var i = 0; i < rows.length; i++) {
    var em = unsanitizeCell_(rows[i][2]).trim().toLowerCase();
    var eStatus = String(rows[i][7] || '').trim().toLowerCase();
    var vStatus = String(rows[i][4] || 'Unused').trim().toLowerCase();
    var code = unsanitizeCell_(rows[i][0]).trim();
    if (eStatus === 'sent' && em) {
      sentEmails[em] = true;
    } else if (eStatus !== 'sent' && vStatus !== 'used' && code && isValidEmailAddress_(em) && !sentEmails[em]) {
      eligibleCount++;
    }
  }

  var quotaBefore = MailApp.getRemainingDailyQuota();
  if (eligibleCount === 0) {
    ui.alert('Nothing to Send', 'No eligible unsent, unused voucher rows remain.', ui.ButtonSet.OK);
    return;
  }
  if (quotaBefore <= 0) {
    ui.alert('Daily Quota Reached', 'MailApp.getRemainingDailyQuota() is 0. Please run again after 24 hours.', ui.ButtonSet.OK);
    return;
  }

  var confirm = ui.alert(
    'Confirm Voucher Mailer Send',
    'Eligible unsent vouchers: ' + eligibleCount + '\nRemaining daily email quota: ' + quotaBefore + '\n\nSend 1 email per recipient (1s pause between sends) now?',
    ui.ButtonSet.YES_NO
  );
  if (confirm !== ui.Button.YES) return;

  var replyTo = getVoucherReplyTo_();
  var sentCount = 0;
  var skippedCount = 0;
  var failedCount = 0;
  var stoppedReason = '';

  for (var r = 0; r < rows.length; r++) {
    var sheetRow = r + 2;
    var rowEmailStatus = String(rows[r][7] || '').trim();
    if (rowEmailStatus.toLowerCase() === 'sent') continue;

    var rowCode = unsanitizeCell_(rows[r][0]).trim().toUpperCase();
    var rowEmail = unsanitizeCell_(rows[r][2]).trim();
    var rowEmailNorm = rowEmail.toLowerCase();
    var rowStatus = String(rows[r][4] || 'Unused').trim().toLowerCase();

    if (!rowCode) {
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Skipped', '', 'Empty voucher code']]);
      skippedCount++;
      continue;
    }
    if (rowStatus === 'used') {
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Skipped', '', 'Voucher already Used']]);
      skippedCount++;
      continue;
    }
    if (!isValidEmailAddress_(rowEmail)) {
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Skipped', '', 'Invalid or empty email']]);
      skippedCount++;
      continue;
    }
    if (sentEmails[rowEmailNorm]) {
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Skipped', '', 'Duplicate email address']]);
      skippedCount++;
      continue;
    }

    if (MailApp.getRemainingDailyQuota() <= 0) {
      stoppedReason = 'Daily MailApp quota reached (0 remaining). Run again after 24 hours to continue.';
      break;
    }
    if (new Date().getTime() - startMs > 270000) {
      stoppedReason = 'Paused safely before Apps Script 6-minute execution limit. Run again to continue.';
      break;
    }

    try {
      var msg = buildVoucherEmailTemplate_({
        code: rowCode,
        discountPercent: rows[r][1],
        surveyLanguage: rows[r][3],
      });
      MailApp.sendEmail({
        to: rowEmail,
        subject: msg.subject,
        body: msg.plainBody,
        htmlBody: msg.htmlBody,
        name: VOUCHER_SENDER_NAME,
        replyTo: replyTo || undefined,
      });
      var sentNow = new Date();
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Sent', sentNow, '']]);
      sheet.getRange(sheetRow, 9).setNumberFormat('yyyy-mm-dd hh:mm:ss');
      sentEmails[rowEmailNorm] = true;
      sentCount++;
      Utilities.sleep(1000);
    } catch (err) {
      var errMsg = err && err.message ? String(err.message) : 'MailApp send failed';
      sheet.getRange(sheetRow, 8, 1, 3).setValues([['Failed', '', sanitizeCell_(errMsg)]]);
      failedCount++;
    }
  }

  var quotaLeft = MailApp.getRemainingDailyQuota();
  ui.alert(
    'Voucher Mailer Summary',
    'Sent: ' + sentCount +
    '\nSkipped: ' + skippedCount +
    '\nFailed: ' + failedCount +
    '\nRemaining daily quota: ' + quotaLeft +
    (stoppedReason ? '\n\n' + stoppedReason : ''),
    ui.ButtonSet.OK
  );
}
