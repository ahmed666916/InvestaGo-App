import { create } from 'zustand';
import { stockAPI } from '../services/api';
import { Stock } from './marketStore';

interface PricePoint {
    time: string;
    open: number;
    high: number;
    low: number;
    close: number;
    volume: number;
}

interface StockState {
    stocks: Stock[];
    sectors: string[];
    currentStock: Stock | null;
    history: PricePoint[];
    isLoading: boolean;
    isLoadingDetail: boolean;
    searchQuery: string;
    selectedSector: string;
    error: string | null;

    fetchStocks: (params?: { search?: string; sector?: string; page?: number }) => Promise<void>;
    fetchSectors: () => Promise<void>;
    fetchStockDetail: (symbol: string) => Promise<void>;
    fetchHistory: (symbol: string, range: string) => Promise<void>;
    setSearchQuery: (query: string) => void;
    setSelectedSector: (sector: string) => void;
    clearDetail: () => void;
}

export const useStockStore = create<StockState>((set) => ({
    stocks: [],
    sectors: [],
    currentStock: null,
    history: [],
    isLoading: false,
    isLoadingDetail: false,
    searchQuery: '',
    selectedSector: '',
    error: null,

    fetchStocks: async (params) => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await stockAPI.getAll(params);
            set({ stocks: Array.isArray(data) ? data : data.data || [], isLoading: false });
        } catch (error: any) {
            set({ error: error?.message || 'Failed to fetch stocks', isLoading: false });
        }
    },

    fetchSectors: async () => {
        try {
            const { data } = await stockAPI.getSectors();
            set({ sectors: data });
        } catch { }
    },

    fetchStockDetail: async (symbol) => {
        set({ isLoadingDetail: true, error: null });
        try {
            const { data } = await stockAPI.getOne(symbol);
            set({ currentStock: data, isLoadingDetail: false });
        } catch (error: any) {
            set({ error: error?.message || 'Failed to fetch stock', isLoadingDetail: false });
        }
    },

    fetchHistory: async (symbol, range) => {
        try {
            const { data } = await stockAPI.getHistory(symbol, range);
            set({ history: data });
        } catch { }
    },

    setSearchQuery: (query) => set({ searchQuery: query }),
    setSelectedSector: (sector) => set({ selectedSector: sector }),
    clearDetail: () => set({ currentStock: null, history: [] }),
}));

export type { PricePoint };
