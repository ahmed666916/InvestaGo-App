import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';

interface EmptyStateProps {
    icon?: keyof typeof Ionicons.glyphMap;
    title: string;
    description?: string;
}

export default function EmptyState({
    icon = 'file-tray-outline',
    title,
    description,
}: EmptyStateProps) {
    const { colors, typography: typo, spacing } = useAppTheme();

    return (
        <View style={styles.container}>
            <View
                style={[
                    styles.iconWrap,
                    { backgroundColor: colors.primaryLight, borderRadius: 999 },
                ]}
            >
                <Ionicons name={icon} size={40} color={colors.primary} />
            </View>
            <Text
                style={[
                    styles.title,
                    {
                        color: colors.text,
                        fontSize: typo.size.lg,
                        fontWeight: typo.weight.semibold,
                        marginTop: spacing.lg,
                    },
                ]}
            >
                {title}
            </Text>
            {description && (
                <Text
                    style={[
                        styles.description,
                        {
                            color: colors.textSecondary,
                            fontSize: typo.size.sm,
                            marginTop: spacing.sm,
                        },
                    ]}
                >
                    {description}
                </Text>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flex: 1,
        justifyContent: 'center',
        alignItems: 'center',
        paddingHorizontal: 40,
        paddingVertical: 60,
    },
    iconWrap: {
        width: 80,
        height: 80,
        justifyContent: 'center',
        alignItems: 'center',
    },
    title: {
        textAlign: 'center',
    },
    description: {
        textAlign: 'center',
        lineHeight: 20,
    },
});
