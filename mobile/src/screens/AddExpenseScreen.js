import React, { useState } from 'react';
import {
    View, Text, StyleSheet, TextInput, TouchableOpacity,
    ScrollView, Alert, Platform, KeyboardAvoidingView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { expenseAPI } from '../services/api';
import { CATEGORIES, formatCurrency } from '../utils/constants';

const TYPES = [
    { key: 'expense', label: 'Expense', color: '#ef4444' },
    { key: 'income', label: 'Income', color: '#22c55e' },
];

export default function AddExpenseScreen({ navigation }) {
    const [amount, setAmount] = useState('');
    const [description, setDescription] = useState('');
    const [category, setCategory] = useState('food');
    const [type, setType] = useState('expense');
    const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
    const [loading, setLoading] = useState(false);

    const handleSubmit = async () => {
        if (!amount || isNaN(parseFloat(amount))) {
            Alert.alert('Error', 'Please enter a valid amount');
            return;
        }
        setLoading(true);
        try {
            await expenseAPI.create({
                amount: parseFloat(amount),
                description,
                category,
                type,
                date: new Date(date),
            });
            Alert.alert('Success', 'Entry added!', [
                { text: 'Add Another', onPress: resetForm },
                { text: 'Go Home', onPress: () => navigation.navigate('Home') },
            ]);
        } catch (err) {
            Alert.alert('Error', err.response?.data?.error || 'Failed to add entry');
        } finally {
            setLoading(false);
        }
    };

    const resetForm = () => {
        setAmount('');
        setDescription('');
        setCategory('food');
        setType('expense');
        setDate(new Date().toISOString().split('T')[0]);
    };

    return (
        <KeyboardAvoidingView
            style={{ flex: 1, backgroundColor: '#0f0f1a' }}
            behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
            <ScrollView style={styles.container}>
                <View style={styles.header}>
                    <TouchableOpacity onPress={() => navigation.goBack()}>
                        <Ionicons name="arrow-back" size={24} color="#fff" />
                    </TouchableOpacity>
                    <Text style={styles.headerTitle}>Add Entry</Text>
                    <View style={{ width: 24 }} />
                </View>

                {/* Type Toggle */}
                <View style={styles.typeRow}>
                    {TYPES.map((t) => (
                        <TouchableOpacity
                            key={t.key}
                            onPress={() => setType(t.key)}
                            style={[
                                styles.typeBtn,
                                type === t.key && { backgroundColor: t.color + '33', borderColor: t.color },
                            ]}
                        >
                            <Text style={[styles.typeTxt, type === t.key && { color: t.color }]}>
                                {t.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Amount */}
                <View style={styles.amountCard}>
                    <Text style={styles.symbol}>$</Text>
                    <TextInput
                        style={styles.amountInput}
                        placeholder="0.00"
                        placeholderTextColor="#374151"
                        keyboardType="decimal-pad"
                        value={amount}
                        onChangeText={setAmount}
                    />
                </View>

                {/* Description */}
                <View style={styles.card}>
                    <Text style={styles.label}>Description (optional)</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="e.g. Grocery shopping..."
                        placeholderTextColor="#4b5563"
                        value={description}
                        onChangeText={setDescription}
                    />
                </View>

                {/* Date */}
                <View style={styles.card}>
                    <Text style={styles.label}>Date</Text>
                    <TextInput
                        style={styles.input}
                        placeholder="YYYY-MM-DD"
                        placeholderTextColor="#4b5563"
                        value={date}
                        onChangeText={setDate}
                    />
                </View>

                {/* Category selector */}
                <Text style={styles.sectionTitle}>Category</Text>
                <View style={styles.categoriesGrid}>
                    {CATEGORIES.map((cat) => (
                        <TouchableOpacity
                            key={cat.name}
                            onPress={() => setCategory(cat.name)}
                            style={[
                                styles.catBtn,
                                category === cat.name && {
                                    borderColor: cat.color,
                                    backgroundColor: cat.color + '22',
                                },
                            ]}
                        >
                            <Ionicons name={cat.icon} size={22} color={cat.color} />
                            <Text style={[styles.catLabel, category === cat.name && { color: cat.color }]}>
                                {cat.label}
                            </Text>
                        </TouchableOpacity>
                    ))}
                </View>

                {/* Submit */}
                <TouchableOpacity
                    style={[styles.submitBtn, loading && { opacity: 0.6 }]}
                    onPress={handleSubmit}
                    disabled={loading}
                >
                    <Ionicons name="checkmark-circle" size={20} color="#fff" />
                    <Text style={styles.submitTxt}>
                        {loading ? 'Saving...' : 'Save Entry'}
                    </Text>
                </TouchableOpacity>
                <View style={{ height: 60 }} />
            </ScrollView>
        </KeyboardAvoidingView>
    );
}

const styles = StyleSheet.create({
    container: { flex: 1, backgroundColor: '#0f0f1a' },
    header: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between',
        padding: 20, paddingTop: 50, backgroundColor: '#1a1a2e',
    },
    headerTitle: { color: '#fff', fontSize: 18, fontWeight: '700' },
    typeRow: { flexDirection: 'row', marginHorizontal: 16, marginTop: 20, gap: 12 },
    typeBtn: {
        flex: 1, paddingVertical: 12, borderRadius: 12, borderWidth: 1,
        borderColor: '#374151', alignItems: 'center',
    },
    typeTxt: { color: '#9ca3af', fontSize: 15, fontWeight: '600' },
    amountCard: {
        flexDirection: 'row', alignItems: 'center', backgroundColor: '#1a1a2e',
        marginHorizontal: 16, marginTop: 16, borderRadius: 16, paddingHorizontal: 20, paddingVertical: 8,
    },
    symbol: { color: '#6366f1', fontSize: 32, fontWeight: '800', marginRight: 8 },
    amountInput: { flex: 1, color: '#fff', fontSize: 40, fontWeight: '800' },
    card: {
        backgroundColor: '#1a1a2e', marginHorizontal: 16, marginTop: 12,
        borderRadius: 14, padding: 16,
    },
    label: { color: '#9ca3af', fontSize: 12, marginBottom: 8 },
    input: { color: '#fff', fontSize: 16 },
    sectionTitle: { color: '#fff', fontSize: 16, fontWeight: '700', marginLeft: 16, marginTop: 20, marginBottom: 12 },
    categoriesGrid: {
        flexDirection: 'row', flexWrap: 'wrap', marginHorizontal: 10, gap: 8,
    },
    catBtn: {
        width: '30%', alignItems: 'center', paddingVertical: 12, borderRadius: 14,
        borderWidth: 1, borderColor: '#374151', backgroundColor: '#1a1a2e', marginBottom: 4,
    },
    catLabel: { color: '#9ca3af', fontSize: 11, marginTop: 4, textAlign: 'center' },
    submitBtn: {
        flexDirection: 'row', alignItems: 'center', justifyContent: 'center',
        backgroundColor: '#6366f1', marginHorizontal: 16, marginTop: 24,
        paddingVertical: 16, borderRadius: 16,
    },
    submitTxt: { color: '#fff', fontSize: 17, fontWeight: '700', marginLeft: 8 },
});
