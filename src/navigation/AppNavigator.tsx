import React, { useEffect, useState } from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { StatusBar } from 'expo-status-bar';
import { View, Text, StyleSheet } from 'react-native';
import { useAuthStore } from '../store/authStore';
import { useThemeStore } from '../store/themeStore';
import { useAppTheme } from '../theme';
import AuthStack from './AuthStack';
import MainTabs from './MainTabs';

export default function AppNavigator() {
    const { isAuthenticated, isLoading, loadToken } = useAuthStore();
    const { loadTheme, isLoaded } = useThemeStore();
    const { colors, isDark } = useAppTheme();
    const [ready, setReady] = useState(false);

    useEffect(() => {
        let mounted = true;

        async function init() {
            try {
                await Promise.all([loadToken(), loadTheme()]);
            } catch {
                // Ignore errors — app should still proceed
            }
            if (mounted) setReady(true);
        }

        init();

        // Safety timeout: if init takes more than 5 seconds, proceed anyway
        const timer = setTimeout(() => {
            if (mounted) setReady(true);
        }, 5000);

        return () => {
            mounted = false;
            clearTimeout(timer);
        };
    }, []);

    if (!ready) {
        return (
            <View style={styles.splash}>
                <Text style={styles.splashIcon}>📈</Text>
                <Text style={styles.splashTitle}>InvestaGo</Text>
                <Text style={styles.splashSub}>Loading...</Text>
            </View>
        );
    }

    return (
        <NavigationContainer>
            <StatusBar
                style={isDark ? 'light' : 'dark'}
            />
            {isAuthenticated ? <MainTabs /> : <AuthStack />}
        </NavigationContainer>
    );
}

const styles = StyleSheet.create({
    splash: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        backgroundColor: '#0F172A',
    },
    splashIcon: {
        fontSize: 48,
        marginBottom: 16,
    },
    splashTitle: {
        fontSize: 28,
        fontWeight: '700',
        color: '#F1F5F9',
        letterSpacing: -0.5,
    },
    splashSub: {
        fontSize: 14,
        color: '#64748B',
        marginTop: 8,
    },
});
