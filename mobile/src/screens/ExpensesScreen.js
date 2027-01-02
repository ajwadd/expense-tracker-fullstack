import React, { useState, useEffect, useCallback } from 'react';
import {
    View, Text, StyleSheet, FlatList, TouchableOpacity,
    Alert, RefreshControl, ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { expenseAPI } from '../services/api';
import { getCategoryByName, formatCurrency, MONTHS } from '../utils/constants';

export default function ExpensesScreen({ navigation }) {
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());
    const [expenses, setExpenses] = useState([]);
    const [loading, setLoading] = useState(true);
    const [refreshing, setRefreshing] = useState(false);

    const fetchExpenses = useCallback(async () => {
        try {
            const res = await expenseAPI.getAll({ month, year });
            setExpenses(res.data);
        } catch (err) {
            console.error(err);
        } finally {
            setLoading(false);
            setRefreshing(false);
        }
    }, [month, year]);

    useEffect(() => { fetchExpenses(); }, [fetchExpenses]);

    const onRefresh = () => { setRefreshing(true); fetchExpenses(); };

    const handleDelete = (id) => {
        Alert.alert('Delete', 'Are you sure?', [
            { text: 'Cancel', style: 'cancel' },
            {
                text: 'Delete', style: 'destructive',
                onPress: async () => {
                    await expenseAPI.delete(id);
                    setExpenses((prev) => prev.filter((e) => e._id !== id));
                },
            },
        ]);
    };

    const changeMonth = (dir) => {
        let m = month + dir;
        let y = year;
        if (m > 12) { m = 1; y += 1; }
        if (m < 1) { m = 12; y -= 1; }
        setMonth(m); setYear(y);
        setLoading(true);
    };

    const totalExpense = expenses.filter((e) => e.type === 'expense').reduce((s, e) => s + e.amount, 0);
    const totalIncome = expenses.filter((e) => e.type === 'income').reduce((s, e) => s + e.amount, 0);

    const renderItem = ({ item }) => {
        const cat = getCategoryByName(item.category);
        return (
            <View style={styles.item}>
                <View style={[styles.catIcon, { backgroundColor: cat.color + '22' }]}>
                    <Ionicons name={cat.icon} size={18} color={cat.color} />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                    <Text style={styles.desc}>{item.description || cat.label}</Text>
                    <Text style={styles.catText}>{cat.label} · {new Date(item.date).toLocaleDateString('en-US', { day: '2-digit', month: 'short' })}</Text>
                </View>
                <View style={{ alignItems: 'flex-end' }}>
                    <Text style={[styles.amount, { color: item.type === 'income' ? '#22c55e' : '#ef4444' }]}>
                        {item.type === 'income' ? '+' : '-'}{formatCurrency(item.amount)}
                    </Text>
                    <TouchableOpacity onPress={() => handleDelete(item._id)} style={{ marginTop: 4 }}>
                        <Ionicons name="trash-outline" size={16} color="#6b7280" />
                    </TouchableOpacity>
                </View>
            </View>
        );
    };

    return (
        <View style={styles.container}>
            {/* Month nav */}
            <View style={styles.header}>
                <TouchableOpacity onPress={() => changeMonth(-1)}>
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{MONTHS[month - 1]} {year}</Text>
                <TouchableOpacity onPress={() => changeMonth(1)}>
                    <Ionicons name="chevron-forward" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {/* Totals */}
            <View style={styles.totalsRow}>
                <View style={styles.totalCard}>
                    <Text style={styles.totalLabel}>Income</Text>
                    <Text style={[styles.totalAmount, { color: '#22c55e' }]}>{formatCurrency(totalIncome)}</Text>
                </View>
                <View style={styles.totalCard}>
                    <Text style={styles.totalLabel}>Expenses</Text>
                    <Text style={[styles.totalAmount, { color: '#ef4444' }]}>{formatCurrency(totalExpense)}</Text>
                </View>
            </View>

            {loading ? (
                <ActivityIndicator style={{ marginTop: 40 }} color="#6366f1" />
            ) : (
                <FlatList
                    data={expenses}
                    keyExtractor={(item) => item._id}
                    renderItem={renderItem}
                    contentContainerStyle={{ padding: 16, paddingBottom: 80 }}
                    refreshControl={<RefreshControl refreshing={refreshing} onRefresh={onRefresh} />}
                    ListEmptyComponent={<Text style={styles.emptyText}>No entries this month</Text>}
                />
            )}

            <TouchableOpacity
                style={styles.fab}
                onPress={() => navigation.navigate('AddExpense')}
            >
                <Ionicons name="add" size={28} color="#fff" />
            </TouchableOpacity>
        </View>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 20, paddingTop: 50, backgroundColor: '#1a1a2e',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    totalsRow: { flexDirection: 'row', padding: 16, gap: 12 },
    totalCard: {
        flex: 1, backgroundColor: '#1a1a2e', borderRadius: 14,
        padding: 14, alignItems: 'center',
    },
    totalLabel: { color: '#9ca3af', fontSize: 12, marginBottom: 4 },
    totalAmount: { fontSize: 18, fontWeight: '800' },
    item: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e',
        borderRadius: 14, padding: 14, marginBottom: 10,
    },
    catIcon: { width: 40, height: 40, borderRadius: 12, justifyContent: 'center', alignItems: 'center' },
    desc: { color: '#e5e7eb', fontSize: 14, fontWeight: '600' },
    catText: { color: '#6b7280', fontSize: 12, marginTop: 2 },
    amount: { fontSize: 15, fontWeight: '800' },
    emptyText: { color: '#6b7280', textAlign: 'center', marginTop: 60, fontSize: 16 },
    fab: {
        position: 'absolute', right: 20, bottom: 20,
        width: 56, height: 56, borderRadius: 28,
        backgroundColor: '#6366f1', justifyContent: 'center', alignItems: 'center',
        elevation: 8, shadowColor: '#6366f1', shadowOpacity: 0.4, shadowRadius: 8,
    },
});
