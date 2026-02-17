import { create } from 'zustand';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface ThemeState {
    isDark: boolean;
    isLoaded: boolean;
    toggleTheme: () => void;
    loadTheme: () => Promise<void>;
}

export const useThemeStore = create<ThemeState>((set, get) => ({
    isDark: false,
    isLoaded: false,

    toggleTheme: () => {
        const newValue = !get().isDark;
        set({ isDark: newValue });
        AsyncStorage.setItem('theme_dark', JSON.stringify(newValue));
    },

    loadTheme: async () => {
        try {
            const stored = await AsyncStorage.getItem('theme_dark');
            if (stored !== null) {
                set({ isDark: JSON.parse(stored), isLoaded: true });
            } else {
                set({ isLoaded: true });
            }
        } catch {
            set({ isLoaded: true });
        }
    },
}));
