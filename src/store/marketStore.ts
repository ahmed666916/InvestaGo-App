import { create } from 'zustand';
import { marketAPI } from '../services/api';

interface MarketIndex {
    name: string;
    value: number;
    change: number;
    change_percent: number;
    date: string;
}

interface MarketSummary {
    index: MarketIndex | null;
    total_stocks: number;
    gainers_count: number;
    losers_count: number;
    unchanged_count: number;
    total_volume: number;
}

interface Stock {
    id: number;
    symbol: string;
    name: string;
    current_price: number;
    change: number;
    change_percent: number;
    volume: number;
    sector?: string;
    high_52w?: number;
    low_52w?: number;
    market_cap?: number;
    listed_in?: string;
}

interface MarketState {
    summary: MarketSummary | null;
    gainers: Stock[];
    losers: Stock[];
    isLoading: boolean;
    error: string | null;

    fetchMarketData: () => Promise<void>;
}

export const useMarketStore = create<MarketState>((set) => ({
    summary: null,
    gainers: [],
    losers: [],
    isLoading: false,
    error: null,

    fetchMarketData: async () => {
        set({ isLoading: true, error: null });
        try {
            const [summaryRes, gainersRes, losersRes] = await Promise.all([
                marketAPI.getSummary(),
                marketAPI.getGainers(),
                marketAPI.getLosers(),
            ]);
            set({
                summary: summaryRes.data,
                gainers: gainersRes.data,
                losers: losersRes.data,
                isLoading: false,
            });
        } catch (error: any) {
            set({
                error: error?.message || 'Failed to fetch market data',
                isLoading: false,
            });
        }
    },
}));

export type { Stock, MarketSummary, MarketIndex };
