import React, { useState, useEffect, useMemo } from 'react';
import * as Dialog from '@radix-ui/react-dialog';
import {
  X,
  TrendingUp,
  DollarSign,
  Download,
  PackageCheck,
  RefreshCw,
  Phone,
  Building2,
  Tag,
  Search,
  CheckCircle,
  Clock,
  Boxes,
  Edit3,
  Droplets,
  Save
} from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import {
  getStoredOrders,
  getOperationsSummary,
  updateOrderStatus,
  saveLabStock,
  clearStoredOrders,
  isCustomOrderItem,
  DEFAULT_LAB_STOCK,
  ORDERS_UPDATED_EVENT,
  type OrderRecord,
  type LabInventoryStock
} from '../utils/orderTracker';
import { SURVEY_DISCOUNT_CODES, getUsedCodesMap } from '../data/discountCodes';
import {
  OIL_CONCENTRATION,
  DROP_CONFIG,
  NET_MARGIN_RATIO,
  SURVEY_DISCOUNT_PERCENT,
  formatRM
} from '../config/fragranceConfig';

interface FounderDashboardModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const FounderDashboardModal: React.FC<FounderDashboardModalProps> = ({ isOpen, onClose }) => {
  const [orders, setOrders] = useState<OrderRecord[]>([]);
  const [summary, setSummary] = useState(getOperationsSummary());
  const [activeTab, setActiveTab] = useState<'inventory' | 'orders' | 'vouchers'>('inventory');
  const [voucherSearch, setVoucherSearch] = useState<string>('');
  const [usedCodesMap, setUsedCodesMap] = useState<Record<string, string>>({});
  const [confirmClearOrders, setConfirmClearOrders] = useState<boolean>(false);
  const [dashboardNotice, setDashboardNotice] = useState<string>('');

  // Stock edit state
  const [isEditingStock, setIsEditingStock] = useState<boolean>(false);
  const [stockForm, setStockForm] = useState<LabInventoryStock>(DEFAULT_LAB_STOCK);

  const refreshData = () => {
    const loadedOrders = getStoredOrders();
    const loadedSummary = getOperationsSummary();
    setOrders(loadedOrders);
    setSummary(loadedSummary);
    setUsedCodesMap(getUsedCodesMap());
    setStockForm(loadedSummary.labStock);
  };

  useEffect(() => {
    if (!isOpen) return;
    const openRaf = requestAnimationFrame(() => {
      refreshData();
      setConfirmClearOrders(false);
      setDashboardNotice('');
    });
    const onOrdersChanged = () => refreshData();
    window.addEventListener(ORDERS_UPDATED_EVENT, onOrdersChanged);
    return () => {
      cancelAnimationFrame(openRaf);
      window.removeEventListener(ORDERS_UPDATED_EVENT, onOrdersChanged);
    };
  }, [isOpen]);

  const handleStatusChange = (orderId: string, status: OrderRecord['status']) => {
    updateOrderStatus(orderId, status);
    refreshData();
  };

  const handleSaveStock = (e: React.FormEvent) => {
    e.preventDefault();
    saveLabStock(stockForm);
    setIsEditingStock(false);
    refreshData();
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
        .map(i =>
          isCustomOrderItem(i)
            ? `${i.fullName} x${i.quantity}`
            : `${i.fullName || i.fragranceName} (${i.size} ${i.concentration || OIL_CONCENTRATION}% oil x${i.quantity})`
        )
        .join(', ')
      : '';
    const sampleSummary = order.sampleSet?.enabled
      ? `Sample set: ${order.sampleSet.perfumes.map(p => p.name).join(', ')} (${order.sampleSet.perfumes.length} x ${order.sampleSet.vialSizeMl} ml)`
      : '';
    const itemsSummary = [bottleSummary, sampleSummary].filter(Boolean).join(' + ') || 'perfumes';

    const followUpMsg = `Salam & Hi ${order.studentName}! 👋

This is Yaser from NUZA Fragrance House. 
We received your ${DROP_CONFIG.dropNumber} reservation (Order #${order.id}) for:
${itemsSummary} — Total ${formatRM(order.totalPrice)}

Preferred Pickup: ${order.pickupStation} (${order.collegeHostel || 'Campus Hub'})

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
      'Items',
      'Sample Set',
      'Total Bottles',
      'Original Price (RM)',
      'Promo Code',
      'Discount (RM)',
      'Final Total (RM)',
      'Pickup Hub',
      'Status',
      'Oil Used (ml)',
      'Alcohol Used (ml)',
      'Notes'
    ];

    const rows = orders.map(o => {
      const itemsSummary = o.items && o.items.length > 0
        ? o.items
          .map(item =>
            isCustomOrderItem(item)
              ? `${item.fullName} x${item.quantity}${item.notes ? ` (${item.notes})` : ''}`
              : `${item.fullName || item.fragranceName} ${item.size} (${item.concentration || OIL_CONCENTRATION}% oil) x${item.quantity}`
          )
          .join(' | ')
        : 'None';
      const sampleSummary = o.sampleSet?.enabled
        ? `Sample set: ${o.sampleSet.perfumes.map(p => p.name).join(', ')} (${o.sampleSet.perfumes.length} x ${o.sampleSet.vialSizeMl} ml @ ${o.sampleSet.concentration || OIL_CONCENTRATION}%)`
        : 'None';
      return [
        o.id,
        `"${new Date(o.timestamp).toLocaleString()}"`,
        `"${o.studentName.replace(/"/g, '""')}"`,
        `"${(o.studentPhone || '').replace(/"/g, '""')}"`,
        `"${(o.collegeHostel || '').replace(/"/g, '""')}"`,
        `"${itemsSummary.replace(/"/g, '""')}"`,
        `"${sampleSummary.replace(/"/g, '""')}"`,
        o.totalBottles ?? 0,
        o.originalPrice ?? o.totalPrice,
        `"${o.discountCode || 'None'}"`,
        o.discountAmount || 0,
        o.totalPrice,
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

  // Export 129 VIP Vouchers CSV for Mail Merge
  const handleExportVouchersCSV = () => {
    const vouchersList = Object.values(SURVEY_DISCOUNT_CODES);
    const headers = ['Email', 'Discount_Code', 'Discount_Percent', 'Survey_Language', 'Status', 'Redeemed_Details'];
    const rows = vouchersList.map(v => {
      const redeemed = usedCodesMap[v.code];
      return [
        v.email,
        v.code,
        `${SURVEY_DISCOUNT_PERCENT}%`,
        v.surveyLanguage,
        redeemed ? 'Redeemed' : 'Unused',
        `"${redeemed || ''}"`
      ];
    });

    const csvContent = 'data:text/csv;charset=utf-8,' + [headers.join(','), ...rows.map(e => e.join(','))].join('\n');
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `NUZA_Survey_20Percent_Vouchers_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleConfirmClearOrders = () => {
    clearStoredOrders();
    setConfirmClearOrders(false);
    setDashboardNotice('All locally stored orders were cleared.');
    refreshData();
  };

  // Vouchers list computation (memoized)
  const allVouchers = useMemo(() => Object.values(SURVEY_DISCOUNT_CODES), []);
  const redeemedVouchersCount = useMemo(
    () => allVouchers.filter((v) => !!usedCodesMap[v.code]).length,
    [allVouchers, usedCodesMap]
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
        <Dialog.Overlay className="fixed inset-0 z-50 bg-[#070103]/85 backdrop-blur-[4px]" />
        <Dialog.Content className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-1.5rem)] sm:w-[calc(100%-3rem)] max-w-5xl -translate-x-1/2 -translate-y-1/2 glass-modal rounded-3xl border border-[#D4AF37]/30 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col focus:outline-none">
          {/* Header */}
          <div className="p-5 sm:p-6 bg-gradient-to-r from-[#2c0813] via-[#1a040b] to-[#2c0813] border-b border-[#D4AF37]/30 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-full bg-[#D4AF37]/20 border border-[#D4AF37]/40 flex items-center justify-center text-[#F6E3B4] shrink-0">
                <TrendingUp className="w-5 h-5" aria-hidden="true" />
              </div>
              <div className="min-w-0">
                <Dialog.Title className="font-cinzel text-lg sm:text-xl font-bold text-white">
                  Laboratory Inventory &amp; Operations Command
                </Dialog.Title>
                <Dialog.Description className="text-xs text-[#D8C7B8]">
                  Founder Real-Time Stock • Bottles, Oil &amp; Alcohol Consumed • 1-Click WhatsApp Follow-up
                </Dialog.Description>
              </div>
            </div>

            <Dialog.Close asChild>
              <button
                type="button"
                aria-label="Close founder dashboard"
                className="w-11 h-11 flex items-center justify-center text-[#B8A79A] hover:text-white rounded-full hover:bg-white/10 transition-colors cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" aria-hidden="true" />
              </button>
            </Dialog.Close>
          </div>

          {/* Tab Navigation */}
          <div className="px-4 sm:px-6 pt-2 border-b border-[#D4AF37]/30 bg-[#17040a] flex items-center gap-4 overflow-x-auto">
            <button
              type="button"
              onClick={() => setActiveTab('inventory')}
              className={`min-h-[44px] py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'inventory'
                ? 'border-[#D4AF37] text-[#F6E3B4]'
                : 'border-transparent text-[#B8A79A] hover:text-white'
                }`}
            >
              <Boxes className="w-4 h-4" aria-hidden="true" />
              <span>Raw Materials &amp; Stock</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('orders')}
              className={`min-h-[44px] py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'orders'
                ? 'border-[#D4AF37] text-[#F6E3B4]'
                : 'border-transparent text-[#B8A79A] hover:text-white'
                }`}
            >
              <PackageCheck className="w-4 h-4" aria-hidden="true" />
              <span>Customer Orders ({orders.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('vouchers')}
              className={`min-h-[44px] py-2 text-xs font-bold uppercase tracking-wider flex items-center gap-2 border-b-2 whitespace-nowrap transition-colors cursor-pointer ${activeTab === 'vouchers'
                ? 'border-[#D4AF37] text-[#F6E3B4]'
                : 'border-transparent text-[#B8A79A] hover:text-white'
                }`}
            >
              <Tag className="w-4 h-4" aria-hidden="true" />
              <span>VIP Survey Vouchers ({allVouchers.length})</span>
              {redeemedVouchersCount > 0 && (
                <span className="bg-emerald-950 text-emerald-300 text-[10px] px-2 py-0.5 rounded-full font-bold">
                  {redeemedVouchersCount} redeemed
                </span>
              )}
            </button>
          </div>

          {/* Body */}
          <div className="p-6 overflow-y-auto space-y-6 text-left">

            {/* Top KPI Cards - Real-time metrics */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">

              <div className="bg-[#1b050b] border border-[#D4AF37]/30 p-4 rounded-2xl">
                <div className="text-[10px] text-[#B8A79A] uppercase font-bold tracking-wider mb-1">
                  Customers &amp; Bottles Sold
                </div>
                <div className="font-cinzel text-2xl font-bold text-white lining-nums">
                  {summary.totalBottlesSold} <span className="text-sm font-normal text-[#B8A79A]">bottles</span>
                </div>
                <div className="text-[11px] text-[#F6E3B4] mt-1 lining-nums">
                  {summary.activeOrdersCount} order(s)
                  {summary.totalSampleSetsSold > 0 ? ` · ${summary.totalSampleSetsSold} sample set(s)` : ''}
                </div>
              </div>

              <div className="bg-[#1b050b] border border-[#D4AF37]/30 p-4 rounded-2xl">
                <div className="text-[10px] text-[#B8A79A] uppercase font-bold tracking-wider mb-1">
                  Gross Orders Value
                </div>
                <div className="font-cinzel text-2xl font-bold text-[#F6E3B4] lining-nums">
                  {formatRM(summary.totalGrossRevenue)}
                </div>
                <div className="text-[11px] text-[#B8A79A] mt-1 lining-nums">
                  Avg {formatRM(summary.activeOrdersCount > 0 ? Math.round(summary.totalGrossRevenue / summary.activeOrdersCount) : 0)} per student
                </div>
              </div>

              <div className="bg-[#1b050b] border border-[#D4AF37]/30 p-4 rounded-2xl">
                <div className="text-[10px] text-[#B8A79A] uppercase font-bold tracking-wider mb-1">
                  Projected Net Profit
                </div>
                <div className="font-cinzel text-2xl font-bold text-emerald-400 lining-nums">
                  {formatRM(summary.estimatedNetProfit)}
                </div>
                <div className="text-[11px] text-[#B8A79A] mt-1 lining-nums">
                  {(NET_MARGIN_RATIO * 100).toFixed(1)}% Net margin model
                </div>
              </div>

              <div className="bg-[#1b050b] border border-[#D4AF37]/30 p-4 rounded-2xl">
                <div className="text-[10px] text-[#B8A79A] uppercase font-bold tracking-wider mb-1">
                  Materials Consumed
                </div>
                <div className="font-cinzel text-2xl font-bold text-cyan-400 lining-nums">
                  {summary.totalOilUsedMl} ml
                </div>
                <div className="text-[11px] text-[#B8A79A] mt-1 lining-nums">
                  Oil + {summary.totalAlcoholUsedMl} ml Alcohol
                </div>
              </div>

            </div>

            {/* ================= TAB 1: RAW MATERIALS & LABORATORY INVENTORY ================= */}
            {activeTab === 'inventory' && (
              <div className="space-y-6">

                {/* Material Inventory Stock Head */}
                <div className="bg-[#1b050b] border border-[#D4AF37]/30 rounded-3xl p-6">
                  <div className="flex items-center justify-between mb-4 flex-wrap gap-2">
                    <div>
                      <h4 className="font-cinzel text-base font-bold text-white flex items-center gap-2">
                        <Boxes className="w-5 h-5 text-[#D4AF37]" aria-hidden="true" />
                        <span>Physical Laboratory Raw Material Stock</span>
                      </h4>
                      <p className="text-xs text-[#B8A79A] mt-0.5">
                        Tracks what you have in the lab vs what orders have consumed in real-time.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={() => setIsEditingStock(!isEditingStock)}
                      className="min-h-[44px] px-4 py-2 rounded-xl bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F6E3B4] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#140306] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Edit3 className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{isEditingStock ? 'Close Editor' : 'Edit Initial Stock'}</span>
                    </button>
                  </div>

                  {/* Edit Form Drawer */}
                  {isEditingStock && (
                    <form onSubmit={handleSaveStock} className="mb-6 p-4 bg-[#140306] rounded-2xl border border-[#D4AF37]/40 space-y-3">
                      <div className="text-xs font-bold text-[#F6E3B4] uppercase tracking-wider mb-2">
                        Set Your Current Laboratory Starting Stock
                      </div>
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        <div>
                          <label htmlFor="stock-bottles" className="block text-[10px] text-[#B8A79A] uppercase mb-1">Total Bottles</label>
                          <input
                            id="stock-bottles"
                            type="number"
                            min={0}
                            value={stockForm.initialBottles}
                            onChange={e => setStockForm({ ...stockForm, initialBottles: Math.max(0, Number(e.target.value)) })}
                            className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/30 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-alcohol" className="block text-[10px] text-[#B8A79A] uppercase mb-1">Perfumer Alcohol (ml)</label>
                          <input
                            id="stock-alcohol"
                            type="number"
                            min={0}
                            value={stockForm.initialAlcoholMl}
                            onChange={e => setStockForm({ ...stockForm, initialAlcoholMl: Math.max(0, Number(e.target.value)) })}
                            className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/30 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-oil" className="block text-[10px] text-[#B8A79A] uppercase mb-1">Total Oil Stock (ml)</label>
                          <input
                            id="stock-oil"
                            type="number"
                            min={0}
                            value={stockForm.initialOilMl}
                            onChange={e => setStockForm({ ...stockForm, initialOilMl: Math.max(0, Number(e.target.value)) })}
                            className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/30 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                        <div>
                          <label htmlFor="stock-atomizers" className="block text-[10px] text-[#B8A79A] uppercase mb-1">Gold Atomizers</label>
                          <input
                            id="stock-atomizers"
                            type="number"
                            min={0}
                            value={stockForm.initialAtomizers}
                            onChange={e => setStockForm({ ...stockForm, initialAtomizers: Math.max(0, Number(e.target.value)) })}
                            className="w-full min-h-[44px] bg-[#1b050b] border border-[#D4AF37]/30 rounded-lg px-2.5 py-2 text-xs text-white focus:outline-none focus:border-[#D4AF37]"
                          />
                        </div>
                      </div>
                      <div className="flex justify-end pt-2">
                        <button
                          type="submit"
                          className="btn-gold-primary min-h-[44px] px-5 rounded-xl font-bold text-xs flex items-center gap-1.5"
                        >
                          <Save className="w-3.5 h-3.5" aria-hidden="true" />
                          <span>Save Starting Stock</span>
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Live Gauges Grid */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">

                    {/* Bottles */}
                    <div className="p-4 bg-[#140306] rounded-2xl border border-[#D4AF37]/20 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-[#B8A79A] tracking-wider block">
                        Empty Glass Bottles
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-cinzel text-3xl font-extrabold text-white">
                          {summary.remainingBottles}
                        </span>
                        <span className="text-xs text-[#B8A79A]">
                          of {summary.labStock.initialBottles} available
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-[#D4AF37] w-full h-full rounded-full origin-left transition-transform duration-500"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingBottles / (summary.labStock.initialBottles || 1)))})` }}
                        />
                      </div>
                      <div className="text-[11px] text-emerald-400">
                        {summary.totalBottlesSold} bottles compounded/sold
                      </div>
                    </div>

                    {/* Perfumer's Alcohol */}
                    <div className="p-4 bg-[#140306] rounded-2xl border border-[#D4AF37]/20 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-[#B8A79A] tracking-wider block">
                        Perfumer Alcohol (99.8%)
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-cinzel text-3xl font-extrabold text-cyan-400">
                          {summary.remainingAlcoholMl} <span className="text-sm font-normal">ml</span>
                        </span>
                        <span className="text-xs text-[#B8A79A]">
                          of {summary.labStock.initialAlcoholMl} ml
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-cyan-400 w-full h-full rounded-full origin-left transition-transform duration-500"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingAlcoholMl / (summary.labStock.initialAlcoholMl || 1)))})` }}
                        />
                      </div>
                      <div className="text-[11px] text-[#B8A79A]">
                        Used: <strong className="text-white">{summary.totalAlcoholUsedMl} ml</strong>
                      </div>
                    </div>

                    {/* Fragrance Oils */}
                    <div className="p-4 bg-[#140306] rounded-2xl border border-[#D4AF37]/20 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-[#B8A79A] tracking-wider block">
                        Pure European Fragrance Oils
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-cinzel text-3xl font-extrabold text-[#F6E3B4]">
                          {summary.remainingOilMl} <span className="text-sm font-normal">ml</span>
                        </span>
                        <span className="text-xs text-[#B8A79A]">
                          of {summary.labStock.initialOilMl} ml
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-gradient-to-r from-[#F6E3B4] to-[#D4AF37] w-full h-full rounded-full origin-left transition-transform duration-500"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingOilMl / (summary.labStock.initialOilMl || 1)))})` }}
                        />
                      </div>
                      <div className="text-[11px] text-[#B8A79A]">
                        Used: <strong className="text-white">{summary.totalOilUsedMl} ml</strong>
                      </div>
                    </div>

                    {/* Gold Atomizers & Caps */}
                    <div className="p-4 bg-[#140306] rounded-2xl border border-[#D4AF37]/20 space-y-2">
                      <span className="text-[10px] uppercase font-bold text-[#B8A79A] tracking-wider block">
                        Crimped Atomizers &amp; Caps
                      </span>
                      <div className="flex items-baseline justify-between">
                        <span className="font-cinzel text-3xl font-extrabold text-amber-300">
                          {summary.remainingAtomizers}
                        </span>
                        <span className="text-xs text-[#B8A79A]">
                          of {summary.labStock.initialAtomizers} left
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-2 overflow-hidden">
                        <div
                          className="bg-amber-400 w-full h-full rounded-full origin-left transition-transform duration-500"
                          style={{ transform: `scaleX(${Math.min(1, Math.max(0, summary.remainingAtomizers / (summary.labStock.initialAtomizers || 1)))})` }}
                        />
                      </div>
                      <div className="text-[11px] text-[#B8A79A]">
                        Crimped: <strong className="text-white">{summary.totalBottlesSold} units</strong>
                      </div>
                    </div>

                  </div>

                </div>

                {/* Specific Fragrance Oil Consumption Breakdown */}
                <div className="bg-[#1b050b] border border-[#D4AF37]/30 rounded-3xl p-6">
                  <h4 className="font-cinzel text-sm font-bold text-white mb-2 flex items-center gap-2">
                    <Droplets className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                    <span>Oil Consumption Breakdown by Fragrance</span>
                  </h4>
                  <p className="text-xs text-[#B8A79A] mb-4">
                    Shows exact milliliters of European fine oil pipetted into bottles per perfume formulation.
                  </p>

                  {Object.keys(summary.oilBreakdown).length === 0 ? (
                    <div className="p-6 bg-[#140306] rounded-2xl border border-[#D4AF37]/20 text-center text-xs text-[#B8A79A]">
                      No perfume orders recorded yet. As orders are submitted, each scent's oil consumption will be tracked here.
                    </div>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                      {Object.entries(summary.oilBreakdown).map(([name, ml]) => (
                        <div key={name} className="p-3 bg-[#140306] rounded-xl border border-[#D4AF37]/20 flex items-center justify-between">
                          <span className="text-xs text-white font-medium truncate max-w-[170px]">{name}</span>
                          <span className="font-cinzel font-bold text-sm text-[#F6E3B4]">{ml} ml</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                {/* Equity & Profit Distribution Breakdown */}
                <div className="bg-[#1c060d] border border-[#D4AF37]/30 rounded-2xl p-5">
                  <h4 className="font-cinzel text-sm font-bold text-white mb-3 flex items-center gap-2">
                    <DollarSign className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                    <span>Projected Milestone Profit Distribution (Playbook Model)</span>
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div className="p-3 bg-[#130306] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[#B8A79A] block">Seed Partner (Dad · 50%)</span>
                      <span className="font-cinzel text-base font-bold text-[#F6E3B4] lining-nums">
                        {formatRM(Math.round(summary.estimatedNetProfit * 0.5))}
                      </span>
                    </div>
                    <div className="p-3 bg-[#130306] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[#B8A79A] block">Operations &amp; Tech (You · 27%)</span>
                      <span className="font-cinzel text-base font-bold text-emerald-400 lining-nums">
                        {formatRM(Math.round(summary.estimatedNetProfit * 0.27))}
                      </span>
                    </div>
                    <div className="p-3 bg-[#130306] rounded-xl border border-[#D4AF37]/20">
                      <span className="text-[#B8A79A] block">Marketing &amp; Outreach (23%)</span>
                      <span className="font-cinzel text-base font-bold text-[#F6E3B4] lining-nums">
                        {formatRM(Math.round(summary.estimatedNetProfit * 0.23))}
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
                  <h4 className="font-cinzel text-sm font-bold text-white flex items-center gap-2">
                    <PackageCheck className="w-4 h-4 text-[#D4AF37]" />
                    <span>Recorded Customer Orders ({orders.length})</span>
                  </h4>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={handleExportCSV}
                      className="min-h-[44px] px-3.5 py-2 rounded-lg bg-[#D4AF37]/20 border border-[#D4AF37]/40 text-[#F6E3B4] text-xs font-semibold hover:bg-[#D4AF37] hover:text-[#140306] transition-colors flex items-center gap-1.5 cursor-pointer"
                    >
                      <Download className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>Export Orders to Excel/CSV</span>
                    </button>

                    {orders.length > 0 && !confirmClearOrders && (
                      <button
                        type="button"
                        onClick={() => setConfirmClearOrders(true)}
                        className="min-w-[44px] min-h-[44px] inline-flex items-center justify-center text-xs text-rose-400 hover:text-rose-300 rounded-xl hover:bg-rose-950/30 cursor-pointer"
                        aria-label="Reset test orders"
                        title="Reset test orders"
                      >
                        <RefreshCw className="w-4 h-4" aria-hidden="true" />
                      </button>
                    )}
                  </div>
                </div>

                {confirmClearOrders && (
                  <div className="mb-3 p-3 rounded-xl bg-rose-950/50 border border-rose-500/40 flex flex-wrap items-center justify-between gap-2 text-xs text-rose-200">
                    <span>Clear all locally recorded test orders? This cannot be undone.</span>
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setConfirmClearOrders(false)}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg bg-white/10 hover:bg-white/20 text-white cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="button"
                        onClick={handleConfirmClearOrders}
                        className="min-h-[44px] px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-semibold cursor-pointer"
                      >
                        Confirm Clear
                      </button>
                    </div>
                  </div>
                )}

                {dashboardNotice && (
                  <div className="mb-3 p-3 rounded-xl bg-[#24070f] border border-[#D4AF37]/40 text-xs text-[#F6E3B4] flex items-center justify-between gap-2">
                    <span>{dashboardNotice}</span>
                    <button
                      type="button"
                      onClick={() => setDashboardNotice('')}
                      className="min-h-[44px] px-3 text-[#B8A79A] hover:text-white cursor-pointer inline-flex items-center"
                    >
                      Dismiss
                    </button>
                  </div>
                )}

                {orders.length === 0 ? (
                  <div className="bg-[#1b050b] border border-[#D4AF37]/20 rounded-2xl p-8 text-center text-xs text-[#B8A79A]">
                    No orders recorded yet. When customers submit through the website, their full contact details and order lines will be recorded here immediately.
                  </div>
                ) : (
                  <div className="overflow-x-auto rounded-2xl border border-[#D4AF37]/30">
                    <table className="w-full text-left text-xs text-[#D8C7B8]">
                      <thead className="bg-[#24070f] text-[#F6E3B4] uppercase text-[10px] tracking-wider border-b border-[#D4AF37]/30">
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
                      <tbody className="divide-y divide-[#D4AF37]/15 bg-[#140306]">
                        {orders.map(order => (
                          <tr
                            key={order.id}
                            className={`hover:bg-white/[0.02] align-top transition-colors ${order.status === 'Ghosted' ? 'opacity-40' : ''
                              }`}
                          >
                            {/* Order ID */}
                            <td className="py-3 px-3 font-mono text-[#D4AF37] whitespace-nowrap">
                              {order.id}
                              <div className="text-[10px] text-[#B8A79A]">
                                {new Date(order.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                              </div>
                            </td>

                            {/* Customer & Phone */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="text-white font-medium">{order.studentName}</div>
                              {order.studentPhone ? (
                                <a
                                  href={`tel:${order.studentPhone}`}
                                  className="min-h-[44px] text-[11px] text-emerald-400 hover:underline inline-flex items-center gap-1"
                                >
                                  <Phone className="w-3 h-3" aria-hidden="true" />
                                  <span>{order.studentPhone}</span>
                                </a>
                              ) : (
                                <span className="text-[10px] text-[#B8A79A]">No phone recorded</span>
                              )}
                            </td>

                            {/* Campus Location */}
                            <td className="py-3 px-3 text-[11px]">
                              <div className="flex items-center gap-1 text-[#D8C7B8]">
                                <Building2 className="w-3 h-3 text-[#D4AF37] flex-shrink-0" aria-hidden="true" />
                                <span>{order.collegeHostel || 'Campus Hub'}</span>
                              </div>
                              <div className="text-[10px] text-[#B8A79A] mt-0.5">{order.pickupStation.replace(' Hub', '')}</div>
                            </td>

                            {/* Items Ordered */}
                            <td className="py-3 px-3">
                              {order.items && order.items.length > 0 && (
                                <ul className="space-y-0.5">
                                  {order.items.map((item, i) => (
                                    <li key={i} className="text-[11px] text-[#C5B3A3] lining-nums">
                                      {isCustomOrderItem(item) ? (
                                        <>
                                          <span className="text-white font-semibold">{item.fullName}</span>
                                          {' '}<span className="text-[#D4AF37]">Custom</span>
                                          {' '}×{item.quantity}
                                          {' '}<span className="text-[#B8A79A]">({formatRM(item.price * item.quantity)})</span>
                                        </>
                                      ) : (
                                        <>
                                          <span className="text-white font-semibold">{item.fullName || item.fragranceName}</span>
                                          {' '}<span className="text-[#D4AF37]">{item.size} ({item.concentration || OIL_CONCENTRATION}% oil)</span>
                                          {' '}×{item.quantity}
                                          {' '}<span className="text-[#B8A79A]">({formatRM(item.price * item.quantity)})</span>
                                        </>
                                      )}
                                    </li>
                                  ))}
                                </ul>
                              )}
                              {order.sampleSet?.enabled && order.sampleSet.perfumes.length > 0 && (
                                <div className="mt-1.5 text-[11px] text-[#F6E3B4] bg-[#240810] border border-[#D4AF37]/25 rounded-lg px-2 py-1 lining-nums">
                                  Sample set: {order.sampleSet.perfumes.map(p => p.name).join(', ')} ({order.sampleSet.perfumes.length} x {order.sampleSet.vialSizeMl} ml · {formatRM(order.sampleSet.price)})
                                </div>
                              )}
                              {(!order.items || order.items.length === 0) && !order.sampleSet?.enabled && (
                                <span className="text-[#B8A79A] text-xs">Standard order</span>
                              )}
                            </td>

                            {/* Total Price with Promo breakdown */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <div className="font-semibold text-white lining-nums">{formatRM(order.totalPrice)}</div>
                              {order.discountCode && (
                                <div className="text-[10px] text-emerald-400 lining-nums">
                                  -{formatRM(order.discountAmount || 0)} ({order.discountCode})
                                </div>
                              )}
                            </td>

                            {/* Order Status Selector */}
                            <td className="py-3 px-3 whitespace-nowrap">
                              <select
                                aria-label={`Order status for ${order.studentName || order.id}`}
                                value={order.status}
                                onChange={e => handleStatusChange(order.id, e.target.value as OrderRecord['status'])}
                                className={`min-h-[44px] text-[10px] font-bold uppercase rounded-lg px-2.5 py-2 border cursor-pointer focus:outline-none focus:border-[#D4AF37] ${order.status === 'Collected'
                                  ? 'bg-emerald-950/80 text-emerald-300 border-emerald-500/40'
                                  : order.status === 'Compounded'
                                    ? 'bg-cyan-950/80 text-cyan-300 border-cyan-500/40'
                                    : order.status === 'Ghosted'
                                      ? 'bg-rose-950/80 text-rose-300 border-rose-500/40'
                                      : 'bg-amber-950/80 text-amber-300 border-amber-500/40'
                                  }`}
                              >
                                <option value="Pending" className="bg-[#140306] text-amber-300">Pending</option>
                                <option value="Compounded" className="bg-[#140306] text-cyan-300">Compounded</option>
                                <option value="Collected" className="bg-[#140306] text-emerald-300">Collected</option>
                                <option value="Ghosted" className="bg-[#140306] text-rose-300">Ghosted (Ignored)</option>
                              </select>
                            </td>

                            {/* 1-Click WhatsApp Follow-up button */}
                            <td className="py-3 px-3 text-center whitespace-nowrap">
                              {order.studentPhone ? (
                                <button
                                  type="button"
                                  onClick={() => handleFollowUpCustomer(order)}
                                  className="min-h-[44px] px-3 py-2 rounded-lg bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 hover:bg-emerald-500 hover:text-[#140306] text-[11px] font-semibold transition-colors inline-flex items-center gap-1.5 cursor-pointer shadow-sm"
                                  title="Send follow-up WhatsApp to confirm their order"
                                >
                                  <WhatsAppIcon className="w-3.5 h-3.5" />
                                  <span>Ping on WhatsApp</span>
                                </button>
                              ) : (
                                <span className="text-[10px] text-[#B8A79A]">—</span>
                              )}
                            </td>
                          </tr>
                        ))}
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
                    <h4 className="font-cinzel text-sm font-bold text-white flex items-center gap-2">
                      <Tag className="w-4 h-4 text-[#D4AF37]" aria-hidden="true" />
                      <span>Survey VIP {SURVEY_DISCOUNT_PERCENT}% Voucher Registry ({allVouchers.length} Total)</span>
                    </h4>
                    <p className="text-xs text-[#B8A79A] mt-0.5">
                      129 unique students from the campus surveys. Each code is one-time use only.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={handleExportVouchersCSV}
                    className="btn-gold-primary min-h-[44px] px-4 rounded-lg text-xs font-bold flex items-center gap-1.5 shadow-md"
                  >
                    <Download className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>Download Vouchers CSV (For Mail Merge)</span>
                  </button>
                </div>

                {/* Search Bar & Summary Stats */}
                <div className="flex flex-col sm:flex-row gap-3 items-center justify-between bg-[#19040b] p-3 rounded-2xl border border-[#D4AF37]/25">
                  <div className="relative w-full sm:w-80">
                    <label htmlFor="voucher-search-input" className="sr-only">
                      Search vouchers by student email or voucher code
                    </label>
                    <Search className="w-4 h-4 text-[#D4AF37] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" aria-hidden="true" />
                    <input
                      id="voucher-search-input"
                      type="text"
                      value={voucherSearch}
                      onChange={e => setVoucherSearch(e.target.value)}
                      placeholder="Search by student email or voucher code..."
                      className="w-full min-h-[44px] bg-[#120306] border border-[#D4AF37]/30 rounded-xl pl-10 pr-3 py-2 text-xs text-white placeholder-[#B8A79A]/80 placeholder:opacity-100 focus:outline-none focus:border-[#D4AF37]"
                    />
                  </div>

                  <div className="flex items-center gap-4 text-xs">
                    <div className="flex items-center gap-1.5">
                      <CheckCircle className="w-3.5 h-3.5 text-emerald-400" aria-hidden="true" />
                      <span className="text-[#B8A79A]">Redeemed:</span>
                      <strong className="text-emerald-400 font-bold">{redeemedVouchersCount}</strong>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Clock className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
                      <span className="text-[#B8A79A]">Unused:</span>
                      <strong className="text-white font-bold">{allVouchers.length - redeemedVouchersCount}</strong>
                    </div>
                  </div>
                </div>

                {/* Vouchers Table */}
                <div className="overflow-x-auto rounded-2xl border border-[#D4AF37]/30 max-h-[460px] overflow-y-auto">
                  <table className="w-full text-left text-xs text-[#D8C7B8]">
                    <thead className="bg-[#24070f] text-[#F6E3B4] uppercase text-[10px] tracking-wider border-b border-[#D4AF37]/30 sticky top-0 z-10">
                      <tr>
                        <th className="py-2.5 px-3">Voucher Code</th>
                        <th className="py-2.5 px-3">Student Email</th>
                        <th className="py-2.5 px-3">Language</th>
                        <th className="py-2.5 px-3">Discount</th>
                        <th className="py-2.5 px-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#D4AF37]/15 bg-[#140306]">
                      {filteredVouchers.map(v => {
                        const isRedeemed = !!usedCodesMap[v.code];
                        return (
                          <tr key={v.code} className="hover:bg-white/[0.02]">
                            <td className="py-2.5 px-3 font-mono text-[#D4AF37] font-semibold">
                              {v.code}
                            </td>
                            <td className="py-2.5 px-3 text-white">
                              {v.email}
                            </td>
                            <td className="py-2.5 px-3 text-[#B8A79A]">
                              {v.surveyLanguage}
                            </td>
                            <td className="py-2.5 px-3 font-semibold text-emerald-400 lining-nums">
                              {v.discountPercent}% OFF
                            </td>
                            <td className="py-2.5 px-3">
                              {isRedeemed ? (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-950/80 text-amber-300 border border-amber-500/30">
                                  Redeemed: {usedCodesMap[v.code]}
                                </span>
                              ) : (
                                <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-950/80 text-emerald-300 border border-emerald-500/30">
                                  Unused (Active)
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

          </div>

          {/* Footer */}
          <div className="p-4 bg-[#1b050b] border-t border-[#D4AF37]/25 flex flex-wrap items-center justify-between gap-3 text-xs text-[#B8A79A]">
            <span>
              {activeTab === 'inventory'
                ? 'Raw materials update automatically as orders are placed. Use "Edit Initial Stock" to adjust starting inventory.'
                : activeTab === 'orders'
                  ? 'Tip: If a customer ignores you on WhatsApp, switch their status to "Ghosted" to immediately free their bottle slot.'
                  : 'All 129 survey codes are registered. The website rejects invalid codes and prevents reusing codes.'}
            </span>
            <Dialog.Close asChild>
              <button
                type="button"
                className="min-h-[44px] px-5 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold cursor-pointer shrink-0"
              >
                Close Dashboard
              </button>
            </Dialog.Close>
          </div>

        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
};
