import React, { useEffect, useState, useCallback } from 'react';
import {
    View, Text, ScrollView, TouchableOpacity, StyleSheet,
    RefreshControl, TextInput, Modal, Alert, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useAppTheme } from '../../theme';
import { usePortfolioStore, Portfolio, Holding } from '../../store/portfolioStore';
import { useAuthStore } from '../../store/authStore';
import EmptyState from '../../components/EmptyState';
import Badge from '../../components/Badge';
import SkeletonLoader from '../../components/SkeletonLoader';

export default function PortfolioScreen({ navigation }: any) {
    const { colors, typography: typo, borderRadius, spacing } = useAppTheme();
    const { portfolios, isLoading, fetchPortfolios, createPortfolio, addTransaction } = usePortfolioStore();
    const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
    const [showTxModal, setShowTxModal] = useState(false);
    const [selectedPortfolio, setSelectedPortfolio] = useState<Portfolio | null>(null);
    const [txForm, setTxForm] = useState({ symbol: '', type: 'buy' as 'buy' | 'sell', quantity: '', price: '', date: '', notes: '' });
    const [txLoading, setTxLoading] = useState(false);

    useEffect(() => {
        if (isAuthenticated) fetchPortfolios();
    }, [isAuthenticated]);

    const onRefresh = useCallback(async () => { await fetchPortfolios(); }, []);

    const handleCreatePortfolio = () => {
        Alert.prompt ? Alert.prompt('New Portfolio', 'Enter portfolio name:', (name) => {
            if (name?.trim()) createPortfolio(name.trim());
        }) : createPortfolio('My Portfolio');
    };

    const handleAddTx = async () => {
        if (!selectedPortfolio) return;
        if (!txForm.symbol || !txForm.quantity || !txForm.price || !txForm.date) {
            Alert.alert('Error', 'Please fill in all required fields');
            return;
        }
        setTxLoading(true);
        try {
            await addTransaction(selectedPortfolio.id, {
                symbol: txForm.symbol.toUpperCase(),
                type: txForm.type,
                quantity: parseInt(txForm.quantity),
                price: parseFloat(txForm.price),
                date: txForm.date,
                notes: txForm.notes || undefined,
            });
            setShowTxModal(false);
            setTxForm({ symbol: '', type: 'buy', quantity: '', price: '', date: '', notes: '' });
        } catch {
            Alert.alert('Error', 'Failed to add transaction');
        }
        setTxLoading(false);
    };

    if (!isAuthenticated) {
        return (
            <View style={[styles.container, { backgroundColor: colors.background }]}>
                <View style={styles.headerWrap}>
                    <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>Portfolio</Text>
                </View>
                <EmptyState icon="lock-closed-outline" title="Sign in Required" description="Log in to manage your portfolio." />
            </View>
        );
    }

    const portfolio = portfolios[0];

    return (
        <View style={[styles.container, { backgroundColor: colors.background }]}>
            <View style={[styles.headerWrap, { borderBottomColor: colors.border }]}>
                <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                    <Text style={{ color: colors.text, fontSize: typo.size.xxl, fontWeight: typo.weight.heavy }}>Portfolio</Text>
                    <TouchableOpacity onPress={handleCreatePortfolio} style={[styles.addBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md }]}>
                        <Ionicons name="add" size={20} color="#FFFFFF" />
                    </TouchableOpacity>
                </View>
            </View>

            <ScrollView
                contentContainerStyle={{ padding: 16 }}
                refreshControl={<RefreshControl refreshing={isLoading} onRefresh={onRefresh} tintColor={colors.primary} />}
            >
                {isLoading && portfolios.length === 0 ? (
                    <>
                        <SkeletonLoader height={120} borderRadius={borderRadius.xl} />
                        <SkeletonLoader height={80} borderRadius={borderRadius.lg} style={{ marginTop: 12 }} />
                    </>
                ) : portfolios.length === 0 ? (
                    <EmptyState icon="briefcase-outline" title="No Portfolio Yet" description="Create a portfolio and add transactions to track profits." />
                ) : (
                    portfolios.map((p) => (
                        <View key={p.id} style={{ marginBottom: 20 }}>
                            {/* Summary Card */}
                            <View style={[styles.summaryCard, { backgroundColor: colors.surface, borderRadius: borderRadius.xl, borderColor: colors.border }]}>
                                <Text style={{ color: colors.text, fontSize: typo.size.lg, fontWeight: typo.weight.bold }}>{p.name}</Text>
                                <View style={[styles.summaryRow, { marginTop: spacing.lg }]}>
                                    <View>
                                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>Total Value</Text>
                                        <Text style={{ color: colors.text, fontSize: typo.size.xl, fontWeight: typo.weight.heavy, marginTop: 2 }}>
                                            PKR {Number(p.total_value).toLocaleString()}
                                        </Text>
                                    </View>
                                    <View style={{ alignItems: 'flex-end' }}>
                                        <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs }}>P/L</Text>
                                        <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginTop: 2 }}>
                                            <Text style={{ color: p.total_pl >= 0 ? colors.gain : colors.loss, fontSize: typo.size.lg, fontWeight: typo.weight.bold }}>
                                                {p.total_pl >= 0 ? '+' : ''}PKR {Number(p.total_pl).toLocaleString()}
                                            </Text>
                                            <Badge value={p.total_pl_percent} size="sm" />
                                        </View>
                                    </View>
                                </View>
                                <TouchableOpacity
                                    style={[styles.txBtn, { backgroundColor: colors.primaryLight, borderRadius: borderRadius.md, marginTop: spacing.lg }]}
                                    onPress={() => { setSelectedPortfolio(p); setShowTxModal(true); }}
                                >
                                    <Ionicons name="add-circle-outline" size={16} color={colors.primary} />
                                    <Text style={{ color: colors.primary, fontSize: typo.size.sm, fontWeight: typo.weight.semibold }}>Add Transaction</Text>
                                </TouchableOpacity>
                            </View>

                            {/* Holdings */}
                            {p.holdings && p.holdings.length > 0 && (
                                <View style={{ marginTop: spacing.md }}>
                                    <Text style={{ color: colors.textSecondary, fontSize: typo.size.sm, fontWeight: typo.weight.semibold, marginBottom: spacing.sm }}>
                                        Holdings ({p.holdings.length})
                                    </Text>
                                    {p.holdings.map((h: Holding, i: number) => (
                                        <View key={i} style={[styles.holdingCard, { backgroundColor: colors.surface, borderRadius: borderRadius.lg, borderColor: colors.border }]}>
                                            <View style={styles.holdingRow}>
                                                <View style={{ flex: 1 }}>
                                                    <Text style={{ color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.bold }}>{h.symbol}</Text>
                                                    <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs, marginTop: 2 }}>{h.quantity} shares · Avg {Number(h.avg_price).toFixed(2)}</Text>
                                                </View>
                                                <View style={{ alignItems: 'flex-end' }}>
                                                    <Text style={{ color: colors.text, fontSize: typo.size.md, fontWeight: typo.weight.semibold }}>
                                                        PKR {Number(h.market_value).toLocaleString()}
                                                    </Text>
                                                    <Badge value={h.pl_percent} size="sm" />
                                                </View>
                                            </View>
                                            {/* Allocation bar */}
                                            <View style={[styles.allocBar, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.sm, marginTop: 8 }]}>
                                                <View style={{ width: `${Math.min(h.allocation || 0, 100)}%`, height: '100%', backgroundColor: colors.primary, borderRadius: borderRadius.sm }} />
                                            </View>
                                            <Text style={{ color: colors.textTertiary, fontSize: typo.size.xs, marginTop: 4 }}>
                                                {(h.allocation || 0).toFixed(1)}% allocation
                                            </Text>
                                        </View>
                                    ))}
                                </View>
                            )}
                        </View>
                    ))
                )}
                <View style={{ height: 32 }} />
            </ScrollView>

            {/* Add Transaction Modal */}
            <Modal visible={showTxModal} animationType="slide" transparent>
                <View style={styles.modalOverlay}>
                    <View style={[styles.modalContent, { backgroundColor: colors.surface, borderRadius: borderRadius.xl }]}>
                        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
                            <Text style={{ color: colors.text, fontSize: typo.size.lg, fontWeight: typo.weight.bold }}>Add Transaction</Text>
                            <TouchableOpacity onPress={() => setShowTxModal(false)}><Ionicons name="close" size={24} color={colors.text} /></TouchableOpacity>
                        </View>

                        {/* Type Toggle */}
                        <View style={[styles.typeToggle, { marginTop: spacing.lg }]}>
                            {(['buy', 'sell'] as const).map((t) => (
                                <TouchableOpacity key={t} style={[styles.typeBtn, { backgroundColor: txForm.type === t ? (t === 'buy' ? colors.gain : colors.loss) : colors.inputBackground, borderRadius: borderRadius.md, flex: 1 }]} onPress={() => setTxForm({ ...txForm, type: t })}>
                                    <Text style={{ color: txForm.type === t ? '#FFF' : colors.textSecondary, fontWeight: typo.weight.semibold, textTransform: 'uppercase', fontSize: typo.size.sm }}>{t}</Text>
                                </TouchableOpacity>
                            ))}
                        </View>

                        {[
                            { key: 'symbol', label: 'Symbol', placeholder: 'e.g. OGDC', keyboard: 'default' },
                            { key: 'quantity', label: 'Quantity', placeholder: 'Number of shares', keyboard: 'number-pad' },
                            { key: 'price', label: 'Price', placeholder: 'Price per share', keyboard: 'decimal-pad' },
                            { key: 'date', label: 'Date', placeholder: 'YYYY-MM-DD', keyboard: 'default' },
                        ].map((f) => (
                            <View key={f.key} style={{ marginTop: spacing.md }}>
                                <Text style={{ color: colors.textSecondary, fontSize: typo.size.xs, marginBottom: 4 }}>{f.label}</Text>
                                <TextInput
                                    style={[styles.modalInput, { backgroundColor: colors.inputBackground, borderRadius: borderRadius.md, borderColor: colors.border, color: colors.text }]}
                                    value={(txForm as any)[f.key]}
                                    onChangeText={(v) => setTxForm({ ...txForm, [f.key]: v })}
                                    placeholder={f.placeholder}
                                    placeholderTextColor={colors.placeholder}
                                    keyboardType={f.keyboard as any}
                                    autoCapitalize="characters"
                                />
                            </View>
                        ))}

                        <TouchableOpacity
                            style={[styles.submitBtn, { backgroundColor: colors.primary, borderRadius: borderRadius.md, marginTop: spacing.xl }]}
                            onPress={handleAddTx}
                            disabled={txLoading}
                        >
                            {txLoading ? <ActivityIndicator color="#FFF" /> : <Text style={{ color: '#FFF', fontWeight: typo.weight.semibold, fontSize: typo.size.md }}>Submit</Text>}
                        </TouchableOpacity>
                    </View>
                </View>
            </Modal>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1 },
    headerWrap: { paddingHorizontal: 16, paddingTop: 16, paddingBottom: 12, borderBottomWidth: 1 },
    addBtn: { padding: 8 },
    summaryCard: { padding: 20, borderWidth: 1 },
    summaryRow: { flexDirection: 'row', justifyContent: 'space-between' },
    txBtn: { flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, paddingVertical: 10 },
    holdingCard: { padding: 14, borderWidth: 1, marginBottom: 8 },
    holdingRow: { flexDirection: 'row', justifyContent: 'space-between' },
    allocBar: { height: 4, width: '100%' },
    modalOverlay: { flex: 1, backgroundColor: 'rgba(0,0,0,0.5)', justifyContent: 'flex-end' },
    modalContent: { padding: 24, paddingBottom: 40 },
    typeToggle: { flexDirection: 'row', gap: 8 },
    typeBtn: { paddingVertical: 10, alignItems: 'center' },
    modalInput: { paddingHorizontal: 14, paddingVertical: 12, borderWidth: 1 },
    submitBtn: { paddingVertical: 14, alignItems: 'center' },
});
