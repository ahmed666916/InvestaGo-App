import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { useStockStore, PricePoint } from '../../store/stockStore';
import { useWatchlistStore } from '../../store/watchlistStore';
import { useAuthStore } from '../../store/authStore';
import PriceChart from '../../components/PriceChart';
import SkeletonLoader from '../../components/SkeletonLoader';
import Badge from '../../components/Badge';

const RANGES = ['1D', '1W', '1M', '3M', '6M', '1Y', 'ALL'];

export default function StockDetailScreen({ route, navigation }: any) {
    const { symbol } = route.params;
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const { currentStock, history, isLoadingDetail, fetchStockDetail, fetchHistory, clearDetail } = useStockStore();
    const { isInWatchlist, addToWatchlist, removeFromWatchlist, fetchWatchlist } = useWatchlistStore();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const [range, setRange] = useState('1M');
    const [watchlistLoading, setWatchlistLoading] = useState(false);

    useEffect(() => {
        fetchStockDetail(symbol);
        fetchHistory(symbol, range);
        if (isAuthenticated) fetchWatchlist();
        return () => clearDetail();
    }, [symbol]);

    useEffect(() => {
        fetchHistory(symbol, range);
    }, [range]);

    const toggleWatchlist = async () => {
        if (!isAuthenticated) {
            navigation.navigate('Login');
            return;
        }
        setWatchlistLoading(true);
        try {
            if (isInWatchlist(symbol)) {
                await removeFromWatchlist(symbol);
            } else {
                await addToWatchlist(symbol);
            }
        } catch { }
        setWatchlistLoading(false);
    };

    const onRefresh = useCallback(async () => {
        await fetchStockDetail(symbol);
        await fetchHistory(symbol, range);
    }, [symbol, range]);

    if (isLoadingDetail && !currentStock) {
        return (
            <ScrollView style={[styles.container, { backgroundColor: colors.background }]} contentContainerStyle={styles.scrollPad}>
                <SkeletonLoader height={32} width={200} />
                <SkeletonLoader height={48} width={150} style={{ marginTop: 12 }} />
                <SkeletonLoader height={220} borderRadius={borderRadius.xl} style={{ marginTop: 20 }} />
                <View style={{ flexDirection: 'row', gap: 8, marginTop: 20 }}>
                    {[...Array(3)].map((_, i) => (
                        <SkeletonLoader key={i} height={70} borderRadius={borderRadius.lg} style={{ flex: 1 }} />
                    ))}
                </View>
            </ScrollView>
        );
    }

    if (!currentStock) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background, justifyContent: 'center', alignItems: 'center' }]}>
                <Ionicons name="alert-circle-outline" size={48} color={colors.textTertiary} />
                <Text style={{ color: colors.textSecondary, fontSize: typo.size.lg, marginTop: 12 }}>Stock not found</Text>
                <TouchableOpacity onPress={() => navigation.goBack()} style={{ marginTop: 16 }}>
                    <Text style={{ color: colors.primary, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>Go Back</Text>
                </TouchableOpacity>
            </View>
        );
    }

    const stock = currentStock;
    const isGain = stock.change >= 0;
    const inWL = isInWatchlist(symbol);

    return (
        <ScrollView
            style={[styles.container, { backgroundColor: colors.background }]}
            contentContainerStyle={styles.scrollPad}
            refreshControl={<RefreshControl refreshing={isLoadingDetail} onRefresh={onRefresh} tintColor={colors.primary} />}
        >
            {/* Back button */}
            <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backBtn} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                <Ionicons name="arrow-back" size={22} color={colors.text} />
            </TouchableOpacity>

            {/* Header */}
            <View style={styles.headerRow}>
                <View style={{ flex: 1 }}>
                    <View style={{ flexDirection: 'row', alignItems: 'center', gap: 10 }}>
                        <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>
                            {stock.symbol}
                        </Text>
                        {stock.sector && (
                            <View style={[styles.sectorBadge, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.sm }]}>
                                <Text style={{ color: colors.textSecondary, fontSize: typo.size.xs }}>{stock.sector}</Text>
                            </View>
                        )}
                    </View>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm, marginTop: 2 }}>{stock.name}</Text>
                </View>
                <TouchableOpacity
                    onPress={toggleWatchlist}
                    disabled={watchlistLoading}
                    style={[
                        styles.watchlistBtn,
                        {
                            backgroundColor: inWL ? colors.gainLight : colors.inputBackground,
                            borderRadius: borderRadius.md,
                            borderColor: inWL ? colors.gain : colors.border,
                        },
                    ]}
                >
                    <Ionicons
                        name={inWL ? 'checkmark-circle' : 'add-circle-outline'}
                        size={18}
                        color={inWL ? colors.gain : colors.textSecondary}
                    />
                    <Text style={{ color: inWL ? colors.gain : colors.textSecondary, fontSize: typo.size.xs, fontWeight: typo.weight.semibold }}>
                        {inWL ? 'Saved' : 'Watch'}
                    </Text>
                </TouchableOpacity>
            </View>

            {/* Price */}
            <View style={[styles.priceSection, { marginTop: spacing.lg }]}>
                <Text style={{ color: colors.text, fontSize: typo.size.hero, fontWeight: typo.weight.heavy }}>
                    {Number(stock.current_price).toLocaleString()}
                </Text>
                <Text style={{ color: colors.textTertiary, fontSize: typo.size.sm, marginLeft: 4, alignSelf: 'flex-end', marginBottom: 6 }}>PKR</Text>
                <View style={{ marginLeft: 12, alignSelf: 'flex-end', marginBottom: 6 }}>
                    <Badge value={stock.change_percent} />
                </View>
            </View>

            {/* Range Selector */}
            <View style={[styles.rangeRow, { marginTop: spacing.xl }]}>
                {RANGES.map((r) => (
                    <TouchableOpacity
                        key={r}
                        onPress={() => setRange(r)}
                        style={[
                            styles.rangeBtn,
                            {
                                backgroundColor: range === r ? colors.primary : colors.inputBackground,
                                borderRadius: borderRadius.sm,
                            },
                        ]}
                    >
                        <Text style={{
                            color: range === r ? '#FFFFFF' : colors.textSecondary,
                            fontSize: typo.size.xs,
                            fontWeight: typo.weight.semibold,
                        }}>
                            {r}
                        </Text>
                    </TouchableOpacity>
                ))}
            </View>

            {/* Chart */}
            <View style={[styles.chartCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, borderColor: colors.border, marginTop: spacing.md }]}>
                <PriceChart data={history} height={240} color={isGain ? colors.gain : colors.loss} />
            </View>

            {/* Info Grid */}
            <View style={[styles.infoGrid, { marginTop: spacing.xl }]}>
                {[
                    { label: 'Volume', value: Number(stock.volume).toLocaleString() },
                    { label: '52W High', value: stock.high_52w ? `PKR ${Number(stock.high_52w).toLocaleString()}` : 'N/A', color: colors.gain },
                    { label: '52W Low', value: stock.low_52w ? `PKR ${Number(stock.low_52w).toLocaleString()}` : 'N/A', color: colors.loss },
                    { label: 'Market Cap', value: stock.market_cap ? `PKR ${(stock.market_cap / 1_000_000_000).toFixed(1)}B` : 'N/A' },
                    { label: 'Listed In', value: stock.listed_in || 'N/A' },
                    { label: 'Sector', value: stock.sector || 'N/A' },
                ].map((item, i) => (
                    <View key={i} style={[styles.infoItem, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>{item.label}</Text>
                        <Text style={{ color: item.color || colors.text, fontSize: typo.size.md, fontWeight: typo.weight.semibold, marginTop: 4 }}>
                            {item.value}
                        </Text>
                    </View>
                ))}
            </View>

            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollPad: { padding: 16 },
    backBtn: { marginBottom: 12 },
    headerRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'flex-start' },
    sectorBadge: { paddingHorizontal: 8, paddingVertical: 3 },
    watchlistBtn: { flexDirection: 'row', alignItems: 'center', gap: 4, paddingHorizontal: 12, paddingVertical: 8, borderWidth: 1 },
    priceSection: { flexDirection: 'row', alignItems: 'flex-start' },
    rangeRow: { flexDirection: 'row', gap: 6 },
    rangeBtn: { paddingHorizontal: 14, paddingVertical: 8, flex: 1, alignItems: 'center' },
    chartCard: { padding: 12, borderWidth: 1, overflow: 'hidden' },
    infoGrid: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
    infoItem: { width: '48%', padding: 14, borderWidth: 1, flexGrow: 1 },
});
