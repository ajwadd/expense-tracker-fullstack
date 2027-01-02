import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    RefreshControl, ActivityIndicator, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { expenseAPI } from '../services/api';
import {
    CATEGORIES, getCategoryByName, formatCurrency, MONTHS,
} from '../utils/constants';

const { width } = Dimensions.get('window');

export default function HomeScreen({ navigation }) {
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());
    const [summary, setSummary] = useState(null);
    const [recentExpenses, setRecentExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchData = async () => {
        try {
            const [sumRes, expRes] = await Promise.all([
                expenseAPI.getSummary(month, year),
                expenseAPI.getAll({ month, year, type: 'expense' }),
            ]);
            setSummary(sumRes.data);
            setRecentExpenses(expRes.data.slice(0, 5));
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    };

    useEffect(() => { fetchData(); }, [month, year]);

    const onRefresh = () => { setRefreshing(true); fetchData(); };

    const totalExpenses = summary?.totals?.find((t) => t._id === 'expense')?.total || 0;
    const totalIncome = summary?.totals?.find((t) => t._id === 'income')?.total || 0;
    const balance = totalIncome - totalExpenses;

    const changeMonth = (dir) => {
        let m = month + dir;
        let y = year;
        if (m > 12) { m = 1; y += 1; }
        if (m < 1) { m = 12; y -= 1; }
        setMonth(m); setYear(y);
    };

    if (loading) {
        return (
            <View style={styles.center}>
                <ActivityIndicator size="large" color="#6366f1" />
            </View>
        );
    }

    return (
        <ScrollView
            style={styles.container}
            refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
        >
            {/* Header */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => changeMonth(-1)}>
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>
                    {MONTHS[month - 1]} {year}
                </Text>
                <TouchableOpacity onPress={() => changeMonth(1)}>
                    <Ionicons name="chevron-forward" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Balance Card */}
            <View style={styles.balanceCard}>
                <Text style={styles.balanceLabel}>Net Balance</Text>
                <Text style={[styles.balanceAmount, { color: balance >= 0 ? '#22c55e' : '#ef4444' }]}>
                    {formatCurrency(balance)}
                </Text>
                <View style={styles.rowBetween}>
                    <View style={styles.incomeBox}>
                        <Ionicons name="arrow-down-circle" size={20} color="#22c55e" />
                        <View style={{ marginLeft: 8 }}>
                            <Text style={styles.smallLabel}>Income</Text>
                            <Text style={styles.smallAmount}>{formatCurrency(totalIncome)}</Text>
                        </View>
                    </View>
                    <View style={styles.expenseBox}>
                        <Ionicons name="arrow-up-circle" size={20} color="#ef4444" />
                        <View style={{ marginLeft: 8 }}>
                            <Text style={styles.smallLabel}>Expenses</Text>
                            <Text style={styles.smallAmount}>{formatCurrency(totalExpenses)}</Text>
                        </View>
                    </View>
                </View>
            </View>

            {/* Category Breakdown */}
            <Text style={styles.sectionTitle}>Category Breakdown</Text>
            {summary?.summary
                ?.filter((s) => s._id.type === 'expense')
                .map((s) => {
                    const cat = getCategoryByName(s._id.category);
                    const pct = totalExpenses > 0 ? (s.total / totalExpenses) * 100 : 0;
                    return (
                        <View key={s._id.category} style={styles.categoryRow}>
                            <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                                <Ionicons name={cat.icon} size={18} color={cat.color} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <View style={styles.rowBetween}>
                                    <Text style={styles.catName}>{cat.label}</Text>
                                    <Text style={styles.catAmount}>{formatCurrency(s.total)}</Text>
                                </View>
                                <View style={styles.progressBg}>
                                    <View
                                        style={[styles.progressFill, { width: `${pct}%`, backgroundColor: cat.color }]}
                                    />
                                </View>
                            </View>
                        </View>
                    );
                })}

            {/* Recent Expenses */}
            <View style={styles.rowBetween}>
                <Text style={styles.sectionTitle}>Recent Expenses</Text>
                <TouchableOpacity onPress={() => navigation.navigate('Expenses')}>
                    <Text style={styles.viewAll}>View all</Text>
                </TouchableOpacity>
            </View>
            {recentExpenses.length === 0 ? (
                <Text style={styles.emptyText}>No expenses this month</Text>
            ) : (
                recentExpenses.map((e) => {
                    const cat = getCategoryByName(e.category);
                    return (
                        <View key={e._id} style={styles.expenseItem}>
                            <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                                <Ionicons name={cat.icon} size={16} color={cat.color} />
                            </View>
                            <View style={{ flex: 1, marginLeft: 12 }}>
                                <Text style={styles.expDesc}>{e.description || cat.label}</Text>
                                <Text style={styles.expDate}>
                                    {new Date(e.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}
                                </Text>
                            </View>
                            <Text style={styles.expAmount}>-{formatCurrency(e.amount)}</Text>
                        </View>
                    );
                })
            )}

            {/* Quick Add Button */}
            <TouchableOpacity
                style={styles.addBtn}
                onPress={() => navigation.navigate('AddExpense')}
            >
                <Ionicons name="add" size={20} color="#fff" />
                <Text style={styles.addBtnText}>Add Expense</Text>
            </TouchableOpacity>
            <View style={{ height: 40 }} />
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    center: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: '#0f0f1a' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 20, paddingTop: 50, backgroundColor: '#1a1a2e',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    balanceCard: {
        margin: 16, padding: 20, backgroundColor: '#1a1a2e',
        borderRadius: 16, borderWidth: 1, borderColor: '#6366f120',
    },
    balanceLabel: { color: '#9ca3af', fontSize: 13, marginBottom: 4 },
    balanceAmount: { fontSize: 36, fontWeight: '800', marginBottom: 16 },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
    incomeBox: { flexDirection: 'row', alignItems: 'center' },
    expenseBox: { flexDirection: 'row', alignItems: 'center' },
    smallLabel: { color: '#9ca3af', fontSize: 11 },
    smallAmount: { color: '#fff', fontSize: 15, fontWeight: '600' },
    sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 16, marginTop: 20, marginBottom: 10 },
    viewAll: { color: '#6366f1', fontSize: 13, marginRight: 16, marginTop: 20 },
    categoryRow: {
        flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
        marginBottom: 14, backgroundColor: '#1a1a2e', padding: 12, borderRadius: 12,
    },
    catIcon: { width: 36, height: 36, borderRadius: 10, justifyContent: 'center', alignItems: 'center' },
    catName: { color: '#e5e7eb', fontSize: 14, fontWeight: '500' },
    catAmount: { color: '#fff', fontSize: 14, fontWeight: '700' },
    progressBg: { height: 4, backgroundColor: '#374151', borderRadius: 2, marginTop: 6 },
    progressFill: { height: 4, borderRadius: 2 },
    expenseItem: {
        flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
        marginBottom: 10, backgroundColor: '#1a1a2e', padding: 12, borderRadius: 12,
    },
    expDesc: { color: '#e5e7eb', fontSize: 14, fontWeight: '500' },
    expDate: { color: '#6b7280', fontSize: 12, marginTop: 2 },
    expAmount: { color: '#ef4444', fontSize: 15, fontWeight: '700' },
    emptyText: { color: '#6b7280', textAlign: 'center', marginTop: 20 },
    addBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#6366f1', marginHorizontal: 16, marginTop: 24,
        paddingVertical: 14, borderRadius: 14,
    },
    addBtnText: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 8 },
});
