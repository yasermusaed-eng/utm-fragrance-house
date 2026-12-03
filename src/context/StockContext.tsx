import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { INITIAL_BOTTLE_STOCK_BY_SIZE } from '../config/pricing';
import {
  ORDERS_UPDATED_EVENT,
  getLocalStockBySizeSnapshot,
  type LiteStockBySize,
} from '../utils/orderSummaryLite';
import { fetchPublicStockFromSheets, isSheetsConfigured } from '../utils/sheetsApi';

interface StockContextValue {
  stockBySize: LiteStockBySize;
  isRefreshing: boolean;
  soldOut30ml: boolean;
  soldOut50ml: boolean;
  customBlendUnavailable: boolean;
  refreshPublicStock: () => Promise<void>;
  applyServerStockSnapshot: (snapshot?: Partial<LiteStockBySize> | null) => void;
}

const DEFAULT_SNAPSHOT: LiteStockBySize = {
  '30ml': {
    total: INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'],
    taken: 0,
    left: INITIAL_BOTTLE_STOCK_BY_SIZE['30ml'],
  },
  '50ml': {
    total: INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'],
    taken: 0,
    left: INITIAL_BOTTLE_STOCK_BY_SIZE['50ml'],
  },
};

const StockContext = createContext<StockContextValue>({
  stockBySize: DEFAULT_SNAPSHOT,
  isRefreshing: false,
  soldOut30ml: false,
  soldOut50ml: false,
  customBlendUnavailable: false,
  refreshPublicStock: async () => {},
  applyServerStockSnapshot: () => {},
});

export const StockProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [stockBySize, setStockBySize] = useState<LiteStockBySize>(() =>
    isSheetsConfigured() ? DEFAULT_SNAPSHOT : getLocalStockBySizeSnapshot()
  );
  const [isRefreshing, setIsRefreshing] = useState(false);

  const applyServerStockSnapshot = useCallback(
    (snapshot?: Partial<LiteStockBySize> | null) => {
      if (!snapshot || !snapshot['30ml'] || !snapshot['50ml']) return;
      const taken30 = Math.max(0, Math.round(snapshot['30ml'].taken));
      const taken50 = Math.max(0, Math.round(snapshot['50ml'].taken));
      if (taken30 === 0 && taken50 === 0) {
        try {
          localStorage.removeItem('nuza_fragrance_orders');
          localStorage.removeItem('utm_fragrance_orders');
          localStorage.removeItem('nuza_orders_vault_backup');
          localStorage.removeItem('nuza_pending_sheet_queue');
        } catch {
          // ignore storage errors
        }
      }
      setStockBySize({
        '30ml': {
          total: Math.max(0, Math.round(snapshot['30ml'].total)),
          taken: taken30,
          left: Math.max(0, Math.round(snapshot['30ml'].left)),
        },
        '50ml': {
          total: Math.max(0, Math.round(snapshot['50ml'].total)),
          taken: taken50,
          left: Math.max(0, Math.round(snapshot['50ml'].left)),
        },
      });
    },
    []
  );

  const refreshPublicStock = useCallback(async () => {
    if (!isSheetsConfigured()) {
      setStockBySize(getLocalStockBySizeSnapshot());
      return;
    }
    setIsRefreshing(true);
    const res = await fetchPublicStockFromSheets();
    setIsRefreshing(false);
    if (res.ok && res.stockBySize) {
      applyServerStockSnapshot(res.stockBySize);
    }
  }, [applyServerStockSnapshot]);

  useEffect(() => {
    let active = true;
    const loadInitial = async () => {
      if (!isSheetsConfigured()) return;
      const res = await fetchPublicStockFromSheets();
      if (active && res.ok && res.stockBySize) {
        applyServerStockSnapshot(res.stockBySize);
      }
    };
    void loadInitial();

    const handleSync = () => {
      if (isSheetsConfigured()) {
        void refreshPublicStock();
      } else {
        setStockBySize(getLocalStockBySizeSnapshot());
      }
    };
    window.addEventListener(ORDERS_UPDATED_EVENT, handleSync);
    window.addEventListener('storage', handleSync);
    return () => {
      active = false;
      window.removeEventListener(ORDERS_UPDATED_EVENT, handleSync);
      window.removeEventListener('storage', handleSync);
    };
  }, [applyServerStockSnapshot, refreshPublicStock]);

  const value = useMemo<StockContextValue>(() => {
    const left30 = stockBySize['30ml'].left;
    const left50 = stockBySize['50ml'].left;
    return {
      stockBySize,
      isRefreshing,
      soldOut30ml: left30 <= 0,
      soldOut50ml: left50 <= 0,
      // Custom blend reserves a 30ml bottle pool cleanly without exposing size to customers
      customBlendUnavailable: left30 <= 0,
      refreshPublicStock,
      applyServerStockSnapshot,
    };
  }, [stockBySize, isRefreshing, refreshPublicStock, applyServerStockSnapshot]);

  return <StockContext.Provider value={value}>{children}</StockContext.Provider>;
};

// eslint-disable-next-line react-refresh/only-export-components
export function usePublicStock(): StockContextValue {
  return useContext(StockContext);
}
