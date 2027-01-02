import React, { useState, useEffect } from 'react';
import {
    View, Text, StyleSheet, ScrollView, TouchableOpacity,
    ActivityIndicator, Dimensions,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { PieChart } from 'react-native-chart-kit';
import { expenseAPI } from '../services/api';
import { getCategoryByName, formatCurrency, MONTHS } from '../utils/constants';

const { width } = Dimensions.get('window');

export default function StatsScreen() {
    const now = new Date();
    const [month, setMonth] = useState(now.getMonth() + 1);
    const [year, setYear] = useState(now.getFullYear());
    const [summary, setSummary] = useState(null);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const load = async () => {
            setLoading(true);
            try {
                const res = await expenseAPI.getSummary(month, year);
                setSummary(res.data);
            } catch (err) {
                console.error(err);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [month, year]);

    const changeMonth = (dir) => {
        let m = month + dir;
        let y = year;
        if (m > 12) { m = 1; y += 1; }
        if (m < 1) { m = 12; y -= 1; }
        setMonth(m); setYear(y);
    };

    const expenseCategories =
        summary?.summary?.filter((s) => s._id.type === 'expense') || [];

    const totalExpense =
        summary?.totals?.find((t) => t._id === 'expense')?.total || 0;

    const pieData = expenseCategories.map((s) => {
        const cat = getCategoryByName(s._id.category);
        return {
            name: cat.label,
            amount: s.total,
            color: cat.color,
            legendFontColor: '#9ca3af',
            legendFontSize: 12,
        };
    });

    return (
        <ScrollView style={styles.container}>
            <View style={styles.header}>
                <TouchableOpacity onPress={() => changeMonth(-1)}>
                    <Ionicons name="chevron-back" size={24} color="#fff" />
                </TouchableOpacity>
                <Text style={styles.headerTitle}>{MONTHS[month - 1]} {year}</Text>
                <TouchableOpacity onPress={() => changeMonth(1)}>
                    <Ionicons name="chevron-forward" size={24} color="#fff" />
                </TouchableOpacity>
            </View>

            {loading ? (
                <ActivityIndicator style={{ marginTop: 60 }} color="#6366f1" />
            ) : (
                <>
                    <Text style={styles.total}>Total Expenses: {formatCurrency(totalExpense)}</Text>

                    {pieData.length > 0 ? (
                        <PieChart
                            data={pieData}
                            width={width - 32}
                            height={200}
                            chartConfig={{
                                color: (opacity = 1) => `rgba(255,255,255,${opacity})`,
                                backgroundColor: 'transparent',
                            }}
                            accessor="amount"
                            backgroundColor="transparent"
                            paddingLeft="16"
                            style={{ marginHorizontal: 16, marginTop: 10 }}
                        />
                    ) : (
                        <Text style={styles.emptyText}>No data for this month</Text>
                    )}

                    <Text style={styles.sectionTitle}>Breakdown</Text>
                    {expenseCategories.map((s) => {
                        const cat = getCategoryByName(s._id.category);
                        const pct = totalExpense > 0 ? ((s.total / totalExpense) * 100).toFixed(1) : 0;
                        return (
                            <View key={s._id.category} style={styles.row}>
                                <View style={[styles.dot, { backgroundColor: cat.color }]} />
                                <View style={{ flex: 1, marginLeft: 12 }}>
                                    <View style={styles.rowBetween}>
                                        <Text style={styles.catName}>{cat.label}</Text>
                                        <Text style={styles.catAmt}>{formatCurrency(s.total)}</Text>
                                    </View>
                                    <View style={styles.progressBg}>
                                        <View
                                            style={[styles.progressFill, {
                                                width: `${pct}%`, backgroundColor: cat.color,
                                            }]}
                                        />
                                    </View>
                                    <Text style={styles.pct}>{pct}% of total</Text>
                                </View>
                            </View>
                        );
                    })}
                    <View style={{ height: 60 }} />
                </>
            )}
        </ScrollView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 20, paddingTop: 50, backgroundColor: '#1a1a2e',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    total: {
        color: '#fff', fontSize: 20, fontWeight: '700',
        textAlign: 'center', marginTop: 20,
    },
    sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 16, marginTop: 24, marginBottom: 12 },
    row: {
        flexDirection: 'row', alignItems: 'center', marginHorizontal: 16,
        marginBottom: 14, backgroundColor: '#1a1a2e', padding: 14, borderRadius: 14,
    },
    rowBetween: { flexDirection: 'row', justifyContent: 'space-between' },
    dot: { width: 12, height: 12, borderRadius: 6, marginTop: 4 },
    catName: { color: '#e5e7eb', fontSize: 14, fontWeight: '600' },
    catAmt: { color: '#fff', fontSize: 14, fontWeight: '800' },
    progressBg: { height: 4, backgroundColor: '#374151', borderRadius: 2, marginTop: 8 },
    progressFill: { height: 4, borderRadius: 2 },
    pct: { color: '#6b7280', fontSize: 11, marginTop: 4 },
    emptyText: { color: '#6b7280', textAlign: 'center', marginTop: 40, fontSize: 16 },
});
