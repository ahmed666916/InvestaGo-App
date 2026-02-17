import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet } from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../theme';

interface SearchBarProps {
    value: string;
    onChangeText: (text: string) => void;
    placeholder?: string;
}

export default function SearchBar({
    value,
    onChangeText,
    placeholder = 'Search stocks...',
}: SearchBarProps) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();

    return (
        <View
            style={[
                styles.container,
                {
                    backgroundColor: colors.inputBackground,
                    borderRadius: borderRadius.lg,
                    borderColor: colors.border,
                },
            ]}
        >
            <Ionicons
                name="search"
                size={18}
                color={colors.placeholder}
                style={{ marginRight: spacing.sm }}
            />
            <TextInput
                style={[
                    styles.input,
                    {
                        color: colors.text,
                        fontSize: typo.size.md,
                    },
                ]}
                value={value}
                onChangeText={onChangeText}
                placeholder={placeholder}
                placeholderTextColor={colors.placeholder}
                autoCapitalize="none"
                autoCorrect={false}
            />
            {value.length > 0 && (
                <TouchableOpacity onPress={() => onChangeText('')} hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}>
                    <Ionicons name="close-circle" size={18} color={colors.placeholder} />
                </TouchableOpacity>
            )}
        </View>
    );
}

const styles = StyleSheet.create({
    container: {
        flexDirection: 'row',
        alignItems: 'center',
        paddingHorizontal: 14,
        paddingVertical: 10,
        borderWidth: 1,
    },
    input: {
        flex: 1,
        padding: 0,
        margin: 0,
    },
});
