import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';

interface BadgeProps {
    value: number;
    suffix?: string;
    showIcon?: boolean;
    size?: 'sm' | 'md';
}

export default function Badge({ value, suffix = '%', showIcon = true, size = 'md' }: BadgeProps) {
    const { colors, typography: typo, borderRadius } = useAppTheme();
    const isGain = value >= 0;
    const isSm = size === 'sm';

    return (
        <View
            style={[
                styles.badge,
                {
                    backgroundColor: isGain ? colors.gainLight : colors.lossLight,
                    borderRadius: borderRadius.sm,
                    paddingHorizontal: isSm ? 5 : 8,
                    paddingVertical: isSm ? 2 : 4,
                },
            ]}
        >
            {showIcon && (
                <Ionicons
                    name={isGain ? 'trending-up' : 'trending-down'}
                    size={isSm ? 10 : 13}
                    color={isGain ? colors.gain : colors.loss}
                    style={{ marginRight: 3 }}
                />
            )}
            <Text
                style={{
                    color: isGain ? colors.gain : colors.loss,
                    fontSize: isSm ? typo.size.xs : typo.size.sm,
                    fontWeight: typo.weight.semibold,
                }}
            >
                {isGain ? '+' : ''}
                {Number(value).toFixed(2)}
                {suffix}
            </Text>
        </View>
    );
}

const styles = StyleSheet.create({
    badge: {
        flexDirection: 'row',
        alignItems: 'center',
    },
});
