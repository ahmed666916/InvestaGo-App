import React, { useState } from 'react';
import {
    View, Text, TextInput, TouchableOpacity, StyleSheet,
    KeyboardAvoidingView, Platform, ScrollView, ActivityIndicator, Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { useAuthStore } from '../../store/authStore';

export default function LoginScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const login = useAuthStore((s) => s.login);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPwd, setShowPwd] = useState(false);
    const [loading, setLoading] = useState(false);

    const handleLogin = async () => {
        if (!email.trim() || !password.trim()) {
            Alert.alert('Error', 'Please fill in all fields');
            return;
        }
        setLoading(true);
        try {
            await login(email, password);
        } catch (error: any) {
            const msg =
                error.response?.data?.message ||
                error.response?.data?.errors?.email?.[0] ||
                'Login failed. Please try again.';
            Alert.alert('Login Failed', msg);
        } finally {
            setLoading(false);
        }
    };

    return (
        <KeyboardAvoidingView
            style={[styles.container, { backgroundColor: colors.background }]}
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
            <ScrollView
                contentContainerStyle={styles.scrollContent}
                keyboardShouldPersistTaps="handled"
            >
                {/* Logo / Brand */}
                <View style={styles.brandSection}>
                    <View style={[styles.logoWrap, { backgroundColor: colors.primary }]}>
                        <Ionicons name="trending-up" size={32} color="#FFFFFF" />
                    </View>
                    <Text style={[styles.brandTitle, { color: colors.text, fontSize: typo.size.xxxl, fontWeight: typo.weight.heavy }]}>
                        InvestaGo
                    </Text>
                    <Text style={[styles.brandSub, { color: colors.textSecondary, fontSize: typo.size.md }]}>
                        Pakistan Stock Exchange Tracker
                    </Text>
                </View>

                {/* Form */}
                <View style={[styles.formCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, borderColor: colors.border }]}>
                    <Text style={[styles.formTitle, { color: colors.text, fontSize: typo.size.xl, fontWeight: typo.weight.bold }]}>
                        Welcome Back
                    </Text>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm, marginBottom: spacing.xl }}>
                        Sign in to your account
                    </Text>

                    {/* Email */}
                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium }]}>
                        Email
                    </Text>
                    <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.md, borderColor: colors.border }]}>
                        <Ionicons name="mail-outline" size={18} color={colors.placeholder} />
                        <TextInput
                            style={[styles.input, { color: colors.text, fontSize: typo.size.md }]}
                            value={email}
                            onChangeText={setEmail}
                            placeholder="you@example.com"
                            placeholderTextColor={colors.placeholder}
                            keyboardType="email-address"
                            autoCapitalize="none"
                            autoComplete="email"
                        />
                    </View>

                    {/* Password */}
                    <Text style={[styles.label, { color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.medium, marginTop: spacing.lg }]}>
                        Password
                    </Text>
                    <View style={[styles.inputWrap, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.md, borderColor: colors.border }]}>
                        <Ionicons name="lock-closed-outline" size={18} color={colors.placeholder} />
                        <TextInput
                            style={[styles.input, { color: colors.text, fontSize: typo.size.md }]}
                            value={password}
                            onChangeText={setPassword}
                            placeholder="Enter password"
                            placeholderTextColor={colors.placeholder}
                            secureTextEntry={!showPwd}
                        />
                        <TouchableOpacity onPress={() => setShowPwd(!showPwd)}>
                            <Ionicons name={showPwd ? 'eye-off-outline' : 'eye-outline'} size={20} color={colors.placeholder} />
                        </TouchableOpacity>
                    </View>

                    {/* Login Button */}
                    <TouchableOpacity
                        style={[styles.btn, { backgroundColor: colors.primary, borderRadius: borderRadius.md, marginTop: spacing.xxl }]}
                        onPress={handleLogin}
                        disabled={loading}
                        activeOpacity={0.8}
                    >
                        {loading ? (
                            <ActivityIndicator color="#FFFFFF" />
                        ) : (
                            <Text style={[styles.btnText, { fontSize: typo.size.md, fontWeight: typo.weight.semibold }]}>
                                Sign In
                            </Text>
                        )}
                    </TouchableOpacity>
                </View>

                {/* Register Link */}
                <View style={styles.footer}>
                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm }}>
                        Don't have an account?{' '}
                    </Text>
                    <TouchableOpacity onPress={() => navigation.navigate('Register')}>
                        <Text style={{ color: colors.primary, fontSize: typo.size.sm, fontWeight: typo.weight.semibold }}>
                            Sign Up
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
    brandSection: { alignItems: 'center', marginBottom: 32 },
    logoWrap: { width: 64, height: 64, borderRadius: 16, justifyContent: 'center', alignItems: 'center', marginBottom: 16 },
    brandTitle: { letterSpacing: -0.5 },
    brandSub: { marginTop: 4 },
    formCard: { padding: 24, borderWidth: 1 },
    formTitle: { marginBottom: 4 },
    label: { marginBottom: 6 },
    inputWrap: { flexDirection: 'row', alignItems: 'center', paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1, gap: 10 },
    input: { flex: 1, padding: 0 },
    btn: { paddingVertical: 14, alignItems: 'center', justifyContent: 'center' },
    btnText: { color: '#FFFFFF' },
    footer: { flexDirection: 'row', justifyContent: 'center', marginTop: 24 },
});
