import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import HomeStack from './HomeStack';
import StocksStack from './StocksStack';
import WatchlistScreen from '../screens/watchlist/WatchlistScreen';
import PortfolioScreen from '../screens/portfolio/PortfolioScreen';

const Tab = createBottomTabNavigator();

const TAB_ICONS: Record<string, { focused: keyof typeof Ionicons.glyphMap; unfocused: keyof typeof Ionicons.glyphMap }> = {
    HomeTab: { focused: 'home', unfocused: 'home-outline' },
    StocksTab: { focused: 'bar-chart', unfocused: 'bar-chart-outline' },
    WatchlistTab: { focused: 'eye', unfocused: 'eye-outline' },
    PortfolioTab: { focused: 'briefcase', unfocused: 'briefcase-outline' },
};

export default function MainTabs() {
    const { colors, typography: typo, borderRadius } = useAppTheme();

    return (
        <Tab.Navigator
            screenOptions={({ route }) => ({
                headerShown: false,
                detachInactiveScreens: false,
                tabBarIcon: ({ focused, size }) => {
                    const icons = TAB_ICONS[route.name];
                    const iconName = focused ? icons.focused : icons.unfocused;
                    return (
                        <View style={focused ? [styles.activeIndicator, { backgroundColor: colors.primaryLight, borderRadius: borderRadius.md }] : undefined}>
                            <Ionicons name={iconName} size={22} color={focused ? colors.tabActive : colors.tabInactive} />
                        </View>
                    );
                },
                tabBarActiveTintColor: colors.tabActive,
                tabBarInactiveTintColor: colors.tabInactive,
                tabBarStyle: {
                    backgroundColor: colors.tabBar,
                    borderTopColor: colors.tabBarBorder,
                    borderTopWidth: 1,
                    height: Platform.OS === 'ios' ? 88 : 64,
                    paddingBottom: Platform.OS === 'ios' ? 28 : 8,
                    paddingTop: 8,
                    elevation: 0,
                },
                tabBarLabelStyle: {
                    fontSize: typo.size.xs,
                    fontWeight: typo.weight.medium,
                    marginTop: 2,
                },
            })}
        >
            <Tab.Screen name="HomeTab" component={HomeStack} options={{ tabBarLabel: 'Home' }} />
            <Tab.Screen name="StocksTab" component={StocksStack} options={{ tabBarLabel: 'Stocks' }} />
            <Tab.Screen name="WatchlistTab" component={WatchlistScreen} options={{ tabBarLabel: 'Watchlist' }} />
            <Tab.Screen name="PortfolioTab" component={PortfolioScreen} options={{ tabBarLabel: 'Portfolio' }} />
        </Tab.Navigator>
    );
}

const styles = StyleSheet.create({
    activeIndicator: {
        paddingHorizontal: 12,
        paddingVertical: 4,
    },
});
