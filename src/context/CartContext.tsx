import React, { createContext, useContext, useState, useEffect, useRef, useCallback, useMemo } from 'react';
import {
  getProductById,
  type BottleSize,
  type Product,
} from '../data/fragrances';
import {
  DEFAULT_BOTTLE_SIZE,
  MIN_BUDGET,
  clampConcentration,
  getCatalogPrice,
  getTierName,
  type ValidConcentration,
} from '../config/fragranceConfig';
import {
  formatCustomBlendTitle,
  type CartLineItem,
  type CartToastState,
  type CustomCartItem,
  type StandardCartItem,
} from '../types/cart';

const CART_STORAGE_KEY = 'utm_fragrance_cart_v1';

interface CustomBlendCartInput {
  product: Product;
  budget: number;
  notes?: string;
  quantity?: number;
}

export type CheckoutStep = 1 | 2;

interface CartContextValue {
  items: CartLineItem[];
  totalItems: number;
  subtotal: number;
  isDrawerOpen: boolean;
  isCheckoutOpen: boolean;
  hasOpenedCheckout: boolean;
  checkoutStep: CheckoutStep;
  checkoutPreferredSize: BottleSize;
  openDrawer: () => void;
  closeDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;
  openCheckout: () => void;
  openCheckoutAt: (step: CheckoutStep, preferredSize?: BottleSize) => void;
  setCheckoutStep: (step: CheckoutStep) => void;
  setCheckoutPreferredSize: (preferredSize: BottleSize) => void;
  closeCheckout: () => void;
  setCheckoutOpen: (open: boolean) => void;
  addStandardItem: (product: Product, size: BottleSize, quantity?: number, oilPercent?: number) => void;
  addCustomBlendItem: (input: CustomBlendCartInput) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  updateStandardSize: (lineId: string, size: BottleSize) => void;
  updateStandardOilPercent: (lineId: string, oilPercent: ValidConcentration) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  dismissToast: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);
const CartToastContext = createContext<CartToastState | null>(null);
const CartHostsContext = createContext<{
  hasOpenedDrawer: boolean;
  hasOpenedCheckout: boolean;
  isDrawerOpen: boolean;
  isCheckoutOpen: boolean;
} | null>(null);
const CartBadgeContext = createContext<number>(0);

export interface CartActionsValue {
  openDrawer: () => void;
  closeDrawer: () => void;
  setDrawerOpen: (open: boolean) => void;
  openCheckout: () => void;
  openCheckoutAt: (step: CheckoutStep, preferredSize?: BottleSize) => void;
  setCheckoutStep: (step: CheckoutStep) => void;
  setCheckoutPreferredSize: (preferredSize: BottleSize) => void;
  closeCheckout: () => void;
  setCheckoutOpen: (open: boolean) => void;
  addStandardItem: (product: Product, size: BottleSize, quantity?: number, oilPercent?: number) => void;
  addCustomBlendItem: (input: CustomBlendCartInput) => void;
  updateQuantity: (lineId: string, delta: number) => void;
  updateStandardSize: (lineId: string, size: BottleSize) => void;
  updateStandardOilPercent: (lineId: string, oilPercent: ValidConcentration) => void;
  removeItem: (lineId: string) => void;
  clearCart: () => void;
  dismissToast: () => void;
}

const CartActionsContext = createContext<CartActionsValue | null>(null);

function isValidBottleSize(val: unknown): val is BottleSize {
  return val === '30ml' || val === '50ml';
}

function makeCustomLineId(productId: string, budget: number, notes?: string): string {
  const cleanNotes = (notes || '').trim().toLowerCase().replace(/\s+/g, ' ');
  return cleanNotes
    ? `custom:${productId}:${budget}:${cleanNotes}`
    : `custom:${productId}:${budget}`;
}

function hydrateCartFromStorage(): CartLineItem[] {
  try {
    const raw = localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];

    const hydrated: CartLineItem[] = [];
    for (const entry of parsed) {
      if (!entry || typeof entry !== 'object') continue;
      const qty = Math.max(1, Math.round(Number(entry.quantity) || 1));

      if (entry.type === 'standard' && typeof entry.productId === 'string') {
        const product = getProductById(entry.productId);
        if (!product) continue;
        const size: BottleSize = isValidBottleSize(entry.size) ? entry.size : '30ml';
        const rawConc = Number(entry.oilPercent);
        const conc: ValidConcentration = rawConc === 50 ? 50 : 30;
        const lineId =
          typeof entry.id === 'string' && entry.id.startsWith('standard:')
            ? entry.id
            : `standard:${product.id}:${size}:${conc}`;
        const unitPrice = getCatalogPrice(product.id, size, conc);
        const existing = hydrated.find(item => item.id === lineId);
        if (existing) {
          existing.quantity += qty;
        } else {
          hydrated.push({
            id: lineId,
            type: 'standard',
            productId: product.id,
            slug: product.slug,
            name: product.name,
            house: product.house,
            family: product.family,
            image: product.image,
            size,
            tierName: getTierName(conc),
            oilPercent: conc,
            unitPrice,
            quantity: qty,
          });
        }
      } else if (entry.type === 'custom') {
        const rawBudget = Number(entry.budget ?? entry.unitPrice);
        if (!Number.isInteger(rawBudget) || rawBudget < MIN_BUDGET) {
          continue;
        }
        const product = typeof entry.productId === 'string' ? getProductById(entry.productId) : undefined;
        const perfumeName =
          product?.name ||
          (typeof entry.perfumeName === 'string' ? entry.perfumeName.trim() : '') ||
          (typeof entry.name === 'string' ? entry.name.trim() : '');
        if (!perfumeName) continue;

        const cleanNotes = typeof entry.notes === 'string' ? entry.notes.trim() : undefined;
        const resolvedProductId =
          product?.id ||
          (typeof entry.productId === 'string'
            ? entry.productId
            : perfumeName.toLowerCase().replace(/\s+/g, '-'));
        const lineId =
          typeof entry.id === 'string' && entry.id.startsWith('custom:')
            ? entry.id
            : makeCustomLineId(resolvedProductId, rawBudget, cleanNotes);

        hydrated.push({
          id: lineId,
          type: 'custom',
          productId: resolvedProductId,
          perfumeName,
          name: formatCustomBlendTitle(perfumeName, rawBudget),
          budget: rawBudget,
          unitPrice: rawBudget,
          notes: cleanNotes || undefined,
          quantity: qty,
          oilPercent: null,
          volume: null,
        });
      }
    }
    return hydrated;
  } catch {
    return [];
  }
}

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<CartLineItem[]>(() => hydrateCartFromStorage());
  const [isDrawerOpen, setIsDrawerOpen] = useState(false);
  const [hasOpenedDrawer, setHasOpenedDrawer] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [hasOpenedCheckout, setHasOpenedCheckout] = useState(false);
  const [checkoutStep, setCheckoutStep] = useState<CheckoutStep>(2);
  const [checkoutPreferredSize, setCheckoutPreferredSize] = useState<BottleSize>(DEFAULT_BOTTLE_SIZE);
  const [toast, setToast] = useState<CartToastState | null>(null);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Persist cart line items to localStorage whenever items change
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota / private-browsing write failures
    }
  }, [items]);

  const dismissToast = useCallback(() => {
    setToast(null);
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
      toastTimerRef.current = null;
    }
  }, []);

  const showToast = useCallback((message: string, subtext?: string) => {
    if (toastTimerRef.current) {
      clearTimeout(toastTimerRef.current);
    }
    setToast({ id: Date.now(), message, subtext });
    toastTimerRef.current = setTimeout(() => {
      setToast(null);
      toastTimerRef.current = null;
    }, 3200);
  }, []);

  const openDrawer = useCallback(() => {
    dismissToast();
    setHasOpenedDrawer(true);
    setIsDrawerOpen(true);
  }, [dismissToast]);

  const handleSetDrawerOpen = useCallback((open: boolean) => {
    if (open) {
      setHasOpenedDrawer(true);
    }
    setIsDrawerOpen(open);
  }, []);

  const closeDrawer = useCallback(() => {
    setIsDrawerOpen(false);
  }, []);

  const openCheckout = useCallback(() => {
    setIsDrawerOpen(false);
    dismissToast();
    setHasOpenedCheckout(true);
    setCheckoutStep(2);
    setIsCheckoutOpen(true);
  }, [dismissToast]);

  const openCheckoutAt = useCallback(
    (step: CheckoutStep, preferredSize?: BottleSize) => {
      setIsDrawerOpen(false);
      dismissToast();
      if (preferredSize) {
        setCheckoutPreferredSize(preferredSize);
      }
      setHasOpenedCheckout(true);
      setCheckoutStep(step);
      setIsCheckoutOpen(true);
    },
    [dismissToast]
  );

  const handleSetCheckoutOpen = useCallback((open: boolean) => {
    if (open) {
      setHasOpenedCheckout(true);
    }
    setIsCheckoutOpen(open);
  }, []);

  const closeCheckout = useCallback(() => {
    setIsCheckoutOpen(false);
  }, []);

  const addStandardItem = useCallback(
    (product: Product, size: BottleSize, quantity = 1, oilPercent?: number) => {
      const safeQty = Math.max(1, Math.round(quantity));
      const conc = clampConcentration(oilPercent ?? product.oilPercent);
      const tierName = getTierName(conc);
      const lineId = `standard:${product.id}:${size}:${conc}`;
      const unitPrice = getCatalogPrice(product.id, size, conc);

      setItems(prev => {
        const existingIndex = prev.findIndex(item => item.id === lineId);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
          );
        }

        const newItem: StandardCartItem = {
          id: lineId,
          type: 'standard',
          productId: product.id,
          slug: product.slug,
          name: product.name,
          house: product.house,
          family: product.family,
          image: product.image,
          size,
          tierName,
          oilPercent: conc,
          unitPrice,
          quantity: safeQty,
        };
        return [...prev, newItem];
      });

      showToast(
        `Added ${product.name} (${size})`,
        `${tierName} (${conc}% oil) · RM ${unitPrice * safeQty}`
      );
    },
    [showToast]
  );

  const addCustomBlendItem = useCallback(
    ({ product, budget, notes, quantity = 1 }: CustomBlendCartInput) => {
      if (!Number.isInteger(budget) || budget < MIN_BUDGET) {
        return;
      }

      const safeQty = Math.max(1, Math.round(quantity));
      const cleanNotes = notes?.trim() || undefined;
      const lineId = makeCustomLineId(product.id, budget, cleanNotes);
      const displayName = formatCustomBlendTitle(product.name, budget);

      setItems(prev => {
        const existingIndex = prev.findIndex(item => item.id === lineId);
        if (existingIndex >= 0) {
          return prev.map((item, idx) =>
            idx === existingIndex ? { ...item, quantity: item.quantity + safeQty } : item
          );
        }

        const newItem: CustomCartItem = {
          id: lineId,
          type: 'custom',
          productId: product.id,
          perfumeName: product.name,
          name: displayName,
          budget,
          unitPrice: budget,
          notes: cleanNotes,
          quantity: safeQty,
          oilPercent: null,
          volume: null,
        };
        return [...prev, newItem];
      });

      showToast(`Added ${displayName}`, 'Hand-crafted to your budget');
    },
    [showToast]
  );

  const updateQuantity = useCallback((lineId: string, delta: number) => {
    setItems(prev =>
      prev.map(item =>
        item.id === lineId
          ? { ...item, quantity: Math.max(1, item.quantity + delta) }
          : item
      )
    );
  }, []);

  const updateStandardSize = useCallback((lineId: string, nextSize: BottleSize) => {
    setItems(prev => {
      const target = prev.find(item => item.id === lineId);
      if (!target || target.type !== 'standard' || target.size === nextSize) {
        return prev;
      }
      const product = getProductById(target.productId);
      if (!product) return prev;
      const conc = clampConcentration(target.oilPercent);
      const nextUnitPrice = getCatalogPrice(product.id, nextSize, conc);
      const nextLineId = `standard:${target.productId}:${nextSize}:${conc}`;
      const existingMatch = prev.find(item => item.id === nextLineId && item.id !== lineId);

      if (existingMatch && existingMatch.type === 'standard') {
        return prev
          .filter(item => item.id !== lineId)
          .map(item =>
            item.id === nextLineId
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }

      return prev.map(item =>
        item.id === lineId && item.type === 'standard'
          ? {
              ...item,
              id: nextLineId,
              size: nextSize,
              tierName: getTierName(conc),
              unitPrice: nextUnitPrice,
            }
          : item
      );
    });
  }, []);

  const updateStandardOilPercent = useCallback((lineId: string, nextConc: ValidConcentration) => {
    setItems(prev => {
      const target = prev.find(item => item.id === lineId);
      if (!target || target.type !== 'standard' || target.oilPercent === nextConc) {
        return prev;
      }
      const product = getProductById(target.productId);
      if (!product) return prev;
      const nextUnitPrice = getCatalogPrice(product.id, target.size, nextConc);
      const nextLineId = `standard:${target.productId}:${target.size}:${nextConc}`;
      const existingMatch = prev.find(item => item.id === nextLineId && item.id !== lineId);

      if (existingMatch && existingMatch.type === 'standard') {
        return prev
          .filter(item => item.id !== lineId)
          .map(item =>
            item.id === nextLineId
              ? { ...item, quantity: item.quantity + target.quantity }
              : item
          );
      }

      return prev.map(item =>
        item.id === lineId && item.type === 'standard'
          ? {
              ...item,
              id: nextLineId,
              tierName: getTierName(nextConc),
              oilPercent: nextConc,
              unitPrice: nextUnitPrice,
            }
          : item
      );
    });
  }, []);

  const removeItem = useCallback((lineId: string) => {
    setItems(prev => prev.filter(item => item.id !== lineId));
  }, []);

  const clearCart = useCallback(() => {
    setItems([]);
  }, []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );
  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.unitPrice * item.quantity, 0),
    [items]
  );

  const actionsValue = useMemo<CartActionsValue>(
    () => ({
      openDrawer,
      closeDrawer,
      setDrawerOpen: handleSetDrawerOpen,
      openCheckout,
      openCheckoutAt,
      setCheckoutStep,
      setCheckoutPreferredSize,
      closeCheckout,
      setCheckoutOpen: handleSetCheckoutOpen,
      addStandardItem,
      addCustomBlendItem,
      updateQuantity,
      updateStandardSize,
      updateStandardOilPercent,
      removeItem,
      clearCart,
      dismissToast,
    }),
    [
      openDrawer,
      closeDrawer,
      handleSetDrawerOpen,
      openCheckout,
      openCheckoutAt,
      closeCheckout,
      handleSetCheckoutOpen,
      addStandardItem,
      addCustomBlendItem,
      updateQuantity,
      updateStandardSize,
      updateStandardOilPercent,
      removeItem,
      clearCart,
      dismissToast,
    ]
  );

  const hostsValue = useMemo(
    () => ({ hasOpenedDrawer, hasOpenedCheckout, isDrawerOpen, isCheckoutOpen }),
    [hasOpenedDrawer, hasOpenedCheckout, isDrawerOpen, isCheckoutOpen]
  );

  const contextValue = useMemo<CartContextValue>(
    () => ({
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      isCheckoutOpen,
      hasOpenedCheckout,
      checkoutStep,
      checkoutPreferredSize,
      ...actionsValue,
    }),
    [
      items,
      totalItems,
      subtotal,
      isDrawerOpen,
      isCheckoutOpen,
      hasOpenedCheckout,
      checkoutStep,
      checkoutPreferredSize,
      actionsValue,
    ]
  );

  return (
    <CartActionsContext.Provider value={actionsValue}>
      <CartHostsContext.Provider value={hostsValue}>
        <CartBadgeContext.Provider value={totalItems}>
          <CartToastContext.Provider value={toast}>
            <CartContext.Provider value={contextValue}>
              {children}
            </CartContext.Provider>
          </CartToastContext.Provider>
        </CartBadgeContext.Provider>
      </CartHostsContext.Provider>
    </CartActionsContext.Provider>
  );
};

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within a CartProvider');
  }
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartActions(): CartActionsValue {
  const ctx = useContext(CartActionsContext);
  if (!ctx) {
    throw new Error('useCartActions must be used within a CartProvider');
  }
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartToast(): CartToastState | null {
  return useContext(CartToastContext);
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartHosts(): {
  hasOpenedDrawer: boolean;
  hasOpenedCheckout: boolean;
  isDrawerOpen: boolean;
  isCheckoutOpen: boolean;
} {
  const ctx = useContext(CartHostsContext);
  if (!ctx) {
    throw new Error('useCartHosts must be used within a CartProvider');
  }
  return ctx;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCartBadge(): number {
  return useContext(CartBadgeContext);
}
