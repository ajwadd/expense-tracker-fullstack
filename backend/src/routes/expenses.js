const express = require('express');
const router = express.Router();
const Expense = require('../models/Expense');

// GET /api/expenses - list with optional filters
router.get('/', async (req, res) => {
    try {
        const { month, year, category, type } = req.query;
        const filter = {};
        if (month) filter.month = Number(month);
        if (year) filter.year = Number(year);
        if (category) filter.category = category;
        if (type) filter.type = type;

        const expenses = await Expense.find(filter).sort({ date: -1 });
        res.json(expenses);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/expenses/summary - totals grouped by category for a month
router.get('/summary', async (req, res) => {
    try {
        const { month, year } = req.query;
        const filter = {};
        if (month) filter.month = Number(month);
        if (year) filter.year = Number(year);

        const summary = await Expense.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: { category: '$category', type: '$type' },
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
            { $sort: { total: -1 } },
        ]);

        // Also compute overall totals
        const totals = await Expense.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: '$type',
                    total: { $sum: '$amount' },
                    count: { $sum: 1 },
                },
            },
        ]);

        res.json({ summary, totals });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/expenses/months - available months
router.get('/months', async (req, res) => {
    try {
        const months = await Expense.aggregate([
            { $group: { _id: { month: '$month', year: '$year' } } },
            { $sort: { '_id.year': -1, '_id.month': -1 } },
        ]);
        res.json(months.map((m) => m._id));
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/expenses/monthly-trend - totals per month for chart
router.get('/monthly-trend', async (req, res) => {
    try {
        const { year } = req.query;
        const filter = year ? { year: Number(year) } : {};

        const trend = await Expense.aggregate([
            { $match: filter },
            {
                $group: {
                    _id: { month: '$month', year: '$year', type: '$type' },
                    total: { $sum: '$amount' },
                },
            },
            { $sort: { '_id.year': 1, '_id.month': 1 } },
        ]);
        res.json(trend);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET /api/expenses/:id
router.get('/:id', async (req, res) => {
    try {
        const expense = await Expense.findById(req.params.id);
        if (!expense) return res.status(404).json({ error: 'Not found' });
        res.json(expense);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST /api/expenses
router.post('/', async (req, res) => {
    try {
        const expense = new Expense(req.body);
        await expense.save();
        res.status(201).json(expense);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PUT /api/expenses/:id
router.put('/:id', async (req, res) => {
    try {
        const expense = await Expense.findByIdAndUpdate(
            req.params.id,
            req.body,
            { new: true, runValidators: true }
        );
        if (!expense) return res.status(404).json({ error: 'Not found' });

        // Re-derive month/year if date changed
        if (req.body.date) {
            const d = new Date(req.body.date);
            expense.month = d.getMonth() + 1;
            expense.year = d.getFullYear();
            await expense.save();
        }

        res.json(expense);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// DELETE /api/expenses/:id
router.delete('/:id', async (req, res) => {
    try {
        const expense = await Expense.findByIdAndDelete(req.params.id);
        if (!expense) return res.status(404).json({ error: 'Not found' });
        res.json({ message: 'Deleted successfully' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

module.exports = router;
