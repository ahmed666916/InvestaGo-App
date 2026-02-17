import { create } from 'zustand';
import * as SecureStore from 'expo-secure-store';
import { authAPI } from '../services/api';
import ENV from '../config/env';

interface User {
    id: number;
    name: string;
    email: string;
    dark_mode?: boolean;
}

interface AuthState {
    user: User | null;
    token: string | null;
    isLoading: boolean;
    isAuthenticated: boolean;

    loadToken: () => Promise<void>;
    login: (email: string, password: string) => Promise<void>;
    register: (name: string, email: string, password: string, password_confirmation: string) => Promise<void>;
    logout: () => Promise<void>;
    updateUser: (data: Partial<User>) => void;
}

export const useAuthStore = create<AuthState>((set, get) => ({
    user: null,
    token: null,
    isLoading: true,
    isAuthenticated: false,

    loadToken: async () => {
        try {
            const token = await SecureStore.getItemAsync('auth_token');
            if (token) {
                set({ token, isLoading: true });
                try {
                    const { data } = await Promise.race([
                        authAPI.getUser(),
                        new Promise<never>((_, reject) =>
                            setTimeout(() => reject(new Error('timeout')), 3000)
                        ),
                    ]);
                    set({ user: data, isAuthenticated: true, isLoading: false });
                } catch {
                    // API unreachable or token invalid — clear and go to login
                    try { await SecureStore.deleteItemAsync('auth_token'); } catch { }
                    set({ token: null, user: null, isAuthenticated: false, isLoading: false });
                }
            } else {
                // No token — go straight to login, no API call needed
                set({ isLoading: false });
            }
        } catch {
            set({ isLoading: false });
        }
    },

    login: async (email, password) => {
        try {
            console.log('Attempting login to:', ENV.API_BASE_URL + '/login');
            const { data } = await authAPI.login({ email, password });
            await SecureStore.setItemAsync('auth_token', data.token);
            set({ user: data.user, token: data.token, isAuthenticated: true });
        } catch (error: any) {
            console.error('Login failed:', error.response?.data || error.message);
            throw error;
        }
    },

    register: async (name, email, password, password_confirmation) => {
        try {
            console.log('Attempting register to:', ENV.API_BASE_URL + '/register');
            const { data } = await authAPI.register({ name, email, password, password_confirmation });
            await SecureStore.setItemAsync('auth_token', data.token);
            set({ user: data.user, token: data.token, isAuthenticated: true });
        } catch (error: any) {
            console.error('Registration failed:', error.response?.data || error.message);
            throw error;
        }
    },

    logout: async () => {
        try {
            await authAPI.logout();
        } catch { }
        await SecureStore.deleteItemAsync('auth_token');
        set({ user: null, token: null, isAuthenticated: false });
    },

    updateUser: (data) => {
        const current = get().user;
        if (current) {
            set({ user: { ...current, ...data } });
        }
    },
}));
