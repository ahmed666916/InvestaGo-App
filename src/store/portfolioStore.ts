import { create } from 'zustand';
import { portfolioAPI } from '../services/api';

interface Holding {
    symbol: string;
    name: string;
    quantity: number;
    avg_price: number;
    current_price: number;
    total_cost: number;
    market_value: number;
    pl: number;
    pl_percent: number;
    allocation: number;
}

interface Transaction {
    id: number;
    symbol: string;
    type: 'buy' | 'sell';
    quantity: number;
    price: number;
    date: string;
    notes?: string;
    stock?: { symbol: string; name: string };
}

interface Portfolio {
    id: number;
    name: string;
    holdings: Holding[];
    transactions?: Transaction[];
    total_value: number;
    total_cost: number;
    total_pl: number;
    total_pl_percent: number;
}

interface PortfolioState {
    portfolios: Portfolio[];
    currentPortfolio: Portfolio | null;
    isLoading: boolean;
    error: string | null;

    fetchPortfolios: () => Promise<void>;
    fetchPortfolioDetail: (id: number) => Promise<void>;
    createPortfolio: (name?: string) => Promise<void>;
    addTransaction: (
        portfolioId: number,
        data: {
            symbol: string;
            type: 'buy' | 'sell';
            quantity: number;
            price: number;
            date: string;
            notes?: string;
        }
    ) => Promise<void>;
}

export const usePortfolioStore = create<PortfolioState>((set, get) => ({
    portfolios: [],
    currentPortfolio: null,
    isLoading: false,
    error: null,

    fetchPortfolios: async () => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await portfolioAPI.getAll();
            set({ portfolios: data, isLoading: false });
        } catch (error: any) {
            set({ error: error?.message || 'Failed to fetch portfolios', isLoading: false });
        }
    },

    fetchPortfolioDetail: async (id) => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await portfolioAPI.getOne(id);
            set({ currentPortfolio: data, isLoading: false });
        } catch (error: any) {
            set({ error: error?.message || 'Failed to fetch portfolio', isLoading: false });
        }
    },

    createPortfolio: async (name) => {
        try {
            await portfolioAPI.create({ name });
            await get().fetchPortfolios();
        } catch (error: any) {
            set({ error: error?.message || 'Failed to create portfolio' });
        }
    },

    addTransaction: async (portfolioId, data) => {
        try {
            await portfolioAPI.addTransaction(portfolioId, data);
            await get().fetchPortfolioDetail(portfolioId);
            await get().fetchPortfolios();
        } catch (error: any) {
            set({ error: error?.message || 'Failed to add transaction' });
        }
    },
}));

export type { Portfolio, Holding, Transaction };
