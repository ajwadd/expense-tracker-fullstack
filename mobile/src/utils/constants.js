export const CATEGORIES = [
    { name: 'food', label: 'Food & Drinks', icon: 'fast-food-outline', color: '#f97316' },
    { name: 'gasoline', label: 'Gasoline', icon: 'car-outline', color: '#eab308' },
    { name: 'rent', label: 'Rent', icon: 'home-outline', color: '#3b82f6' },
    { name: 'internet', label: 'Internet', icon: 'wifi-outline', color: '#8b5cf6' },
    { name: 'transport', label: 'Transport', icon: 'bus-outline', color: '#06b6d4' },
    { name: 'health', label: 'Health', icon: 'medical-outline', color: '#ef4444' },
    { name: 'entertainment', label: 'Entertainment', icon: 'game-controller-outline', color: '#ec4899' },
    { name: 'shopping', label: 'Shopping', icon: 'cart-outline', color: '#14b8a6' },
    { name: 'education', label: 'Education', icon: 'school-outline', color: '#f59e0b' },
    { name: 'bonus', label: 'Bonus', icon: 'gift-outline', color: '#22c55e' },
    { name: 'salary', label: 'Salary', icon: 'cash-outline', color: '#10b981' },
    { name: 'other', label: 'Other', icon: 'ellipsis-horizontal-outline', color: '#6b7280' },
];

export const getCategoryByName = (name) =>
    CATEGORIES.find((c) => c.name === name) || CATEGORIES[CATEGORIES.length - 1];

export const MONTHS = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December',
];

export const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount || 0);

export const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('en-US', { day: '2-digit', month: 'short', year: 'numeric' });
};
