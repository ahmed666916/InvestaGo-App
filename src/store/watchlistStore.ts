import { create } from 'zustand';
import { watchlistAPI } from '../services/api';
import { Stock } from './marketStore';

interface WatchlistState {
    items: Stock[];
    isLoading: boolean;
    error: string | null;

    fetchWatchlist: () => Promise<void>;
    addToWatchlist: (symbol: string) => Promise<void>;
    removeFromWatchlist: (symbol: string) => Promise<void>;
    isInWatchlist: (symbol: string) => boolean;
}

export const useWatchlistStore = create<WatchlistState>((set, get) => ({
    items: [],
    isLoading: false,
    error: null,

    fetchWatchlist: async () => {
        set({ isLoading: true, error: null });
        try {
            const { data } = await watchlistAPI.getAll();
            set({ items: data, isLoading: false });
        } catch (error: any) {
            set({ error: error?.message || 'Failed to fetch watchlist', isLoading: false });
        }
    },

    addToWatchlist: async (symbol) => {
        try {
            await watchlistAPI.add(symbol);
            await get().fetchWatchlist();
        } catch (error: any) {
            set({ error: error?.message || 'Failed to add to watchlist' });
        }
    },

    removeFromWatchlist: async (symbol) => {
        // Optimistic update
        const prev = get().items;
        set({ items: prev.filter((s) => s.symbol !== symbol) });
        try {
            await watchlistAPI.remove(symbol);
        } catch (error: any) {
            set({ items: prev, error: error?.message || 'Failed to remove from watchlist' });
        }
    },

    isInWatchlist: (symbol) => {
        return get().items.some((s) => s.symbol === symbol.toUpperCase());
    },
}));
