import axios, { AxiosInstance } from 'axios';
import * as SecureStore from 'expo-secure-store';
import ENV from '../config/env';

const api: AxiosInstance = axios.create({
    baseURL: ENV.API_BASE_URL,
    timeout: ENV.API_TIMEOUT,
    headers: {
        'Content-Type': 'application/json',
        Accept: 'application/json',
    },
});

// Request interceptor — attach auth token
api.interceptors.request.use(async (config) => {
    try {
        const token = await SecureStore.getItemAsync('auth_token');
        if (token) {
            config.headers.Authorization = `Bearer ${token}`;
        }
    } catch {
        // SecureStore may fail on web — silently ignore
    }
    return config;
});

// Response interceptor — handle 401
api.interceptors.response.use(
    (response) => response,
    async (error) => {
        if (error.response?.status === 401) {
            try {
                await SecureStore.deleteItemAsync('auth_token');
            } catch { }
        }
        return Promise.reject(error);
    }
);

// ─── Auth ──────────────────────────────────────────────
export const authAPI = {
    register: (data: { name: string; email: string; password: string; password_confirmation: string }) =>
        api.post('/register', data),
    login: (data: { email: string; password: string }) =>
        api.post('/login', data),
    logout: () => api.post('/logout'),
    getUser: () => api.get('/user'),
    updateSettings: (data: { dark_mode?: boolean; name?: string }) =>
        api.put('/user/settings', data),
};

// ─── Market ────────────────────────────────────────────
export const marketAPI = {
    getSummary: () => api.get('/market/summary'),
    getGainers: () => api.get('/market/gainers'),
    getLosers: () => api.get('/market/losers'),
};

// ─── Stocks ────────────────────────────────────────────
export const stockAPI = {
    getAll: (params?: { search?: string; sector?: string; page?: number }) =>
        api.get('/stocks', { params }),
    getOne: (symbol: string) => api.get(`/stocks/${symbol}`),
    getHistory: (symbol: string, range: string = '1M') =>
        api.get(`/stocks/${symbol}/history`, { params: { range } }),
    getSectors: () => api.get('/stocks/sectors'),
};

// ─── Watchlist ─────────────────────────────────────────
export const watchlistAPI = {
    getAll: () => api.get('/watchlist'),
    add: (symbol: string) => api.post('/watchlist', { symbol }),
    remove: (symbol: string) => api.delete(`/watchlist/${symbol}`),
};

// ─── Portfolio ─────────────────────────────────────────
export const portfolioAPI = {
    getAll: () => api.get('/portfolio'),
    create: (data: { name?: string }) => api.post('/portfolio', data),
    getOne: (id: number) => api.get(`/portfolio/${id}`),
    addTransaction: (
        id: number,
        data: {
            symbol: string;
            type: 'buy' | 'sell';
            quantity: number;
            price: number;
            date: string;
            notes?: string;
        }
    ) => api.post(`/portfolio/${id}/transaction`, data),
};

export default api;
