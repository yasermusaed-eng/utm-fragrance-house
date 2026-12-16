import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  ArrowsClockwise,
  Buildings,
  CheckCircle,
  Clock,
  Cube,
  CurrencyCircleDollar,
  DownloadSimple,
  Drop,
  FloppyDisk,
  MagnifyingGlass,
  Package,
  PencilSimple,
  Phone,
  SignOut,
  Tag,
  WarningCircle,
  X,
} from '@phosphor-icons/react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { BrandEmblem } from './BrandEmblem';
import { useOverlayLock } from '../utils/overlayManager';
import {
  clearStoredOrders,
  computeOperationsSummary,
  DEFAULT_LAB_STOCK,
  downloadOrdersBackupJson,
  getLabStock,
  getOperationsSummary,
  getStoredOrders,
  isCustomOrderItem,
  ORDERS_UPDATED_EVENT,
  saveLabStock,
  updateCustomItemCostLocal,
  updateOrderStatus,
  type LabInventoryStock,
  type OrderRecord,
} from '../utils/orderTracker';
import {
  clearFounderSessionToken,
  type DashboardSheetsPayload,
  fetchDashboardFromSheets,
  getFounderSessionToken,
  isSheetsConfigured,
  reissueVoucherInSheets,
  saveLabStockInSheets,
  updateCustomCostInSheets,
  updateOrderStatusInSheets,
  type VoucherRecord,
} from '../utils/sheetsApi';
import { computeProfitDashboardMetrics } from '../utils/profitAnalytics';
import {
  OIL_CONCENTRATION,
  DROP_CONFIG,
  SURVEY_DISCOUNT_PERCENT,
  formatRM,
  formatRMDecimal,
  getTierName,
} from '../config/fragranceConfig';
import {
  DEFAULT_COST_SETTINGS,
  FREE_DELIVERY_BADGE_TEXT,
  ORDER_STATUSES,
  calculateUnitCostRM,
  getDeliveryStatusLabel,
  isFreeDeliveryArea,
  isUtmHostelDeliveryArea,
  normalizeOrderStatus,
  type CostSettings,
  type OrderStatus,
} from '../config/pricing';

interface FounderDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
  initialSheetData?: DashboardSheetsPayload | null;
  onRequireAuth?: () => void;
}

export const FounderDashboardModal: React.FC<FounderDashboardModalProps> = ({
  isOpen,
  onClose,
  initialSheetData,
  onRequireAuth,
}) => {
  const sheetsConfigured = isSheetsConfigured();
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState(() => getOperationsSummary());
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'vouchers'>('inventory');
  const [voucherSearch, setVoucherSearch] = useState<string>('');
  const [vouchers, setVouchers] = useState<VoucherRecord[]>([]);
  const [reissuingCode, setReissuingCode] = useState<string | null>(null);
  const [confirmClearOrders, setConfirmClearOrders] = useState<boolean>(false);
  const [dashboardNotice, setDashboardNotice] = useState<string>('');
  const [fetchError, setFetchError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [isSavingStock, setIsSavingStock] = useState<boolean>(false);
  const [isUpdatingOrderId, setIsUpdatingOrderId] = useState<string | null>(null);

  // Stock edit state
  const [isEditingStock, setIsEditingStock] = useState<boolean>(false);
  const [stockForm, setStockForm] = useState<LabInventoryStock>(DEFAULT_LAB_STOCK);
  const [activeLabStock, setActiveLabStock] = useState<LabInventoryStock>(() => getLabStock());
  const [costSettings, setCostSettings] = useState<CostSettings>(DEFAULT_COST_SETTINGS);
  const [availableStatuses, setAvailableStatuses] = useState<OrderStatus[]>([...ORDER_STATUSES]);
  const [periodTab, setPeriodTab] = useState<'day' | 'week' | 'month'>('day');
  const [customDrafts, setCustomDrafts] = useState<
    Record<string, { ml: string; oil: string; warning?: string; shortfall50ml?: boolean; saving?: boolean }>
  >({});
  const extraCostDefaultRef = useRef<number>(0);

  const profitMetrics = useMemo(
    () => computeProfitDashboardMetrics(orders, activeLabStock, costSettings),
    [orders, activeLabStock, costSettings]
  );

  const applySheetPayload = useCallback((payload: DashboardSheetsPayload) => {
    const sheetOrders = (payload.orders ?? []).map((o) => ({
      ...o,
      status: normalizeOrderStatus(o.status),
    }));
    const sheetStock = payload.labStock ?? DEFAULT_LAB_STOCK;
    const incomingSettings: CostSettings = payload.costSettings ?? payload.settings ?? DEFAULT_COST_SETTINGS;
    const extraCost = incomingSettings.extraCostPerOrder ?? 0;
    extraCostDefaultRef.current = extraCost;
    setOrders(sheetOrders);
    setActiveLabStock(sheetStock);
    setCostSettings(incomingSettings);
    if (Array.isArray(payload.statuses) && payload.statuses.length > 0) {
      setAvailableStatuses(payload.statuses.map((s) => normalizeOrderStatus(s)));
    }
    setSummary(computeOperationsSummary(sheetOrders, sheetStock, extraCost, incomingSettings));
    setStockForm(sheetStock);
    setVouchers(Array.isArray(payload.vouchers) ? payload.vouchers : []);
    setLastUpdated(new Date());
    setFetchError(null);
  }, []);

  const refreshData = useCallback(
    async (silent = false) => {
      if (!sheetsConfigured) {
        const loadedOrders = getStoredOrders();
        const loadedStock = getLabStock();
        const loadedSummary = computeOperationsSummary(loadedOrders, loadedStock, 0, DEFAULT_COST_SETTINGS);
        setOrders(loadedOrders);
        setActiveLabStock(loadedStock);
        setCostSettings(DEFAULT_COST_SETTINGS);
        setSummary(loadedSummary);
        setVouchers([]);
        setStockForm(loadedSummary.labStock);
        setLastUpdated(new Date());
        setFetchError(null);
        return;
      }

      const token = getFounderSessionToken();
      if (!token) {
        setFetchError('Session locked. Please re-enter your Founder Dashboard token.');
        return;
      }

      if (!silent) {
        setIsLoading(true);
      }

      const res = await fetchDashboardFromSheets(token);
      setIsLoading(false);

      if (!res.ok) {
        if (res.unauthorized) {
          clearFounderSessionToken();
          setFetchError('Invalid or expired Founder token. Please sign in again.');
        } else {
          setFetchError(
            res.error || 'Could not reach Google Sheets web app. Check connection and retry.'
          );
        }
        return;
      }

      applySheetPayload(res);
    },
    [applySheetPayload, sheetsConfigured]
  );

  useOverlayLock(isOpen, 'founder-dashboard-modal');

  useEffect(() => {
    if (!isOpen) return;
    const openRaf = requestAnimationFrame(() => {
      setConfirmClearOrders(false);
      setDashboardNotice('');
      setFetchError(null);
      if (sheetsConfigured && initialSheetData?.ok) {
        applySheetPayload(initialSheetData);
      } else {
        void refreshData(false);
      }
    });

    const onOrdersChanged = () => {
      void refreshData(true);
    };
    window.addEventListener(ORDERS_UPDATED_EVENT, onOrdersChanged);

    const intervalId = sheetsConfigured
      ? window.setInterval(() => {
          void refreshData(true);
        }, 60_000)
      : null;

    return () => {
      cancelAnimationFrame(openRaf);
      window.removeEventListener(ORDERS_UPDATED_EVENT, onOrdersChanged);
      if (intervalId !== null) window.clearInterval(intervalId);
    };
  }, [applySheetPayload, initialSheetData, isOpen, refreshData, sheetsConfigured]);

  const handleStatusChange = async (orderId: string, status: OrderStatus) => {
    const normalized = normalizeOrderStatus(status);
    if (!sheetsConfigured) {
      updateOrderStatus(orderId, normalized);
      void refreshData(true);
      return;
    }

    const token = getFounderSessionToken();
    if (!token) {
      setFetchError('Session locked. Please re-enter your Founder Dashboard token.');
      return;
    }

    setIsUpdatingOrderId(orderId);
    const res = await updateOrderStatusInSheets(token, orderId, normalized);
    setIsUpdatingOrderId(null);

    if (!res.ok) {
      if (res.unauthorized) clearFounderSessionToken();
      setFetchError(res.error || 'Failed to update order status in Google Sheets.');
      return;
    }

    setOrders((prev) => {
      const next = prev.map((o) => (o.id === orderId ? { ...o, status: normalized } : o));
      setSummary(computeOperationsSummary(next, activeLabStock, extraCostDefaultRef.current, costSettings));
      return next;
    });
    setLastUpdated(new Date());
    setFetchError(null);
  };

  const handleSaveCustomCost = async (
    orderId: string,
    itemIndex: number,
    defaultMl: number | null,
    defaultOil: number | null,
    force = false
  ) => {
    const key = `${orderId}:${itemIndex}`;
    const draft = customDrafts[key];
    const mlNum = Number((draft?.ml ?? (defaultMl ? String(defaultMl) : '')).trim());
    const oilNum = Number((draft?.oil ?? (defaultOil !== null && defaultOil !== undefined ? String(defaultOil) : '')).trim());

    if (!Number.isFinite(mlNum) || mlNum <= 0) {
      setCustomDrafts((prev) => ({
        ...prev,
        [key]: { ml: draft?.ml ?? '', oil: draft?.oil ?? '', warning: 'Enter actual ml (> 0).' },
      }));
      return;
    }
    if (!Number.isFinite(oilNum) || oilNum < 0 || oilNum > 100) {
      setCustomDrafts((prev) => ({
        ...prev,
        [key]: { ml: draft?.ml ?? '', oil: draft?.oil ?? '', warning: 'Oil % must be 0–100.' },
      }));
      return;
    }

    if (!sheetsConfigured) {
      const localRes = updateCustomItemCostLocal(orderId, itemIndex, mlNum, oilNum, force, costSettings);
      if (!localRes.ok) {
        setCustomDrafts((prev) => ({
          ...prev,
          [key]: {
            ml: String(mlNum),
            oil: String(oilNum),
            shortfall50ml: localRes.shortfall50ml,
            warning: localRes.warning || 'Could not save custom cost.',
          },
        }));
        return;
      }
      setCustomDrafts((prev) => ({
        ...prev,
        [key]: { ml: String(mlNum), oil: String(oilNum), warning: undefined, shortfall50ml: false },
      }));
      void refreshData(true);
      return;
    }

    const token = getFounderSessionToken();
    if (!token) {
      setFetchError('Session locked. Please re-enter your Founder Dashboard token.');
      return;
    }

    setCustomDrafts((prev) => ({
      ...prev,
      [key]: { ml: String(mlNum), oil: String(oilNum), saving: true, warning: undefined },
    }));
    const res = await updateCustomCostInSheets(token, orderId, itemIndex, mlNum, oilNum, force);
    if (!res.ok) {
      if (res.unauthorized) clearFounderSessionToken();
      setCustomDrafts((prev) => ({
        ...prev,
        [key]: {
          ml: String(mlNum),
          oil: String(oilNum),
          saving: false,
          shortfall50ml: res.shortfall50ml,
          warning: res.warning || res.error || 'Could not save custom cost.',
        },
      }));
      return;
    }

    setCustomDrafts((prev) => ({
      ...prev,
      [key]: { ml: String(mlNum), oil: String(oilNum), saving: false, warning: undefined, shortfall50ml: false },
    }));
    await refreshData(true);
  };

  const handleSaveStock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!sheetsConfigured) {
      saveLabStock(stockForm);
      setIsEditingStock(false);
      void refreshData(true);
      return;
    }

    const token = getFounderSessionToken();
    if (!token) {
      setFetchError('Session locked. Please re-enter your Founder Dashboard token.');
      return;
    }

    setIsSavingStock(true);
    const res = await saveLabStockInSheets(token, stockForm);
    setIsSavingStock(false);

    if (!res.ok) {
      if (res.unauthorized) clearFounderSessionToken();
      setFetchError(res.error || 'Failed to save starting stock in Google Sheets.');
      return;
    }

    setIsEditingStock(false);
    setActiveLabStock(stockForm);
    setSummary(computeOperationsSummary(orders, stockForm, extraCostDefaultRef.current, costSettings));
    setLastUpdated(new Date());
    setFetchError(null);
  };

  const handleSignOut = () => {
    clearFounderSessionToken();
    onClose();
  };

  const handleExportJSONBackup = () => {
    const count = downloadOrdersBackupJson(
      orders,
      summary.labStock,
      sheetsConfigured ? 'google_sheets_snapshot' : 'browser_localStorage'
    );
    setDashboardNotice(`Downloaded JSON backup (${count} order${count === 1 ? '' : 's'}).`);
  };

  // 1-Click WhatsApp Follow-up to customer
  const handleFollowUpCustomer = (order: OrderRecord) => {
    const rawPhone = order.studentPhone.replace(/\D/g, '');
    let cleanPhone = rawPhone;
    if (cleanPhone.startsWith('0')) {
      cleanPhone = '60' + cleanPhone.slice(1);
    } else if (!cleanPhone.startsWith('60')) {
      cleanPhone = '60' + cleanPhone;
    }

    const bottleSummary = order.items && order.items.length > 0
      ? order.items
        .map(i => {
          if (isCustomOrderItem(i)) return `${i.fullName} x${i.quantity}`;
          const conc = i.concentration || OIL_CONCENTRATION;
          const tier = i.tierName || getTierName(conc);
          return `${i.fullName || i.fragranceName} · ${tier} (${i.size}, ${conc}% oil) x${i.quantity}`;
        })
        .join(', ')
      : '';
    const sampleSummary = order.sampleSet?.enabled
      ? `Sample set: ${order.sampleSet.perfumes.map(p => p.name).join(', ')} (${order.sampleSet.perfumes.length} x ${order.sampleSet.vialSizeMl} ml)`
      : '';
    const itemsSummary = [bottleSummary, sampleSummary].filter(Boolean).join(' + ') || 'perfumes';
    const isFreeArea = isFreeDeliveryArea(order.deliveryArea);
    const isHostelArea = isUtmHostelDeliveryArea(order.deliveryArea);
    const fulfillmentLine = isFreeArea
      ? `Delivery: ${order.deliveryArea} (${FREE_DELIVERY_BADGE_TEXT})`
      : isHostelArea
        ? `Delivery: ${order.collegeHostel || order.pickupStation || 'UTM Hostels'} (${getDeliveryStatusLabel(order.deliveryArea)})`
        : `Preferred Pickup: ${order.pickupStation} (${order.collegeHostel || 'Campus Hub'})`;

    const followUpMsg = `Salam & Hi ${order.studentName}! 👋

This is Yaser from NUZA Fragrance House. 
We received your ${DROP_CONFIG.dropNumber} reservation (Order #${order.id}) for:
${itemsSummary} — Total ${formatRM(order.totalPrice)}

${fulfillmentLine}

Because ${DROP_CONFIG.dropNumber} is strictly limited to ${DROP_CONFIG.maxBottles} numbered bottles, we wanted to confirm your slot so we can hand-compound and serial-stamp your bottle. 

Could you please confirm your reservation? Thank you! 🙏`;

    const encoded = encodeURIComponent(followUpMsg);
    window.open(`https://wa.me/${cleanPhone}?text=${encoded}`, '_blank', 'noopener,noreferrer');
  };

  const handleExportCSV = () => {
    if (orders.length === 0) {
      setDashboardNotice('No orders placed yet to export.');
      return;
    }
    setDashboardNotice('');

    const headers = [
      'Order ID',
      'Date',
      'Customer',
      'Phone',
      'College/Location',
      'Delivery Area',
      'Delivery Status',
      'Items',
      'Sample Set',
      'Total Bottles',
      'Original Price (RM)',
      'Promo Code',
      'Discount (RM)',
      'Final Total (RM)',
      'Unit Cost Total (RM)',
      'Pickup Hub',
      'Status',
      'Oil Used (ml)',
      'Alcohol Used (ml)',
      'Notes'
    ];

    const rows = orders.map(o => {
      const itemsSummary = o.items && o.items.length > 0
        ? o.items
          .map(item => {
            if (isCustomOrderItem(item)) {
              return `${item.fullName} x${item.quantity}${item.notes ? ` (${item.notes})` : ''}`;
            }
            const conc = item.concentration || OIL_CONCENTRATION;
            const tier = item.tierName || getTierName(conc);
            return `${item.fullName || item.fragranceName} ${tier} ${item.size} (${conc}% oil) x${item.quantity}`;
          })
          .join(' | ')
        : 'None';
      const standardCogs = (o.items || []).reduce((sum, item) => {
        if (isCustomOrderItem(item)) return sum;
        const sizeMl = parseInt(item.size, 10);
        const conc = item.concentration || OIL_CONCENTRATION;
        const unitCost =
          typeof item.unitCost === 'number' && Number.isFinite(item.unitCost)
            ? item.unitCost
            : calculateUnitCostRM(sizeMl, conc);
        return sum + unitCost * item.quantity;
      }, 0);
      const sampleConc = o.sampleSet?.concentration || OIL_CONCENTRATION;
      const sampleSummary = o.sampleSet?.enabled
        ? `Sample set: ${o.sampleSet.perfumes.map(p => p.name).join(', ')} (${o.sampleSet.perfumes.length} x ${o.sampleSet.vialSizeMl} ml · ${getTierName(sampleConc)} ${sampleConc}% oil)`
        : 'None';
      const deliveryAreaVal = o.deliveryArea || 'Other area';
      const deliveryStatusVal = getDeliveryStatusLabel(o.deliveryArea);
      return [
        o.id,
        `"${new Date(o.timestamp).toLocaleString()}"`,
        `"${o.studentName.replace(/"/g, '""')}"`,
        `"${(o.studentPhone || '').replace(/"/g, '""')}"`,
        `"${(o.collegeHostel || '').replace(/"/g, '""')}"`,
        `"${deliveryAreaVal.replace(/"/g, '""')}"`,
        `"${deliveryStatusVal}"`,
        `"${itemsSummary.replace(/"/g, '""')}"`,
        `"${sampleSummary.replace(/"/g, '""')}"`,
        o.totalBottles ?? 0,
        o.originalPrice ?? o.totalPrice,
        `"${o.discountCode || 'None'}"`,
        o.discountAmount || 0,
        o.totalPrice,
        standardCogs.toFixed(4),
        `"${o.pickupStation.replace(/"/g, '""')}"`,
        o.status,
        o.oilConsumedMl,
        o.alcoholConsumedMl,
        `"${(o.notes || '').replace(/"/g, '""')}"`,
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NUZA_Fragrance_Orders_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Export live Sheet Vouchers CSV
  const handleExportVouchersCSV = () => {
    const headers = ['Email', 'Discount_Code', 'Discount_Percent', 'Survey_Language', 'Status', 'Used_At', 'Order_ID'];
    const rows = vouchers.map((v) => [
      v.email,
      v.code,
      `${v.discountPercent}%`,
      v.surveyLanguage,
      v.status,
      `"${v.usedAt || ''}"`,
      `"${v.orderId || ''}"`,
    ]);

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NUZA_Survey_20Percent_Vouchers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleReissueVoucher = async (code: string) => {
    if (reissuingCode) return;
    if (!sheetsConfigured) {
      setDashboardNotice('Connect Google Sheets Web App URL to reissue vouchers.');
      return;
    }
    const token = getFounderSessionToken();
    if (!token) {
      clearFounderSessionToken();
      onRequireAuth?.();
      return;
    }

    setReissuingCode(code);
    try {
      const res = await reissueVoucherInSheets(token, code);
      if (res.unauthorized) {
        clearFounderSessionToken();
        onRequireAuth?.();
        return;
      }
      if (!res.ok) {
        setDashboardNotice(res.error || `Could not reissue ${code}.`);
        return;
      }
      if (Array.isArray(res.vouchers)) {
        setVouchers(res.vouchers);
      }
      setDashboardNotice(`Reissued ${res.oldCode || code} -> New code: ${res.newCode}`);
    } finally {
      setReissuingCode(null);
    }
  };

  const handleConfirmClearOrders = () => {
    clearStoredOrders();
    setConfirmClearOrders(false);
    setDashboardNotice('All locally stored orders were cleared.');
    refreshData();
  };

  // Vouchers list computation (memoized from Google Sheet Vouchers tab)
  const allVouchers = vouchers;
  const redeemedVouchersCount = useMemo(
    () => allVouchers.filter((v) => v.status === 'Used').length,
    [allVouchers]
  );
  const filteredVouchers = useMemo(() => {
    const q = voucherSearch.trim().toLowerCase();
    if (!q) return allVouchers;
    return allVouchers.filter(
      (v) => v.email.toLowerCase().includes(q) || v.code.toLowerCase().includes(q)
    );
  }, [allVouchers, voucherSearch]);

  return (
    <Dialog.Root
      open={isOpen}
      onOpenChange={(open) => {
        if (!open) onClose();
      }}
    >
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[var(--obsidian)]/40" />
        <Dialog.Content className="editorial-scope editorial-dialog-frame fixed left-1/2 top-1/2 z-50 w-full sm:w-[calc(100%-3rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 bg-[var(--white)] text-[var(--obsidian)] border-0 sm:border sm:border-[var(--line)] overflow-hidden h-[100dvh] sm:h-auto sm:max-h-[92dvh] flex flex-col focus:outline-none">
          {/* Compact 1-Row Header */}
          <div className="px-3.5 py-2.5 sm:px-6 sm:py-4 bg-[var(--cream)] border-b border-[var(--line)] flex items-center justify-between gap-3 shrink-0">
            <div className="flex items-center gap-3 min-w-0">
              <BrandEmblem
                decorative
                loading="eager"
                size={36}
                className="w-9 h-9 sm:w-10 sm:h-10"
              />
              <div className="min-w-0">
                <Dialog.Title className="editorial-heading text-sm sm:text-xl font-bold text-[var(--obsidian)] truncate">
                  Founder Operations
                </Dialog.Title>
                <Dialog.Description className="hidden sm:block text-xs text-[var(--muted)] truncate">
                  Real-Time Stock • Profit &amp; Cost • Customer Orders
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close founder dashboard"
                className="w-10 h-10 sm:w-11 sm:h-11 flex items-center justify-center bg-[var(--white)] border border-[var(--line)] text-[var(--obsidian)] hover:border-[var(--obsidian)] hover:text-[var(--burgundy)] cursor-pointer shrink-0 transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {/* Merged Status & Actions Row */}
          <div className="px-3.5 sm:px-6 py-2 bg-[var(--white)] border-b border-[var(--line)] flex flex-wrap items-center justify-between gap-2 text-xs shrink-0">
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 border font-semibold ${
                  sheetsConfigured
                    ? 'bg-[var(--cream)] text-[var(--obsidian)] border-[var(--obsidian)]'
                    : 'bg-[var(--cream)] text-[var(--burgundy)] border-[var(--burgundy)]'
                }`}
              >
                <span
                  className={`editorial-circle w-1.5 h-1.5 ${
                    sheetsConfigured ? 'bg-[var(--obsidian)]' : 'bg-[var(--burgundy)]'
                  }`}
                />
                <span>{sheetsConfigured ? 'Google Sheets Live' : 'Not syncing to Google Sheets'}</span>
              </span>
              {!sheetsConfigured && (
                <span className="text-[var(--muted)]">
                  Orders saved only in this browser.
                </span>
              )}
              <span data-testid="dashboard-last-updated" className="text-[var(--muted)] lining-nums">
                Updated:{' '}
                <strong className="text-[var(--obsidian)]">
                  {lastUpdated ? lastUpdated.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }) : '—'}
                </strong>
                {sheetsConfigured ? ' · 60s auto' : ''}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2">
              <button
                type="button"
                onClick={() => void refreshData(false)}
                disabled={isLoading}
                data-testid="dashboard-refresh-button"
                className="editorial-btn editorial-btn-secondary !min-h-[38px] !px-3 !py-1.5 disabled:opacity-60"
              >
                <ArrowsClockwise className="w-3.5 h-3.5" aria-hidden="true" />
                <span>{isLoading ? 'Refreshing...' : 'Refresh'}</span>
              </button>

              <button
                type="button"
                onClick={handleExportJSONBackup}
                data-testid="founder-export-json-button"
                className="editorial-btn editorial-btn-secondary !min-h-[38px] !px-3 !py-1.5"
              >
                <DownloadSimple className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Export</span>
              </button>

              {sheetsConfigured && (
                <button
                  type="button"
                  onClick={handleSignOut}
                  data-testid="dashboard-signout-button"
                  className="editorial-btn editorial-btn-secondary !min-h-[38px] !px-3 !py-1.5"
                >
                  <SignOut className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>Lock</span>
                </button>
              )}
            </div>
          </div>

          {/* Tab Navigation */}
          <div className="px-3.5 sm:px-6 border-b border-[var(--line)] bg-[var(--cream)] flex items-center gap-2 sm:gap-4 overflow-x-auto shrink-0">
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${activeTab === 'inventory'
                ? 'border-[var(--obsidian)] text-[var(--obsidian)] bg-[var(--white)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--obsidian)]'
                }`}
            >
              <Cube className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Raw Materials &amp; Stock</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${activeTab === 'orders'
                ? 'border-[var(--obsidian)] text-[var(--obsidian)] bg-[var(--white)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--obsidian)]'
                }`}
            >
              <Package className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Customer Orders ({orders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vouchers')}
              className={`min-h-[44px] px-2.5 py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap shrink-0 cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${activeTab === 'vouchers'
                ? 'border-[var(--obsidian)] text-[var(--obsidian)] bg-[var(--white)]'
                : 'border-transparent text-[var(--muted)] hover:text-[var(--obsidian)]'
                }`}
            >
              <Tag className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>VIP Survey Vouchers ({allVouchers.length})</span>
              {redeemedVouchersCount > 0 && (
                <span className="bg-[var(--obsidian)] text-[var(--white)] text-xs px-2 py-0.5 font-bold">
                  {redeemedVouchersCount} redeemed
                </span>
              )}
            </button>
          </div>

          {/* Body */}
          <div className="flex-1 min-h-0 p-4 sm:p-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] overflow-y-auto overflow-x-hidden space-y-6 text-left bg-[var(--white)]">
            {fetchError && (
              <div
                role="alert"
                data-testid="dashboard-error-banner"
                className="p-3.5 bg-[var(--cream)] border border-[var(--burgundy)] text-xs text-[var(--burgundy)] flex flex-wrap items-center justify-between gap-3"
              >
                <div className="flex items-start gap-2">
                  <WarningCircle className="w-4 h-4 shrink-0 mt-0.5 text-[var(--burgundy)]" aria-hidden="true" />
                  <span>{fetchError}</span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void refreshData(false)}
                    className="editorial-btn editorial-btn-primary !min-h-[40px] !px-3 !py-1.5"
                  >
                    Retry
                  </button>
                  {onRequireAuth && (
                    <button
                      type="button"
                      onClick={onRequireAuth}
                      className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3 !py-1.5"
                    >
                      Re-enter Token
                    </button>
                  )}
                </div>
              </div>
            )}

            {/* Alert Badges: Awaiting Cost Entry / Low Stock / Awaiting Payment >24h */}
            {(profitMetrics.awaitingCostOrdersCount > 0 ||
              profitMetrics.stockBySize['30ml'].lowStock ||
              profitMetrics.stockBySize['50ml'].lowStock ||
              profitMetrics.overdueAwaitingPaymentCount > 0) && (
              <div className="flex flex-wrap gap-2 text-xs">
                {profitMetrics.awaitingCostOrdersCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    data-testid="dashboard-cost-pending-badge"
                    className="min-h-[44px] px-3 py-2 bg-[var(--cream)] border border-[var(--burgundy)] text-[var(--burgundy)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                    <span>
                      {profitMetrics.awaitingCostOrdersCount} order{profitMetrics.awaitingCostOrdersCount === 1 ? '' : 's'} waiting for cost entry
                    </span>
                  </button>
                )}

                {(profitMetrics.stockBySize['30ml'].lowStock || profitMetrics.stockBySize['50ml'].lowStock) && (
                  <div
                    data-testid="dashboard-low-stock-warning"
                    className="min-h-[44px] px-3 py-2 bg-[var(--cream)] border border-[var(--burgundy)] text-[var(--burgundy)] font-semibold inline-flex items-center gap-1.5"
                  >
                    <WarningCircle className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                    <span>
                      Low stock alert:
                      {profitMetrics.stockBySize['30ml'].lowStock ? ` 30ml (${profitMetrics.stockBySize['30ml'].rawLeft} left)` : ''}
                      {profitMetrics.stockBySize['30ml'].lowStock && profitMetrics.stockBySize['50ml'].lowStock ? ' ·' : ''}
                      {profitMetrics.stockBySize['50ml'].lowStock ? ` 50ml (${profitMetrics.stockBySize['50ml'].rawLeft} left)` : ''}
                    </span>
                  </div>
                )}

                {profitMetrics.overdueAwaitingPaymentCount > 0 && (
                  <button
                    type="button"
                    onClick={() => setActiveTab('orders')}
                    data-testid="dashboard-overdue-banner"
                    className="min-h-[44px] px-3 py-2 bg-[var(--cream)] border border-[var(--burgundy)] text-[var(--burgundy)] font-semibold inline-flex items-center gap-1.5 cursor-pointer"
                  >
                    <Clock className="w-4 h-4 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                    <span>
                      {profitMetrics.overdueAwaitingPaymentCount} awaiting payment &gt;24h
                    </span>
                  </button>
                )}
              </div>
            )}

            {/* Top KPI Cards - Realized metrics (Paid, Compounded, Delivered only) */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <div className="bg-[var(--cream)] border border-[var(--line)] p-4">
                <div className="editorial-label text-[10px] text-[var(--muted)] mb-1">
                  Realized Orders &amp; Bottles
                </div>
                <div className="editorial-heading text-2xl font-bold text-[var(--obsidian)] lining-nums">
                  {profitMetrics.realizedBottlesCount} <span className="text-sm font-normal text-[var(--muted)]">bottles</span>
                </div>
                <div className="text-xs text-[var(--burgundy)] mt-1 lining-nums">
                  {profitMetrics.realizedOrdersCount} Paid / Compounded / Delivered
                </div>
              </div>

              <div className="bg-[var(--cream)] border border-[var(--line)] p-4">
                <div className="editorial-label text-[10px] text-[var(--muted)] mb-1">
                  Revenue &amp; Cost (Realized)
                </div>
                <div
                  data-testid="dashboard-realized-revenue"
                  className="editorial-heading text-2xl font-bold text-[var(--obsidian)] lining-nums"
                >
                  {formatRMDecimal(profitMetrics.realizedRevenue)}
                </div>
                <div
                  data-testid="dashboard-realized-cost"
                  className="text-xs text-[var(--muted)] mt-1 lining-nums"
                >
                  Cost {formatRMDecimal(profitMetrics.realizedCost)}
                  {profitMetrics.realizedAwaitingCostCount > 0
                    ? ` · ${profitMetrics.realizedAwaitingCostCount} cost pending`
                    : ''}
                </div>
              </div>

              <div className="bg-[var(--cream)] border border-[var(--line)] p-4">
                <div className="editorial-label text-[10px] text-[var(--muted)] mb-1">
                  Net Profit &amp; Margin
                </div>
                <div
                  data-testid="dashboard-realized-profit"
                  className="editorial-heading text-2xl font-bold text-[var(--burgundy)] lining-nums"
                >
                  {formatRMDecimal(profitMetrics.realizedProfit)}
                </div>
                <div
                  data-testid="dashboard-realized-margin"
                  className="text-xs text-[var(--muted)] mt-1 lining-nums"
                >
                  {profitMetrics.realizedMarginPct.toFixed(2)}% margin
                  {profitMetrics.realizedAwaitingCostCount > 0
                    ? ' (excludes pending cost)'
                    : ''}
                </div>
              </div>

              <div className="bg-[var(--cream)] border border-[var(--line)] p-4">
                <div className="editorial-label text-[10px] text-[var(--muted)] mb-1">
                  Awaiting Payment (Separate)
                </div>
                <div
                  data-testid="dashboard-awaiting-payment"
                  className="editorial-heading text-2xl font-bold text-[var(--obsidian)] lining-nums"
                >
                  {formatRMDecimal(profitMetrics.awaitingPaymentRevenue)}
                </div>
                <div className="text-xs text-[var(--muted)] mt-1 lining-nums">
                  {profitMetrics.awaitingPaymentCount} order(s) · {profitMetrics.awaitingPaymentBottles} bottle(s)
                  {profitMetrics.overdueAwaitingPaymentCount > 0
                    ? ` · ${profitMetrics.overdueAwaitingPaymentCount} >24h`
                    : ''}
                </div>
                <div
                  data-testid="dashboard-awaiting-estimated-profit"
                  className="text-xs text-[var(--burgundy)] mt-1 lining-nums font-medium"
                >
                  Est. profit if paid: {formatRMDecimal(profitMetrics.awaitingPaymentEstimatedProfit)}
                  {profitMetrics.awaitingPaymentPendingCostCount > 0
                    ? ` (+ ${profitMetrics.awaitingPaymentPendingCostCount} awaiting cost entry)`
                    : ''}
                </div>
              </div>

            </div>

            {/* ================= TAB 1: RAW MATERIALS & LABORATORY INVENTORY ================= */}
            {activeTab === 'inventory' && (
              <div className="space-y-6">

                {/* Material Inventory Stock Head */}
                <div className="bg-[var(--cream)] border border-[var(--line)] p-6">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                      <h4 className="editorial-heading text-base font-bold text-[var(--obsidian)] flex items-center gap-2">
                        <Cube className="w-5 h-5 text-[var(--burgundy)]" aria-hidden="true" />
                        <span>Physical Laboratory Raw Material Stock</span>
                      </h4>
                      <p className="text-xs text-[var(--muted)] mt-0.5">
                        Tracks what you have in the lab vs what orders have consumed in real-time.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsEditingStock(!isEditingStock)}
                      className="editorial-btn editorial-btn-secondary !min-h-[44px] !px-4"
                    >
                      <PencilSimple className="w-4 h-4" aria-hidden="true" />
                      <span>{isEditingStock ? 'Close Editor' : 'Edit Initial Stock'}</span>
                    </button>
                  </div>

                  {/* Edit Form Drawer */}
                  {isEditingStock && (
                    <form onSubmit={handleSaveStock} className="mb-6 p-4 bg-[var(--white)] border border-[var(--line)] space-y-3">
                      <div className="editorial-label text-[11px] text-[var(--burgundy)] mb-2">
                        Set Your Current Laboratory Starting Stock
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                        <div>
                          <label htmlFor="stock-bottles-30ml" className="block editorial-label text-[10px] text-[var(--muted)] mb-1">30ml Bottles</label>
                          <input
                            id="stock-bottles-30ml"
                            type="number"
                            min={0}
                            value={stockForm.initialBottles30ml ?? 50}
                            onChange={e => {
                              const next30 = Math.max(0, Number(e.target.value));
                              const next50 = stockForm.initialBottles50ml ?? 50;
                              setStockForm({ ...stockForm, initialBottles30ml: next30, initialBottles: next30 + next50 });
                            }}
                            className="editorial-input !min-h-[44px] !px-2.5 !py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-bottles-50ml" className="block editorial-label text-[10px] text-[var(--muted)] mb-1">50ml Bottles</label>
                          <input
                            id="stock-bottles-50ml"
                            type="number"
                            min={0}
                            value={stockForm.initialBottles50ml ?? 50}
                            onChange={e => {
                              const next50 = Math.max(0, Number(e.target.value));
                              const next30 = stockForm.initialBottles30ml ?? 50;
                              setStockForm({ ...stockForm, initialBottles50ml: next50, initialBottles: next30 + next50 });
                            }}
                            className="editorial-input !min-h-[44px] !px-2.5 !py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-alcohol" className="block editorial-label text-[10px] text-[var(--muted)] mb-1">Perfumer Alcohol (ml)</label>
                          <input
                            id="stock-alcohol"
                            type="number"
                            min={0}
                            value={stockForm.initialAlcoholMl}
                            onChange={e => setStockForm({ ...stockForm, initialAlcoholMl: Math.max(0, Number(e.target.value)) })}
                            className="editorial-input !min-h-[44px] !px-2.5 !py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-oil" className="block editorial-label text-[10px] text-[var(--muted)] mb-1">Total Oil Stock (ml)</label>
                          <input
                            id="stock-oil"
                            type="number"
                            min={0}
                            value={stockForm.initialOilMl}
                            onChange={e => setStockForm({ ...stockForm, initialOilMl: Math.max(0, Number(e.target.value)) })}
                            className="editorial-input !min-h-[44px] !px-2.5 !py-2 text-xs"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-atomizers" className="block editorial-label text-[10px] text-[var(--muted)] mb-1">Silver Atomizers</label>
                          <input
                            id="stock-atomizers"
                            type="number"
                            min={0}
                            value={stockForm.initialAtomizers}
                            onChange={e => setStockForm({ ...stockForm, initialAtomizers: Math.max(0, Number(e.target.value)) })}
                            className="editorial-input !min-h-[44px] !px-2.5 !py-2 text-xs"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          disabled={isSavingStock}
                          className="editorial-btn editorial-btn-primary !min-h-[44px] !px-5"
                        >
                          <FloppyDisk className="w-4 h-4" aria-hidden="true" />
                          <span>{isSavingStock ? 'Saving to Sheets...' : 'Save Starting Stock'}</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Live Gauges Grid (30ml, 50ml, Silver Atomizers, Alcohol, Oil) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">

                    {/* 30ml Bottles */}
                    <div
                      data-testid="gauge-30ml"
                      className={`p-4 bg-[var(--white)] border space-y-2 ${
                        profitMetrics.stockBySize['30ml'].lowStock ? 'border-[var(--burgundy)]' : 'border-[var(--line)]'
                      }`}
                    >
                      <span className="editorial-label text-[10px] text-[var(--muted)] block">
                        30ml Bottles
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className={`editorial-heading text-3xl font-extrabold ${profitMetrics.stockBySize['30ml'].rawLeft < 0 ? 'text-[var(--burgundy)]' : 'text-[var(--obsidian)]'}`}>
                          {profitMetrics.stockBySize['30ml'].rawLeft}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          of {profitMetrics.stockBySize['30ml'].total} left
                        </span>
                      </div>
                      <div className="w-full bg-[var(--tile)] h-2 overflow-hidden">
                        <div
                          className="bg-[var(--obsidian)] w-full h-full origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                          style={{
                            transform: `scaleX(${Math.min(1, Math.max(0, profitMetrics.stockBySize['30ml'].left / (profitMetrics.stockBySize['30ml'].total || 1)))})`,
                          }}
                        />
                      </div>
                      <div className="text-xs text-[var(--muted)] lining-nums">
                        Taken: <strong className="text-[var(--obsidian)]">{profitMetrics.stockBySize['30ml'].taken}</strong>
                        {profitMetrics.stockBySize['30ml'].lowStock ? ' · Low stock' : ''}
                      </div>
                    </div>

                    {/* 50ml Bottles */}
                    <div
                      data-testid="gauge-50ml"
                      className={`p-4 bg-[var(--white)] border space-y-2 ${
                        profitMetrics.stockBySize['50ml'].lowStock ? 'border-[var(--burgundy)]' : 'border-[var(--line)]'
                      }`}
                    >
                      <span className="editorial-label text-[10px] text-[var(--muted)] block">
                        50ml Bottles
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className={`editorial-heading text-3xl font-extrabold ${profitMetrics.stockBySize['50ml'].rawLeft < 0 ? 'text-[var(--burgundy)]' : 'text-[var(--obsidian)]'}`}>
                          {profitMetrics.stockBySize['50ml'].rawLeft}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          of {profitMetrics.stockBySize['50ml'].total} left
                        </span>
                      </div>
                      <div className="w-full bg-[var(--tile)] h-2 overflow-hidden">
                        <div
                          className="bg-[var(--obsidian)] w-full h-full origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                          style={{
                            transform: `scaleX(${Math.min(1, Math.max(0, profitMetrics.stockBySize['50ml'].left / (profitMetrics.stockBySize['50ml'].total || 1)))})`,
                          }}
                        />
                      </div>
                      <div className="text-xs text-[var(--muted)] lining-nums">
                        Taken: <strong className="text-[var(--obsidian)]">{profitMetrics.stockBySize['50ml'].taken}</strong>
                        {profitMetrics.stockBySize['50ml'].lowStock ? ' · Low stock' : ''}
                      </div>
                    </div>

                    {/* Perfumer's Alcohol */}
                    <div className="p-4 bg-[var(--white)] border border-[var(--line)] space-y-2">
                      <span className="editorial-label text-[10px] text-[var(--muted)] block">
                        Perfumer Alcohol (99.8%)
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="editorial-heading text-3xl font-extrabold text-[var(--obsidian)]">
                          {summary.remainingAlcoholMl} <span className="text-sm font-normal">ml</span>
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          of {summary.labStock.initialAlcoholMl} ml
                        </span>
                      </div>
                      <div className="w-full bg-[var(--tile)] h-2 overflow-hidden">
                        <div
                          className="bg-[var(--burgundy)] w-full h-full origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingAlcoholMl / (summary.labStock.initialAlcoholMl || 1)))})` }}
                        />
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        Used: <strong className="text-[var(--obsidian)]">{summary.totalAlcoholUsedMl} ml</strong>
                      </div>
                    </div>

                    {/* Fragrance Oils */}
                    <div className="p-4 bg-[var(--white)] border border-[var(--line)] space-y-2">
                      <span className="editorial-label text-[10px] text-[var(--muted)] block">
                        Pure European Fragrance Oils
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="editorial-heading text-3xl font-extrabold text-[var(--burgundy)]">
                          {summary.remainingOilMl} <span className="text-sm font-normal">ml</span>
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          of {summary.labStock.initialOilMl} ml
                        </span>
                      </div>
                      <div className="w-full bg-[var(--tile)] h-2 overflow-hidden">
                        <div
                          className="bg-[var(--gold)] w-full h-full origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingOilMl / (summary.labStock.initialOilMl || 1)))})` }}
                        />
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        Used: <strong className="text-[var(--obsidian)]">{summary.totalOilUsedMl} ml</strong>
                      </div>
                    </div>

                    {/* Silver Atomizers & Caps */}
                    <div className="p-4 bg-[var(--white)] border border-[var(--line)] space-y-2">
                      <span className="editorial-label text-[10px] text-[var(--muted)] block">
                        Crimped Silver Atomizers &amp; Caps
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="editorial-heading text-3xl font-extrabold text-[var(--obsidian)]">
                          {profitMetrics.stockBySize.atomizers.left}
                        </span>
                        <span className="text-xs text-[var(--muted)]">
                          of {profitMetrics.stockBySize.atomizers.total} left
                        </span>
                      </div>
                      <div className="w-full bg-[var(--tile)] h-2 overflow-hidden">
                        <div
                          className="bg-[var(--muted)] w-full h-full origin-left transition-transform duration-[var(--duration-micro)] [transition-timing-function:var(--ease)]"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, profitMetrics.stockBySize.atomizers.left / (profitMetrics.stockBySize.atomizers.total || 1)))})` }}
                        />
                      </div>
                      <div className="text-xs text-[var(--muted)]">
                        Crimped: <strong className="text-[var(--obsidian)]">{profitMetrics.stockBySize.atomizers.taken} units</strong>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Status Counts Strip */}
                <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                  <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                    Order Status Counts
                  </h4>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5 text-xs">
                    {profitMetrics.statusCounts.map((st) => (
                      <div key={st.status} className="p-3 bg-[var(--white)] border border-[var(--line)] lining-nums">
                        <div className="text-[var(--muted)] font-semibold">{st.status}</div>
                        <div className="editorial-heading text-lg font-bold text-[var(--obsidian)] mt-0.5">
                          {st.count} <span className="text-xs font-normal text-[var(--muted)]">({st.bottles} btl)</span>
                        </div>
                        <div className="text-[var(--burgundy)] font-semibold">{formatRMDecimal(st.revenue)}</div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Financial Breakdowns: Tier, Size & Delivery Zone */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                  <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                    <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                      Nuza Signature vs Nuza Intense
                    </h4>
                    <div className="space-y-2 text-xs">
                      {profitMetrics.byTier.map((row) => (
                        <div key={row.key} className="p-2.5 bg-[var(--white)] border border-[var(--line)] lining-nums flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-[var(--obsidian)]">{row.label}</div>
                            <div className="text-[var(--muted)]">{row.bottles} btl · Cost {formatRMDecimal(row.cost)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-[var(--burgundy)]">+{formatRMDecimal(row.profit)}</div>
                            <div className="text-[var(--obsidian)]">{formatRMDecimal(row.revenue)} · {row.marginPct.toFixed(1)}%</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                    <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                      Breakdown by Bottle Size
                    </h4>
                    <div className="space-y-2 text-xs">
                      {profitMetrics.bySize.map((row) => (
                        <div key={row.key} className="p-2.5 bg-[var(--white)] border border-[var(--line)] lining-nums flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-[var(--obsidian)]">{row.label}</div>
                            <div className="text-[var(--muted)]">{row.bottles} btl · Cost {formatRMDecimal(row.cost)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-[var(--burgundy)]">+{formatRMDecimal(row.profit)}</div>
                            <div className="text-[var(--obsidian)]">{formatRMDecimal(row.revenue)} · {row.marginPct.toFixed(1)}%</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                    <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                      Free Delivery vs Other Orders
                    </h4>
                    <div className="space-y-2 text-xs">
                      {profitMetrics.byDeliveryZone.map((row) => (
                        <div key={row.key} className="p-2.5 bg-[var(--white)] border border-[var(--line)] lining-nums flex items-center justify-between gap-2">
                          <div>
                            <div className="font-semibold text-[var(--obsidian)]">{row.label}</div>
                            <div className="text-[var(--muted)]">{row.orders} order(s) · {row.bottles} btl · Cost {formatRMDecimal(row.cost)}</div>
                          </div>
                          <div className="text-right">
                            <div className="font-bold text-[var(--burgundy)]">+{formatRMDecimal(row.profit)}</div>
                            <div className="text-[var(--obsidian)]">{formatRMDecimal(row.revenue)} · {row.marginPct.toFixed(1)}%</div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Top Sellers by Profit + Day / Week / Month */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
                  <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                    <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                      Perfume Profit Ranking (Top Sellers)
                    </h4>
                    {profitMetrics.byPerfume.length === 0 ? (
                      <div className="p-4 bg-[var(--white)] border border-[var(--line)] text-xs text-[var(--muted)]">
                        No Paid, Compounded, or Delivered perfume sales yet.
                      </div>
                    ) : (
                      <div className="overflow-x-auto border border-[var(--line)]">
                        <table className="w-full text-left text-xs lining-nums">
                          <thead className="bg-[var(--obsidian)] text-[var(--cream)] uppercase text-[10px]">
                            <tr>
                              <th className="py-2 px-2.5">Perfume</th>
                              <th className="py-2 px-2.5 text-right">Btl</th>
                              <th className="py-2 px-2.5 text-right">Rev</th>
                              <th className="py-2 px-2.5 text-right">Cost</th>
                              <th className="py-2 px-2.5 text-right">Profit</th>
                              <th className="py-2 px-2.5 text-right">Margin</th>
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-[var(--line)] bg-[var(--white)]">
                            {profitMetrics.byPerfume.map((row) => (
                              <tr key={row.key}>
                                <td className="py-2 px-2.5 text-[var(--obsidian)] font-medium">{row.label}</td>
                                <td className="py-2 px-2.5 text-right">{row.bottles}</td>
                                <td className="py-2 px-2.5 text-right text-[var(--obsidian)] font-semibold">{formatRMDecimal(row.revenue)}</td>
                                <td className="py-2 px-2.5 text-right text-[var(--muted)]">{formatRMDecimal(row.cost)}</td>
                                <td className="py-2 px-2.5 text-right font-bold text-[var(--burgundy)]">{formatRMDecimal(row.profit)}</td>
                                <td className="py-2 px-2.5 text-right text-[var(--muted)]">{row.marginPct.toFixed(1)}%</td>
                              </tr>
                            ))}
                          </tbody>
                        </table>
                      </div>
                    )}
                  </div>

                  <div className="bg-[var(--cream)] border border-[var(--line)] p-5 space-y-3">
                    <div className="flex items-center justify-between gap-2 flex-wrap">
                      <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)]">
                        Revenue, Cost &amp; Profit by Period
                      </h4>
                      <div className="flex items-center gap-1">
                        {(['day', 'week', 'month'] as const).map((mode) => (
                          <button
                            key={mode}
                            type="button"
                            onClick={() => setPeriodTab(mode)}
                            className={`min-h-[36px] px-2.5 py-1 border text-xs font-bold uppercase cursor-pointer transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                              periodTab === mode
                                ? 'bg-[var(--obsidian)] text-[var(--white)] border-[var(--obsidian)]'
                                : 'bg-[var(--white)] text-[var(--muted)] border-[var(--line)] hover:text-[var(--obsidian)]'
                            }`}
                          >
                            {mode}
                          </button>
                        ))}
                      </div>
                    </div>

                    {(() => {
                      const periodRows =
                        periodTab === 'day'
                          ? profitMetrics.byDay
                          : periodTab === 'week'
                            ? profitMetrics.byWeek
                            : profitMetrics.byMonth;
                      return periodRows.length === 0 ? (
                        <div className="p-4 bg-[var(--white)] border border-[var(--line)] text-xs text-[var(--muted)]">
                          No Paid, Compounded, or Delivered orders in this period view yet.
                        </div>
                      ) : (
                        <div className="overflow-x-auto border border-[var(--line)]">
                          <table className="w-full text-left text-xs lining-nums">
                            <thead className="bg-[var(--obsidian)] text-[var(--cream)] uppercase text-[10px]">
                              <tr>
                                <th className="py-2 px-2.5">Period</th>
                                <th className="py-2 px-2.5 text-right">Ord</th>
                                <th className="py-2 px-2.5 text-right">Rev</th>
                                <th className="py-2 px-2.5 text-right">Cost</th>
                                <th className="py-2 px-2.5 text-right">Profit</th>
                                <th className="py-2 px-2.5 text-right">Margin</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y divide-[var(--line)] bg-[var(--white)]">
                              {periodRows.map((row) => (
                                <tr key={row.key}>
                                  <td className="py-2 px-2.5 text-[var(--obsidian)] font-medium">{row.label}</td>
                                  <td className="py-2 px-2.5 text-right">{row.orders}</td>
                                  <td className="py-2 px-2.5 text-right text-[var(--obsidian)] font-semibold">{formatRMDecimal(row.revenue)}</td>
                                  <td className="py-2 px-2.5 text-right text-[var(--muted)]">{formatRMDecimal(row.cost)}</td>
                                  <td className="py-2 px-2.5 text-right font-bold text-[var(--burgundy)]">{formatRMDecimal(row.profit)}</td>
                                  <td className="py-2 px-2.5 text-right text-[var(--muted)]">{row.marginPct.toFixed(1)}%</td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      );
                    })()}
                  </div>
                </div>

                {/* Specific Fragrance Oil Consumption Breakdown */}
                <div className="bg-[var(--cream)] border border-[var(--line)] p-6">
                  <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)] mb-2 flex items-center gap-2">
                    <Drop className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                    <span>Oil Consumption Breakdown by Fragrance</span>
                  </h4>
                  <p className="text-xs text-[var(--muted)] mb-4">
                    Shows exact milliliters of European fine oil pipetted into bottles per perfume formulation.
                  </p>

                  {Object.keys(summary.oilBreakdown).length === 0 ? (
                    <div className="p-6 bg-[var(--white)] border border-[var(--line)] text-center text-xs text-[var(--muted)]">
                      No perfume orders recorded yet. As orders are submitted, each scent's oil consumption will be tracked here.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {Object.entries(summary.oilBreakdown).map(([name, ml]) => (
                        <div key={name} className="p-3 bg-[var(--white)] border border-[var(--line)] flex items-center justify-between">
                          <span className="text-xs text-[var(--obsidian)] font-medium truncate max-w-[170px]">{name}</span>
                          <span className="editorial-heading font-bold text-sm text-[var(--burgundy)]">{ml} ml</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Equity & Profit Distribution Breakdown */}
                <div className="bg-[var(--cream)] border border-[var(--line)] p-5">
                  <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)] mb-3 flex items-center gap-2">
                    <CurrencyCircleDollar className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                    <span>Projected Milestone Profit Distribution (Playbook Model)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-[var(--white)] border border-[var(--line)]">
                      <span className="text-[var(--muted)] block">Seed Partner (Dad · 50%)</span>
                      <span className="editorial-heading text-base font-bold text-[var(--obsidian)] lining-nums">
                        {formatRMDecimal(profitMetrics.realizedProfit * 0.5)}
                      </span>
                    </div>
                    <div className="p-3 bg-[var(--white)] border border-[var(--line)]">
                      <span className="text-[var(--muted)] block">Operations &amp; Tech (You · 27%)</span>
                      <span className="editorial-heading text-base font-bold text-[var(--burgundy)] lining-nums">
                        {formatRMDecimal(profitMetrics.realizedProfit * 0.27)}
                      </span>
                    </div>
                    <div className="p-3 bg-[var(--white)] border border-[var(--line)]">
                      <span className="text-[var(--muted)] block">Marketing &amp; Outreach (23%)</span>
                      <span className="editorial-heading text-base font-bold text-[var(--obsidian)] lining-nums">
                        {formatRMDecimal(profitMetrics.realizedProfit * 0.23)}
                      </span>
                    </div>
                  </div>
                </div>

              </div>
            )}

            {/* ================= TAB 2: ORDERS TABLE ================= */}
            {activeTab === 'orders' && (
              <div>
                <div className="flex items-center justify-between mb-3 flex-wrap gap-2">
                  <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)] flex items-center gap-2">
                    <Package className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                    <span>Recorded Customer Orders ({orders.length})</span>
                  </h4>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="editorial-btn editorial-btn-secondary !min-h-[44px] !px-3.5"
                    >
                      <DownloadSimple className="w-4 h-4" aria-hidden="true" />
                      <span>Export Orders to Excel/CSV</span>
                    </button>

                    {!sheetsConfigured && orders.length > 0 && !confirmClearOrders && (
                      <button
                        type="button"
                        onClick={() => setConfirmClearOrders(true)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-xs text-[var(--burgundy)] border border-[var(--line)] hover:border-[var(--obsidian)] cursor-pointer"
                        aria-label="Reset test orders"
                        title="Reset test orders"
                      >
                        <ArrowsClockwise className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {confirmClearOrders && (
                  <div className="mb-3 p-3 bg-[var(--cream)] border border-[var(--burgundy)] flex flex-wrap items-center justify-between gap-2 text-xs text-[var(--obsidian)]">
                    <span>Clear all locally recorded test orders? This cannot be undone.</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmClearOrders(false)}
                        className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3.5 !py-1.5"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmClearOrders}
                        className="editorial-btn editorial-btn-primary !min-h-[40px] !px-3.5 !py-1.5"
                      >
                        Confirm Clear
                      </button>
                    </div>
                  </div>
                )}

                {dashboardNotice && (
                  <div className="mb-3 p-3 bg-[var(--cream)] border border-[var(--obsidian)] text-xs text-[var(--obsidian)] flex items-center justify-between gap-2">
                    <span>{dashboardNotice}</span>
                    <button
                      type="button"
                      onClick={() => setDashboardNotice('')}
                      className="min-h-[44px] px-3 text-[var(--burgundy)] hover:text-[var(--obsidian)] cursor-pointer inline-flex items-center font-semibold"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {orders.length === 0 ? (
                  <div className="bg-[var(--cream)] border border-[var(--line)] p-8 text-center text-xs text-[var(--muted)]">
                    No orders recorded yet. When customers submit through the website, their full contact details and order lines will be recorded here immediately.
                  </div>
                ) : (
                  <div className="overflow-x-auto border border-[var(--line)]">
                    <table className="w-full text-left text-xs text-[var(--obsidian)]">
                      <thead className="bg-[var(--obsidian)] text-[var(--cream)] uppercase text-[10px] tracking-wider border-b border-[var(--line)]">
                        <tr>
                          <th className="py-2.5 px-3">Order ID</th>
                          <th className="py-2.5 px-3">Customer Contact</th>
                          <th className="py-2.5 px-3">Campus Location</th>
                          <th className="py-2.5 px-3">Items Ordered</th>
                          <th className="py-2.5 px-3">Total</th>
                          <th className="py-2.5 px-3">Status</th>
                          <th className="py-2.5 px-3 text-center">1-Click Follow-Up</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)] bg-[var(--white)]">
                        {orders.map(order => {
                          const analyzed = profitMetrics.analyzedByOrderId[order.id];
                          const normStatus = analyzed ? analyzed.status : normalizeOrderStatus(order.status);
                          const isOverdue = Boolean(analyzed?.isOverdueAwaitingPayment);
                          return (
                          <tr
                            key={order.id}
                            className={`hover:bg-[var(--cream)]/50 align-top transition-colors duration-[var(--duration-micro)] [transition-timing-function:var(--ease)] ${
                              normStatus === 'Ghosted'
                                ? 'opacity-40'
                                : isOverdue
                                  ? 'bg-[var(--cream)]'
                                  : ''
                            }`}
                          >
                            {/* Order ID */}
                            <td className="py-3 px-3 font-mono text-[var(--burgundy)] font-semibold whitespace-nowrap">
                              {order.id}
                              <div className="text-[10px] text-[var(--muted)] font-normal">
                                {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                              {isOverdue && (
                                <div className="mt-1 inline-block px-1.5 py-0.5 bg-[var(--cream)] text-[var(--burgundy)] border border-[var(--burgundy)] text-[10px] font-sans font-bold">
                                  &gt;24h Awaiting
                                </div>
                              )}
                            </td>

                            {/* Customer & Phone */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="text-[var(--obsidian)] font-medium">{order.studentName}</div>
                              {order.studentPhone ? (
                                <a
                                  href={`tel:${order.studentPhone}`}
                                  className="min-h-[44px] text-[11px] text-[var(--burgundy)] hover:underline inline-flex items-center gap-1"
                                >
                                  <Phone className="w-3 h-3" aria-hidden="true" />
                                  <span>{order.studentPhone}</span>
                                </a>
                              ) : (
                                <span className="text-[10px] text-[var(--muted)]">No phone recorded</span>
                              )}
                            </td>

                            {/* Campus Location & Delivery Area */}
                            <td className="py-3 px-3 text-xs">
                              <div className="flex items-center gap-1 text-[var(--obsidian)]">
                                <Buildings className="w-3.5 h-3.5 text-[var(--burgundy)] shrink-0" aria-hidden="true" />
                                <span>{order.deliveryArea || order.collegeHostel || 'Campus Hub'}</span>
                              </div>
                              {isFreeDeliveryArea(order.deliveryArea) ? (
                                <div className="text-xs text-[var(--burgundy)] font-semibold mt-0.5">
                                  {FREE_DELIVERY_BADGE_TEXT}
                                </div>
                              ) : isUtmHostelDeliveryArea(order.deliveryArea) ? (
                                <div className="text-xs text-[var(--burgundy)] font-semibold mt-0.5">
                                  {getDeliveryStatusLabel(order.deliveryArea)}
                                  {order.collegeHostel && order.collegeHostel !== 'Campus Hub' ? ` · ${order.collegeHostel}` : ''}
                                </div>
                              ) : (
                                <div className="text-xs text-[var(--muted)] mt-0.5">{order.pickupStation.replace(' Hub', '')}</div>
                              )}
                            </td>

                            {/* Items Ordered + Per-Line Profit + Founder-Only Custom Cost Inputs */}
                            <td className="py-3 px-3 min-w-[260px]">
                              {order.items && order.items.length > 0 && (
                                <ul className="space-y-2">
                                  {order.items.map((item, i) => {
                                    const analyzedLine = analyzed?.lines[i];
                                    if (isCustomOrderItem(item)) {
                                      const draftKey = `${order.id}:${i}`;
                                      const draft = customDrafts[draftKey];
                                      const mlVal = draft?.ml ?? (item.actualMl ? String(item.actualMl) : '');
                                      const oilVal =
                                        draft?.oil ??
                                        (item.actualOilPercent !== null && item.actualOilPercent !== undefined
                                          ? String(item.actualOilPercent)
                                          : '');
                                      return (
                                        <li key={i} className="text-[11px] text-[var(--muted)] lining-nums space-y-1.5">
                                          <div>
                                            <span className="text-[var(--obsidian)] font-semibold">{item.fullName}</span>
                                            {' '}<span className="text-[var(--burgundy)] font-semibold">Custom</span>
                                            {' '}×{item.quantity}
                                            {' '}
                                            {analyzedLine?.costPending ? (
                                              <span className="inline-block px-1.5 py-0.5 bg-[var(--cream)] border border-[var(--burgundy)] text-[var(--burgundy)] font-semibold text-[10px]">
                                                Cost pending
                                              </span>
                                            ) : (
                                              <span className="text-[var(--muted)]">
                                                ({formatRMDecimal(analyzedLine?.netRevenue ?? item.price * item.quantity)} · Cost {formatRMDecimal(analyzedLine?.lineCost ?? 0)} ·{' '}
                                                <strong className="text-[var(--burgundy)]">
                                                  +{formatRMDecimal(analyzedLine?.lineProfit ?? 0)}
                                                </strong>
                                                )
                                              </span>
                                            )}
                                          </div>

                                          {/* Founder-only custom blend actual ml & oil % inputs */}
                                          <div className="flex flex-wrap items-center gap-1.5">
                                            <input
                                              type="number"
                                              min={1}
                                              step="any"
                                              placeholder="ml"
                                              aria-label={`Actual ml for ${order.id} custom line ${i + 1}`}
                                              value={mlVal}
                                              onChange={(e) =>
                                                setCustomDrafts((prev) => ({
                                                  ...prev,
                                                  [draftKey]: { ...prev[draftKey], ml: e.target.value, oil: oilVal },
                                                }))
                                              }
                                              className="w-16 min-h-[36px] bg-[var(--white)] border border-[var(--line)] px-2 py-1 text-xs text-[var(--obsidian)] focus:outline-none focus:border-[var(--obsidian)]"
                                            />
                                            <input
                                              type="number"
                                              min={0}
                                              max={100}
                                              step="any"
                                              placeholder="oil %"
                                              aria-label={`Actual oil percent for ${order.id} custom line ${i + 1}`}
                                              value={oilVal}
                                              onChange={(e) =>
                                                setCustomDrafts((prev) => ({
                                                  ...prev,
                                                  [draftKey]: { ...prev[draftKey], ml: mlVal, oil: e.target.value },
                                                }))
                                              }
                                              className="w-16 min-h-[36px] bg-[var(--white)] border border-[var(--line)] px-2 py-1 text-xs text-[var(--obsidian)] focus:outline-none focus:border-[var(--obsidian)]"
                                            />
                                            <button
                                              type="button"
                                              disabled={Boolean(draft?.saving)}
                                              onClick={() =>
                                                void handleSaveCustomCost(
                                                  order.id,
                                                  i,
                                                  item.actualMl ?? null,
                                                  item.actualOilPercent ?? null,
                                                  false
                                                )
                                              }
                                              data-testid={`custom-cost-save-${order.id}-${i}`}
                                              className="editorial-btn editorial-btn-secondary !min-h-[36px] !px-2.5 !py-1 !text-[11px]"
                                            >
                                              {draft?.saving ? 'Saving...' : 'Save Cost'}
                                            </button>
                                          </div>

                                          {draft?.warning && (
                                            <div
                                              role="alert"
                                              className="p-2 bg-[var(--cream)] border border-[var(--burgundy)] text-[var(--burgundy)] text-[11px] flex flex-wrap items-center justify-between gap-2"
                                            >
                                              <span>{draft.warning}</span>
                                              {draft.shortfall50ml && (
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    void handleSaveCustomCost(
                                                      order.id,
                                                      i,
                                                      item.actualMl ?? null,
                                                      item.actualOilPercent ?? null,
                                                      true
                                                    )
                                                  }
                                                  className="px-2 py-1 bg-[var(--obsidian)] hover:bg-[var(--burgundy)] text-[var(--white)] text-[10px] font-bold cursor-pointer"
                                                >
                                                  Save Anyway (Shortfall)
                                                </button>
                                              )}
                                            </div>
                                          )}
                                        </li>
                                      );
                                    }
                                    const conc = item.concentration || OIL_CONCENTRATION;
                                    const tierName = item.tierName || getTierName(conc);
                                    const lineRev = analyzedLine?.netRevenue ?? item.price * item.quantity;
                                    const lineCost =
                                      analyzedLine?.lineCost ??
                                      calculateUnitCostRM(parseInt(item.size, 10), conc, costSettings) * item.quantity;
                                    const lineProfit = analyzedLine?.lineProfit ?? (lineRev - lineCost);
                                    return (
                                      <li key={i} className="text-[11px] text-[var(--muted)] lining-nums">
                                        <span className="text-[var(--obsidian)] font-semibold">{item.fullName || item.fragranceName}</span>
                                        {' '}<span className="text-[var(--burgundy)] font-semibold">{tierName}</span>
                                        {' '}<span className="text-[var(--muted)]">({item.size} · {conc}% oil)</span>
                                        {' '}×{item.quantity}
                                        {' '}
                                        <span className="text-[var(--muted)]">
                                          ({formatRMDecimal(lineRev)} · Cost {formatRMDecimal(lineCost)} ·{' '}
                                          <strong className="text-[var(--burgundy)]">
                                            {lineProfit >= 0 ? '+' : ''}
                                            {formatRMDecimal(lineProfit)}
                                          </strong>
                                          )
                                        </span>
                                      </li>
                                    );
                                  })}
                                </ul>
                              )}
                              {order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0 && (
                                <div className="mt-1.5 text-[11px] text-[var(--obsidian)] bg-[var(--cream)] border border-[var(--line)] px-2 py-1 lining-nums">
                                  Sample set: {order.sampleSet.perfumes.map(p => p.name).join(', ')} ({order.sampleSet.perfumes.length} x {order.sampleSet.vialSizeMl} ml · {formatRM(order.sampleSet.price)})
                                </div>
                              )}
                              {(!order.items || order.items.length === 0) && !order.sampleSet?.enabled && (
                                <span className="text-[var(--muted)] text-xs">Standard order</span>
                              )}
                            </td>

                            {/* Total Price, Cost & Profit per Order */}
                            <td className="py-3 px-3 whitespace-nowrap lining-nums">
                              <div className="font-semibold text-[var(--obsidian)]">{formatRMDecimal(order.totalPrice)}</div>
                              {analyzed?.costPending ? (
                                <div className="text-[10px] text-[var(--burgundy)] font-semibold mt-0.5">
                                  Cost pending
                                </div>
                              ) : (
                                <>
                                  <div className="text-[10px] text-[var(--muted)]">
                                    Cost {formatRMDecimal(analyzed?.cost ?? 0)}
                                  </div>
                                  <div className="text-[11px] font-bold text-[var(--burgundy)]">
                                    Profit {formatRMDecimal(analyzed?.profit ?? 0)} ({(analyzed?.marginPct ?? 0).toFixed(1)}%)
                                  </div>
                                </>
                              )}
                              {order.discountCode && (
                                <div className="text-[10px] text-[var(--burgundy)]">
                                  -{formatRM(order.discountAmount || 0)} ({order.discountCode})
                                </div>
                              )}
                            </td>

                            {/* Quick Workflow Actions + Manual Status Dropdown */}
                            <td className="py-3 px-3 whitespace-nowrap space-y-1.5">
                              <select
                                aria-label={`Order status for ${order.studentName || order.id}`}
                                value={normStatus}
                                disabled={isUpdatingOrderId === order.id}
                                onChange={e => void handleStatusChange(order.id, e.target.value as OrderStatus)}
                                className="min-h-[44px] w-full text-[10px] font-bold uppercase px-2.5 py-2 border border-[var(--line)] bg-[var(--white)] text-[var(--obsidian)] cursor-pointer focus:outline-none focus:border-[var(--obsidian)]"
                              >
                                {availableStatuses.map((st) => (
                                  <option key={st} value={st}>
                                    {st}
                                  </option>
                                ))}
                              </select>

                              <div className="flex flex-wrap gap-1">
                                <button
                                  type="button"
                                  disabled={isUpdatingOrderId === order.id || normStatus === 'Paid'}
                                  onClick={() => void handleStatusChange(order.id, 'Paid')}
                                  data-testid={`mark-paid-${order.id}`}
                                  className="min-h-[36px] px-2 py-1 bg-[var(--cream)] border border-[var(--line)] text-[10px] font-semibold text-[var(--obsidian)] hover:border-[var(--obsidian)] cursor-pointer disabled:opacity-40"
                                >
                                  Mark paid
                                </button>
                                <button
                                  type="button"
                                  disabled={isUpdatingOrderId === order.id || normStatus === 'Compounded'}
                                  onClick={() => void handleStatusChange(order.id, 'Compounded')}
                                  data-testid={`mark-compounded-${order.id}`}
                                  className="min-h-[36px] px-2 py-1 bg-[var(--cream)] border border-[var(--line)] text-[10px] font-semibold text-[var(--obsidian)] hover:border-[var(--obsidian)] cursor-pointer disabled:opacity-40"
                                >
                                  Mark compounded
                                </button>
                                <button
                                  type="button"
                                  disabled={isUpdatingOrderId === order.id || normStatus === 'Delivered'}
                                  onClick={() => void handleStatusChange(order.id, 'Delivered')}
                                  data-testid={`mark-delivered-${order.id}`}
                                  className="min-h-[36px] px-2 py-1 bg-[var(--cream)] border border-[var(--line)] text-[10px] font-semibold text-[var(--burgundy)] hover:border-[var(--obsidian)] cursor-pointer disabled:opacity-40"
                                >
                                  Mark delivered
                                </button>
                              </div>
                            </td>

                              {/* 1-Click WhatsApp Follow-up button */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              {order.studentPhone ? (
                                <button
                                  type="button"
                                  onClick={() => handleFollowUpCustomer(order)}
                                  className="editorial-btn editorial-btn-secondary !min-h-[40px] !px-3 !py-1.5"
                                  title="Send follow-up WhatsApp to confirm their order"
                                >
                                  <WhatsAppIcon className="w-4 h-4" />
                                  <span>Ping on WhatsApp</span>
                                </button>
                              ) : (
                                <span className="text-xs text-[var(--muted)]">—</span>
                              )}
                            </td>
                          </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* ================= TAB 3: VIP SURVEY VOUCHERS REGISTRY ================= */}
            {activeTab === 'vouchers' && (
              <div className="space-y-4">
                <div className="flex items-center justify-between flex-wrap gap-3">
                  <div>
                    <h4 className="editorial-heading text-sm font-bold text-[var(--obsidian)] flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                      <span>Survey VIP {SURVEY_DISCOUNT_PERCENT}% Voucher Registry ({allVouchers.length} Total)</span>
                    </h4>
                    <p className="text-xs text-[var(--muted)] mt-0.5">
                      Live single source of truth from the Google Sheet Vouchers tab. Each code is one-time use only.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportVouchersCSV}
                    className="editorial-btn editorial-btn-primary !min-h-[44px] !px-4"
                  >
                    <DownloadSimple className="w-4 h-4" aria-hidden="true" />
                    <span>Download Vouchers CSV (For Mail Merge)</span>
                  </button>
                </div>

                {/* Search Bar & Summary Stats */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[var(--cream)] p-3 border border-[var(--line)]">
                  <div className="relative w-full sm:w-80">
                    <label htmlFor="voucher-search-input" className="sr-only">
                      Search vouchers by student email or voucher code
                    </label>
                    <MagnifyingGlass className="w-4 h-4 text-[var(--muted)] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="voucher-search-input"
                      type="text"
                      value={voucherSearch}
                      onChange={e => setVoucherSearch(e.target.value)}
                      placeholder="Search by student email or voucher code..."
                      className="editorial-input !min-h-[44px] !pl-10 !pr-3 !py-2 text-xs"
                    />
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-4 h-4 text-[var(--burgundy)]" aria-hidden="true" />
                      <span className="text-[var(--muted)]">Redeemed:</span>
                      <strong className="text-[var(--obsidian)] font-bold">{redeemedVouchersCount}</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-4 h-4 text-[var(--muted)]" aria-hidden="true" />
                      <span className="text-[var(--muted)]">Unused:</span>
                      <strong className="text-[var(--obsidian)] font-bold">{allVouchers.length - redeemedVouchersCount}</strong>
                    </div>
                  </div>
                </div>

                {/* Vouchers Table */}
                <div className="overflow-x-auto border border-[var(--line)] max-h-[460px] overflow-y-auto">
                  <table className="w-full text-left text-xs text-[var(--obsidian)]">
                    <thead className="bg-[var(--obsidian)] text-[var(--cream)] uppercase text-[10px] tracking-wider border-b border-[var(--line)] sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3">Voucher Code</th>
                        <th className="py-2.5 px-3">Student Email</th>
                        <th className="py-2.5 px-3">Language</th>
                        <th className="py-2.5 px-3">Discount</th>
                        <th className="py-2.5 px-3">Status</th>
                        <th className="py-2.5 px-3">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--line)] bg-[var(--white)]">
                      {filteredVouchers.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="py-6 px-3 text-center text-[var(--muted)]">
                            {sheetsConfigured
                              ? 'No vouchers found in the Vouchers tab yet.'
                              : 'Connect Google Sheets Web App URL to load live vouchers.'}
                          </td>
                        </tr>
                      ) : (
                        filteredVouchers.map((v) => {
                          const isRedeemed = v.status === 'Used';
                          const isReissuing = reissuingCode === v.code;
                          return (
                            <tr key={v.code} className="hover:bg-[var(--cream)]/50">
                              <td className="py-2.5 px-3 font-mono text-[var(--burgundy)] font-semibold">
                                {v.code}
                              </td>
                              <td className="py-2.5 px-3 text-[var(--obsidian)]">
                                {v.email}
                              </td>
                              <td className="py-2.5 px-3 text-[var(--muted)]">
                                {v.surveyLanguage}
                              </td>
                              <td className="py-2.5 px-3 font-semibold text-[var(--burgundy)] lining-nums">
                                {v.discountPercent}% OFF
                              </td>
                              <td className="py-2.5 px-3">
                                {isRedeemed ? (
                                  <span className="px-2 py-0.5 text-xs font-bold bg-[var(--cream)] text-[var(--muted)] border border-[var(--line)]">
                                    Used{v.orderId ? ` · ${v.orderId}` : v.usedAt ? ` · ${String(v.usedAt).slice(0, 10)}` : ''}
                                  </span>
                                ) : (
                                  <span className="px-2 py-0.5 text-xs font-bold bg-[var(--obsidian)] text-[var(--white)] border border-[var(--obsidian)]">
                                    Unused
                                  </span>
                                )}
                              </td>
                              <td className="py-2.5 px-3">
                                <button
                                  type="button"
                                  disabled={Boolean(reissuingCode)}
                                  onClick={() => void handleReissueVoucher(v.code)}
                                  className="editorial-btn editorial-btn-secondary !min-h-[34px] !px-2.5 !py-1 !text-[11px] whitespace-nowrap"
                                >
                                  {isReissuing ? 'Reissuing...' : 'Reissue code'}
                                </button>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            <p className="pt-3 border-t border-[var(--line)] text-xs text-[var(--muted)]">
              {activeTab === 'inventory'
                ? 'Raw materials update automatically as orders are placed. Use "Edit Initial Stock" to adjust starting inventory.'
                : activeTab === 'orders'
                  ? 'Tip: If a customer ignores you on WhatsApp, switch their status to "Ghosted" to immediately free their bottle slot.'
                  : 'Vouchers are validated and redeemed atomically in the Google Sheet under LockService.'}
            </p>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
