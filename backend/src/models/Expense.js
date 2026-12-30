const mongoose = require('mongoose');

const CATEGORIES = [
    'food',
    'gasoline',
    'rent',
    'internet',
    'transport',
    'health',
    'entertainment',
    'shopping',
    'education',
    'bonus',
    'salary',
    'other',
];

const ExpenseSchema = new mongoose.Schema(
    {
        amount: {
            type: Number,
            required: [true, 'Amount is required'],
            min: [0, 'Amount must be positive'],
        },
        category: {
            type: String,
            required: [true, 'Category is required'],
            enum: CATEGORIES,
            default: 'other',
        },
        description: {
            type: String,
            trim: true,
            default: '',
        },
        date: {
            type: Date,
            default: Date.now,
        },
        month: {
            type: Number,
            min: 1,
            max: 12,
        },
        year: {
            type: Number,
        },
        type: {
            type: String,
            enum: ['expense', 'income'],
            default: 'expense',
        },
    },
    { timestamps: true }
);

// Auto-fill month and year from date
ExpenseSchema.pre('save', function (next) {
    if (this.date) {
        const d = new Date(this.date);
        this.month = d.getMonth() + 1;
        this.year = d.getFullYear();
    }
    next();
});

module.exports = mongoose.model('Expense', ExpenseSchema);
module.exports.CATEGORIES = CATEGORIES;
