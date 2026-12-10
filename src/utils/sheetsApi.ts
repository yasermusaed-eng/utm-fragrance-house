import { getDeliveryFeeRM, type CostSettings, type DeliveryAreaOption } from '../config/pricing';
import type { LabInventoryStock, OrderRecord } from './orderTracker';
import type { StockBySizeSnapshot } from './profitAnalytics';

const SHEETS_WEBAPP_URL = (import.meta.env.VITE_SHEETS_WEBAPP_URL || '').trim();
const DASHBOARD_TOKEN_SESSION_KEY = 'nuza_founder_session_token';
const RETRY_QUEUE_STORAGE_KEY = 'nuza_pending_sheet_queue';

export function isSheetsConfigured(): boolean {
  return Boolean(SHEETS_WEBAPP_URL);
}

export function getFounderSessionToken(): string {
  try {
    return (sessionStorage.getItem(DASHBOARD_TOKEN_SESSION_KEY) || '').trim();
  } catch {
    return '';
  }
}

export function setFounderSessionToken(token: string): void {
  try {
    sessionStorage.setItem(DASHBOARD_TOKEN_SESSION_KEY, token.trim());
  } catch {
    // ignore storage errors in restricted contexts
  }
}

export function clearFounderSessionToken(): void {
  try {
    sessionStorage.removeItem(DASHBOARD_TOKEN_SESSION_KEY);
  } catch {
    // ignore
  }
}

export interface VoucherRecord {
  code: string;
  discountPercent: number;
  email: string;
  surveyLanguage: string;
  status: 'Unused' | 'Used';
  usedAt?: string;
  orderId?: string;
  emailStatus?: string;
  emailSentAt?: string;
  emailError?: string;
  notes?: string;
}

export interface DiscountCode {
  code: string;
  discountPercent: number;
}

export interface SheetsPostResponse {
  ok: boolean;
  error?: string;
  warning?: string;
  unauthorized?: boolean;
  duplicate?: boolean;
  stockError?: boolean;
  voucherError?: boolean;
  valid?: boolean;
  used?: boolean;
  code?: string;
  discountPercent?: number;
  oldCode?: string;
  newCode?: string;
  shortfall50ml?: boolean;
  orderId?: string;
  certificateRange?: string;
  status?: OrderRecord['status'];
  order?: OrderRecord;
  orders?: OrderRecord[];
  vouchers?: VoucherRecord[];
  labStock?: LabInventoryStock;
  stockBySize?: StockBySizeSnapshot;
  costSettings?: CostSettings;
  settings?: CostSettings;
  statuses?: string[];
  serverTime?: string;
}

export interface PublicStockResponse {
  ok: boolean;
  error?: string;
  stockBySize?: StockBySizeSnapshot;
  updatedAt?: string;
}

export async function fetchPublicStockFromSheets(timeoutMs = 8000): Promise<PublicStockResponse> {
  if (!SHEETS_WEBAPP_URL) {
    return { ok: false, error: 'Google Sheets Web App URL is not configured.' };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const sep = SHEETS_WEBAPP_URL.includes('?') ? '&' : '?';
    const response = await fetch(`${SHEETS_WEBAPP_URL}${sep}action=stock`, {
      method: 'GET',
      redirect: 'follow',
      signal: controller?.signal,
    });
    const text = await response.text();
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }
    const parsed = JSON.parse(text) as PublicStockResponse;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Unexpected stock response from Google Sheets.' };
    }
    return parsed;
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Unable to refresh bottle counts.',
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

/**
 * Sends JSON as `text/plain;charset=utf-8` so browsers never issue a CORS preflight
 * OPTIONS request against Google Apps Script Web App URLs.
 */
async function postToSheets(
  payload: Record<string, unknown>,
  timeoutMs = 12000
): Promise<SheetsPostResponse> {
  if (!SHEETS_WEBAPP_URL) {
    return { ok: false, error: 'Google Sheets Web App URL is not configured.' };
  }

  const controller = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timeoutId = controller ? setTimeout(() => controller.abort(), timeoutMs) : null;

  try {
    const response = await fetch(SHEETS_WEBAPP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller?.signal,
    });

    const text = await response.text();
    if (!response.ok) {
      return { ok: false, error: `HTTP ${response.status}` };
    }

    const parsed = JSON.parse(text) as SheetsPostResponse;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'Unexpected response from Google Sheets.' };
    }
    return parsed;
  } catch (err) {
    if (err instanceof Error && err.name === 'AbortError') {
      return { ok: false, error: 'Request timed out waiting for Google Sheets.' };
    }
    return {
      ok: false,
      error: err instanceof Error ? err.message : 'Network error reaching Google Sheets.',
    };
  } finally {
    if (timeoutId) clearTimeout(timeoutId);
  }
}

export interface CreateOrderSheetPayload {
  action: 'createOrder';
  clientRequestId: string;
  localOrderId: string;
  websiteHp: string;
  studentName: string;
  studentPhone: string;
  studentEmail?: string;
  deliveryArea: DeliveryAreaOption;
  deliveryFee: number;
  collegeHostel?: string;
  pickupStation: string;
  discountCode?: string;
  discountAmount: number;
  notes: string;
  items: OrderRecord['items'];
}

export function buildCreateOrderPayload(
  order: OrderRecord,
  clientRequestId: string,
  websiteHp = ''
): CreateOrderSheetPayload {
  return {
    action: 'createOrder',
    clientRequestId,
    localOrderId: order.localId || order.id,
    websiteHp: websiteHp.trim(),
    studentName: order.studentName.trim().slice(0, 80),
    studentPhone: order.studentPhone.trim().slice(0, 24),
    studentEmail: order.studentEmail ? order.studentEmail.trim().slice(0, 120) : undefined,
    deliveryArea: order.deliveryArea || 'Other area',
    deliveryFee: typeof order.deliveryFee === 'number' ? order.deliveryFee : getDeliveryFeeRM(order.deliveryArea),
    collegeHostel: order.collegeHostel && order.collegeHostel !== 'Campus Hub' ? order.collegeHostel.trim().slice(0, 80) : undefined,
    pickupStation: order.pickupStation.trim().slice(0, 80),
    discountCode: order.discountCode ? order.discountCode.trim().slice(0, 32) : undefined,
    discountAmount: Number(order.discountAmount || 0),
    notes: (order.notes || '').trim().slice(0, 300),
    items: order.items,
  };
}

export async function postOrderToSheets(payload: CreateOrderSheetPayload): Promise<SheetsPostResponse> {
  return postToSheets(payload as unknown as Record<string, unknown>, 12000);
}

export function getPendingRetryQueue(): CreateOrderSheetPayload[] {
  try {
    const raw = localStorage.getItem(RETRY_QUEUE_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CreateOrderSheetPayload[]) : [];
  } catch {
    return [];
  }
}

export function enqueuePendingRetryOrder(payload: CreateOrderSheetPayload): void {
  try {
    const queue = getPendingRetryQueue().filter(
      (item) => item.clientRequestId !== payload.clientRequestId
    );
    queue.push(payload);
    localStorage.setItem(RETRY_QUEUE_STORAGE_KEY, JSON.stringify(queue));
  } catch {
    // ignore quota issues
  }
}

export function removePendingRetryOrder(clientRequestId: string): void {
  try {
    const next = getPendingRetryQueue().filter(
      (item) => item.clientRequestId !== clientRequestId
    );
    localStorage.setItem(RETRY_QUEUE_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // ignore
  }
}

export interface DashboardSheetsPayload {
  ok: boolean;
  error?: string;
  unauthorized?: boolean;
  orders?: OrderRecord[];
  vouchers?: VoucherRecord[];
  labStock?: LabInventoryStock;
  stockBySize?: StockBySizeSnapshot;
  costSettings?: CostSettings;
  settings?: CostSettings;
  statuses?: string[];
  serverTime?: string;
}

export async function fetchDashboardFromSheets(token: string): Promise<DashboardSheetsPayload> {
  const cleanToken = token.trim();
  if (!cleanToken) {
    return { ok: false, unauthorized: true, error: 'Please enter your founder token.' };
  }
  return postToSheets({ action: 'dashboard', token: cleanToken }, 15000);
}

export async function updateOrderStatusInSheets(
  token: string,
  orderId: string,
  status: OrderRecord['status']
): Promise<SheetsPostResponse> {
  return postToSheets(
    {
      action: 'updateStatus',
      token: token.trim(),
      orderId,
      status,
    },
    12000
  );
}

export async function updateCustomCostInSheets(
  token: string,
  orderId: string,
  itemIndex: number,
  actualMl: number,
  actualOilPercent: number,
  force = false
): Promise<SheetsPostResponse> {
  return postToSheets(
    {
      action: 'updateCustomCost',
      token: token.trim(),
      orderId,
      itemIndex,
      actualMl,
      actualOilPercent,
      force,
    },
    12000
  );
}

export async function saveLabStockInSheets(
  token: string,
  stock: LabInventoryStock
): Promise<SheetsPostResponse> {
  return postToSheets(
    {
      action: 'saveStock',
      token: token.trim(),
      stock,
    },
    12000
  );
}

export async function validateVoucherInSheets(inputCode: string): Promise<{
  isValid: boolean;
  used?: boolean;
  discount?: DiscountCode;
  message: string;
}> {
  const normalized = inputCode.trim().toUpperCase();
  if (!normalized) {
    return { isValid: false, message: 'Please enter a voucher code.' };
  }
  if (!SHEETS_WEBAPP_URL) {
    return {
      isValid: false,
      message: 'Voucher verification is unavailable right now. Please try again later.',
    };
  }

  const res = await postToSheets(
    {
      action: 'validateVoucher',
      code: normalized,
    },
    10000
  );

  if (res.ok && res.valid && res.discountPercent) {
    return {
      isValid: true,
      discount: {
        code: res.code || normalized,
        discountPercent: res.discountPercent,
      },
      message: `VIP ${res.discountPercent}% Survey Reward Applied! (-${res.discountPercent}%)`,
    };
  }

  return {
    isValid: false,
    used: Boolean(res.used),
    message: res.error || 'Could not verify voucher code. Please try again.',
  };
}

export async function reissueVoucherInSheets(
  token: string,
  code: string
): Promise<SheetsPostResponse> {
  return postToSheets(
    {
      action: 'reissueVoucher',
      token: token.trim(),
      code: code.trim().toUpperCase(),
    },
    12000
  );
}

export function generateClientRequestId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `req-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}
