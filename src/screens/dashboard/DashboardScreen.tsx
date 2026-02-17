import React, { useEffect, useCallback } from 'react';
import {
    View, Text, ScrollView, RefreshControl, StyleSheet, TouchableOpacity, FlatList,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { useMarketStore } from '../../store/marketStore';
import { useStockStore } from '../../store/stockStore';
import StockCard from '../../components/StockCard';
import PriceChart from '../../components/PriceChart';
import SkeletonLoader from '../../components/SkeletonLoader';
import Badge from '../../components/Badge';

export default function DashboardScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const { summary, gainers, losers, isLoading, fetchMarketData } = useMarketStore();
    const { history, fetchHistory } = useStockStore();

    useEffect(() => {
        fetchMarketData();
        fetchHistory('OGDC', '1Y');
    }, []);

    const onRefresh = useCallback(async () => {
        await fetchMarketData();
        await fetchHistory('OGDC', '1Y');
    }, []);

    const navigateToStock = (symbol: string) => {
        navigation.navigate('StockDetail', { symbol });
    };

    if (isLoading && !summary) {
        return (
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollPad}>
                <SkeletonLoader height={200} borderRadius={borderRadius.xl} />
                <View style={{ marginTop: 24 }}>
                    <SkeletonLoader height={24} width={180} />
                    <View style={{ marginTop: 16, gap: 10 }}>
                        <SkeletonLoader height={80} borderRadius={borderRadius.lg} />
                        <SkeletonLoader height={80} borderRadius={borderRadius.lg} />
                        <SkeletonLoader height={80} borderRadius={borderRadius.lg} />
                    </View>
                </View>
            </ScrollView>
        );
    }

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.scrollPad}
            refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
            {/* Market Overview Hero */}
            <View style={[styles.heroCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, borderColor: colors.border }]}>
                <View style={styles.heroHeader}>
                    <View>
                        <Text style={[styles.heroLabel, { color: colors.textSecondary, fontSize: typo.size.sm }]}>
                            Pakistan Stock Exchange
                        </Text>
                        <Text style={[styles.heroTitle, { color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }]}>
                            {summary?.index?.name || 'KSE-100'}
                        </Text>
                    </View>
                    <View style={[styles.liveDot, { backgroundColor: colors.gain }]} />
                </View>

                {summary?.index && (
                    <View style={styles.indexRow}>
                        <Text style={{ color: colors.text, fontSize: typo.size.xxxl, fontWeight: typo.weight.bold }}>
                            {Number(summary.index.value).toLocaleString()}
                        </Text>
                        <Badge value={summary.index.change_percent} />
                    </View>
                )}

                {summary?.index && (
                    <Text style={{ color: summary.index.change >= 0 ? colors.gain : colors.loss, fontSize: typo.size.sm, marginTop: 4 }}>
                        {summary.index.change >= 0 ? '+' : ''}{Number(summary.index.change).toFixed(2)} points
                    </Text>
                )}

                {/* Mini chart */}
                {history.length > 0 && (
                    <View style={{ marginTop: spacing.lg }}>
                        <PriceChart data={history} height={160} showLabels={false} />
                    </View>
                )}

                {/* Stats Row */}
                <View style={[styles.statsRow, { borderTopColor: colors.borderLight, marginTop: spacing.lg }]}>
                    <View style={styles.statItem}>
                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Stocks</Text>
                        <Text style={{ color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>
                            {summary?.total_stocks || 0}
                        </Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Gainers</Text>
                        <Text style={{ color: colors.gain, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>
                            {summary?.gainers_count || 0}
                        </Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Losers</Text>
                        <Text style={{ color: colors.loss, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>
                            {summary?.losers_count || 0}
                        </Text>
                    </View>
                    <View style={styles.statItem}>
                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Volume</Text>
                        <Text style={{ color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>
                            {summary?.total_volume ? `${(summary.total_volume / 1_000_000).toFixed(1)}M` : '0'}
                        </Text>
                    </View>
                </View>
            </View>

            {/* Top Gainers */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Ionicons name="trending-up" size={20} color={colors.gain} />
                        <Text style={{ color: colors.text, fontSize: typo.size.lg, fontWeight: typo.weight.bold }}>
                            Top Gainers
                        </Text>
                    </View>
                    <TouchableOpacity onPress={() => navigation.navigate('StocksTab')}>
                        <Text style={{ color: colors.primary, fontSize: typo.size.sm, fontWeight: typo.weight.medium }}>View All</Text>
                    </TouchableOpacity>
                </View>
                {gainers.slice(0, 5).map((stock) => (
                    <StockCard key={stock.symbol} stock={stock} onPress={() => navigateToStock(stock.symbol)} compact />
                ))}
            </View>

            {/* Top Losers */}
            <View style={styles.section}>
                <View style={styles.sectionHeader}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8 }}>
                        <Ionicons name="trending-down" size={20} color={colors.loss} />
                        <Text style={{ color: colors.text, fontSize: typo.size.lg, fontWeight: typo.weight.bold }}>
                            Top Losers
                        </Text>
                    </View>
                </View>
                {losers.slice(0, 5).map((stock) => (
                    <StockCard key={stock.symbol} stock={stock} onPress={() => navigateToStock(stock.symbol)} compact />
                ))}
            </View>

            <View style={{ height: 32 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollPad: { padding: 16 },
    heroCard: { padding: 20, borderWidth: 1 },
    heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    heroLabel: {},
    heroTitle: { marginTop: 2 },
    liveDot: { width: 10, height: 10, borderRadius: 5, marginTop: 4 },
    indexRow: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 12 },
    statsRow: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: 16, borderTopWidth: 1 },
    statItem: { alignItems: 'center', gap: 4 },
    section: { marginTop: 24 },
    sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
});
