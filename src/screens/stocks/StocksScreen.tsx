import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, FlatList, ScrollView, TouchableOpacity, StyleSheet, RefreshControl,
} from 'react-native';
import { useAppTheme } from '../../theme';
import { useStockStore } from '../../store/stockStore';
import StockCard from '../../components/StockCard';
import SearchBar from '../../components/SearchBar';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function StocksScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const {
        stocks, sectors, isLoading, searchQuery, selectedSector,
        fetchStocks, fetchSectors, setSearchQuery, setSelectedSector,
    } = useStockStore();

    useEffect(() => {
        fetchStocks();
        fetchSectors();
    }, []);

    useEffect(() => {
        const timeout = setTimeout(() => {
            fetchStocks({
                search: searchQuery || undefined,
                sector: selectedSector || undefined,
            });
        }, 300);
        return () => clearTimeout(timeout);
    }, [searchQuery, selectedSector]);

    const onRefresh = useCallback(async () => {
        await fetchStocks({
            search: searchQuery || undefined,
            sector: selectedSector || undefined,
        });
    }, [searchQuery, selectedSector]);

    const navigateToStock = (symbol: string) => {
        navigation.navigate('StockDetail', { symbol });
    };

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            {/* Sticky Header */}
            <View style={[styles.header, { backgroundColor: colors.background, borderBottomColor: colors.border }]}>
                <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>
                    Stocks
                </Text>
                <View style={{ marginTop: spacing.md }}>
                    <SearchBar value={searchQuery} onChangeText={setSearchQuery} placeholder="Search by name or symbol..." />
                </View>

                {/* Sector Filter Chips */}
                {sectors.length > 0 && (
                    <ScrollView
                        horizontal
                        showsHorizontalScrollIndicator={false}
                        style={{ marginTop: spacing.md }}
                        contentContainerStyle={{ gap: 8 }}
                    >
                        <TouchableOpacity
                            style={[
                                styles.chip,
                                {
                                    backgroundColor: selectedSector === '' ? colors.primary : colors.inputBackground,
                                    borderRadius: borderRadius.round,
                                    borderColor: selectedSector === '' ? colors.primary : colors.border,
                                },
                            ]}
                            onPress={() => setSelectedSector('')}
                        >
                            <Text style={{ color: selectedSector === '' ? '#FFFFFF' : colors.textSecondary, fontSize: typo.size.xs, fontWeight: typo.weight.medium }}>
                                All
                            </Text>
                        </TouchableOpacity>
                        {sectors.map((sector) => (
                            <TouchableOpacity
                                key={sector}
                                style={[
                                    styles.chip,
                                    {
                                        backgroundColor: selectedSector === sector ? colors.primary : colors.inputBackground,
                                        borderRadius: borderRadius.round,
                                        borderColor: selectedSector === sector ? colors.primary : colors.border,
                                    },
                                ]}
                                onPress={() => setSelectedSector(selectedSector === sector ? '' : sector)}
                            >
                                <Text style={{ color: selectedSector === sector ? '#FFFFFF' : colors.textSecondary, fontSize: typo.size.xs, fontWeight: typo.weight.medium }}>
                                    {sector}
                                </Text>
                            </TouchableOpacity>
                        ))}
                    </ScrollView>
                )}
            </View>

            {/* Stocks List */}
            {isLoading && stocks.length === 0 ? (
                <View style={styles.listPad}>
                    {[...Array(6)].map((_, i) => (
                        <SkeletonLoader key={i} height={72} borderRadius={borderRadius.lg} style={{ marginBottom: 8 }} />
                    ))}
                </View>
            ) : (
                <FlatList
                    data={stocks}
                    keyExtractor={(item) => item.symbol}
                    renderItem={({ item }) => (
                        <StockCard stock={item} onPress={() => navigateToStock(item.symbol)} />
                    )}
                    contentContainerStyle={styles.listPad}
                    refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={colors.primary} />}
                    ListEmptyComponent={
                        <View style={styles.emptyWrap}>
                            <Text style={{ color: colors.textSecondary, fontSize: typo.size.md }}>No stocks found</Text>
                        </View>
                    }
                />
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    header: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
    chip: { paddingHorizontal: 14, paddingVertical: 7, borderWidth: 1 },
    listPad: { padding: 16 },
    emptyWrap: { alignItems: 'center', paddingVertical: 60 },
});
