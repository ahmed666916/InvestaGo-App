import { useCallback } from 'react';
import { lightColors, darkColors, AppColors } from './colors';
import { typography } from './typography';
import { spacing, borderRadius } from './spacing';
import { useThemeStore } from '../store/themeStore';

export { typography, spacing, borderRadius };
export type { AppColors };

export function useAppTheme() {
    const isDark = useThemeStore((s) => s.isDark);
    const toggleTheme = useThemeStore((s) => s.toggleTheme);
    const colors: AppColors = isDark ? darkColors : lightColors;

    return { colors, isDark, toggleTheme, typography, spacing, borderRadius };
}
