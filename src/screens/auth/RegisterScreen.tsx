import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';

export default function RegisterScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const register = useAuthStore((s) => s.register);
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleRegister = async () => {
        if (!name.trim() || !email.trim() || !password.trim() || !confirmPassword.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        if (password !== confirmPassword) {
            Alert.alert('Error', 'Passwords do not match');
            return;
        }
        if (password.length < 8) {
            Alert.alert('Error', 'Password must be at least 8 characters');
            return;
        }
        setLoading(true);
        try {
            await register(name, email, password, confirmPassword);
        } catch (error: any) {
            const msg =
                error.response?.data?.message ||
                error.response?.data?.errors?.email?.[0] ||
                'Registration failed. Please try again.';
            Alert.alert('Registration Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    const renderInput = (
        icon: keyof typeof Ionicons.glyphMap,
        value: string,
        onChange: (t: string) => void,
        placeholder: string,
        opts: { secure?: boolean; keyboard?: any; autoCapitalize?: any } = {}
    ) => (
        <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.md, borderColor: colors.border }]}>
            <Ionicons name={icon} size={18} color={colors.placeholder} />
            <TextInput
                style={[styles.input, { color: colors.text, fontSize: typo.size.md }]}
                value={value}
                onChangeText={onChange}
                placeholder={placeholder}
                placeholderTextColor={colors.placeholder}
                secureTextEntry={opts.secure && !showPwd}
                keyboardType={opts.keyboard || 'default'}
                autoCapitalize={opts.autoCapitalize || 'none'}
            />
            {opts.secure && (
                <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
                    <Ionicons name={showPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.placeholder} />
                </TouchableOpacity>
            )}
        </View>
    );

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView contentContainerStyle={styles.scrollContent} keyboardShouldPersistTaps="handled">
                {/* Brand */}
                <View style={styles.brandSection}>
                    <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
                        <Ionicons name="trending-up" size={32} color="#FFFFFF" />
                    </View>
                    <Text style={[styles.brandTitle, { color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }]}>
                        Create Account
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm, marginTop: 4 }}>
                        Start tracking your investments
                    </Text>
                </View>

                {/* Form */}
                <View style={[styles.formCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, borderColor: colors.border }]}>
                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium }]}>Full Name</Text>
                    {renderInput('person-outline', name, setName, 'John Doe', { autoCapitalize: 'words' })}

                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium, marginTop: spacing.lg }]}>Email</Text>
                    {renderInput('mail-outline', email, setEmail, 'you@example.com', { keyboard: 'email-address' })}

                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium, marginTop: spacing.lg }]}>Password</Text>
                    {renderInput('lock-closed-outline', password, setPassword, 'Min 8 characters', { secure: true })}

                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium, marginTop: spacing.lg }]}>Confirm Password</Text>
                    {renderInput('shield-checkmark-outline', confirmPassword, setConfirmPassword, 'Repeat password', { secure: true })}

                    <TouchableOpacity
                        style={[styles.btn, { backgroundColor: colors.primary, borderRadius: borderRadius.md, marginTop: spacing.xxl }]}
                        onPress={handleRegister}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={[styles.btnText, { fontSize: typo.size.md, fontWeight: typo.weight.semibold }]}>
                                Create Account
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Login Link */}
                <View style={styles.footer}>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm }}>
                        Already have an account?{' '}
                    </Text>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Text style={{ color: colors.primary, fontSize: typo.size.sm, fontWeight: typo.weight.semibold }}>
                            Sign In
                        </Text>
                    </TouchableOpacity>
                </View>
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    scrollContent: { flexGrow: 1, justifyContent: 'center', padding: 24 },
    brandSection: { alignItems: 'center', marginBottom: 24 },
    logoWrap: { width: 56, height: 56, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    brandTitle: { letterSpacing: -0.5 },
    formCard: { padding: 24, borderWidth: 1 },
    label: { marginBottom: 6 },
    inputWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, gap: 10 },
    input: { flex: 1, padding: 0 },
    btn: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
    btnText: { color: '#FFFFFF' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});
