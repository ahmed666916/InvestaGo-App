import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';
import { Stock } from '../store/marketStore';

interface StockCardProps {
    stock: Stock;
    onPress: () => void;
    compact?: boolean;
}

export default function StockCard({ stock, onPress, compact = false }: StockCardProps) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const isGain = stock.change >= 0;

    return (
        <TouchableOpacity
            activeOpacity={0.7}
            onPress={onPress}
            style={[
                styles.container,
                {
                    backgroundColor: colors.card,
                    borderRadius: borderRadius.lg,
                    borderColor: colors.border,
                    padding: compact ? spacing.md : spacing.lg,
                },
            ]}
        >
            <View style={styles.topRow}>
                <View style={{ flex: 1 }}>
                    <Text
                        style={[
                            styles.symbol,
                            { color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.bold },
                        ]}
                        numberOfLines={1}
                    >
                        {stock.symbol}
                    </Text>
                    <Text
                        style={[
                            styles.name,
                            { color: colors.textSecondary, fontSize: typo.size.xs },
                        ]}
                        numberOfLines={1}
                    >
                        {stock.name}
                    </Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text
                        style={[
                            styles.price,
                            { color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.semibold },
                        ]}
                    >
                        {Number(stock.current_price).toLocaleString()}
                    </Text>
                    <View
                        style={[
                            styles.changeBadge,
                            {
                                backgroundColor: isGain ? colors.gainLight : colors.lossLight,
                                borderRadius: borderRadius.sm,
                            },
                        ]}
                    >
                        <Ionicons
                            name={isGain ? 'trending-up' : 'trending-down'}
                            size={12}
                            color={isGain ? colors.gain : colors.loss}
                        />
                        <Text
                            style={[
                                styles.changeText,
                                {
                                    color: isGain ? colors.gain : colors.loss,
                                    fontSize: typo.size.xs,
                                    fontWeight: typo.weight.semibold,
                                },
                            ]}
                        >
                            {isGain ? '+' : ''}
                            {Number(stock.change_percent).toFixed(2)}%
                        </Text>
                    </View>
                </View>
            </View>
            {!compact && stock.volume !== undefined && (
                <View style={[styles.volumeRow, { borderTopColor: colors.borderLight }]}>
                    <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Vol</Text>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.xs, fontWeight: typo.weight.medium }}>
                        {Number(stock.volume).toLocaleString()}
                    </Text>
                </View>
            )}
        </TouchableOpacity>
    );
}

const styles = StyleSheet.create({
    container: {
        borderWidth: 1,
        marginBottom: 8,
    },
    topRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'flex-start',
    },
    symbol: {},
    name: {
        marginTop: 2,
    },
    price: {},
    changeBadge: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 6,
        paddingVertical: 3,
        marginTop: 4,
        gap: 3,
    },
    changeText: {},
    volumeRow: {
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
        marginTop: 10,
        paddingTop: 10,
        borderTopWidth: 1,
    },
});
