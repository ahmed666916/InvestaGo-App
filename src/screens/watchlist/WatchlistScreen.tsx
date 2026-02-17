import React, { useEffect, useCallback } from 'react';
import { View, Text, FlatList, StyleSheet, RefreshControl, TouchableOpacity, Alert } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useAuthStore } from '../../store/authStore';
import StockCard from '../../components/StockCard';
import EmptyState from '../../components/EmptyState';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function WatchlistScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius } = useAppTheme();
    const { items, isLoading, fetchWatchlist, removeFromWatchlist } = useWatchlistStore();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);

    useEffect(() => {
        if (isAuthenticated) fetchWatchlist();
    }, [isAuthenticated]);

    const onRefresh = useCallback(async () => { await fetchWatchlist(); }, []);

    const handleRemove = (symbol: string) => {
        Alert.alert('Remove from Watchlist', `Remove ${symbol}?`, [
            { text: 'Cancel', style: 'cancel' },
            { text: 'Remove', style: 'destructive', onPress: () => removeFromWatchlist(symbol) },
        ]);
    };

    if (!isAuthenticated) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.headerWrap}>
                    <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>Watchlist</Text>
                </View>
                <EmptyState icon="lock-closed-outline" title="Sign in Required" description="Please log in to view your watchlist." />
            </View>
        );
    }

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.headerWrap, { borderBottomColor: colors.border }]}>
                <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>Watchlist</Text>
                <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm, marginTop: 2 }}>
                    {items.length} {items.length === 1 ? 'stock' : 'stocks'}
                </Text>
            </View>
            {isLoading && items.length === 0 ? (
                <View style={{ padding: 16 }}>
                    {[...Array(4)].map((_, i) => (
                        <SkeletonLoader key={i} height={72} borderRadius={borderRadius.lg} style={{ marginBottom: 8 }} />
                    ))}
                </View>
            ) : (
                <FlatList
                    data={items}
                    keyExtractor={(item) => item.symbol}
                    renderItem={({ item }) => (
                        <View style={{ flexDirection: 'row', alignItems: 'center' }}>
                            <View style={{ flex: 1 }}>
                                <StockCard stock={item} onPress={() => navigation.navigate('HomeTab', { screen: 'StockDetail', params: { symbol: item.symbol } })} />
                            </View>
                            <TouchableOpacity onPress={() => handleRemove(item.symbol)} style={{ padding: 8, marginLeft: 8 }}>
                                <Ionicons name="trash-outline" size={18} color={colors.loss} />
                            </TouchableOpacity>
                        </View>
                    )}
                    contentContainerStyle={{ padding: 16, paddingRight: 8 }}
                    refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={colors.primary} />}
                    ListEmptyComponent={<EmptyState icon="eye-outline" title="No Stocks in Watchlist" description="Add stocks from the stock detail page." />}
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
});
