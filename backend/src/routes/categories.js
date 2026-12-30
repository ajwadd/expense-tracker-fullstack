const express = require('express');
const router = express.Router();
const Category = require('../models/Category');

const DEFAULT_CATEGORIES = [
    { name: 'food', label: 'Food & Drinks', icon: 'fast-food', color: '#f97316' },
    { name: 'gasoline', label: 'Gasoline', icon: 'car', color: '#eab308' },
    { name: 'rent', label: 'Rent', icon: 'home', color: '#3b82f6' },
    { name: 'internet', label: 'Internet', icon: 'wifi', color: '#8b5cf6' },
    { name: 'transport', label: 'Transport', icon: 'bus', color: '#06b6d4' },
    { name: 'health', label: 'Health', icon: 'medical', color: '#ef4444' },
    { name: 'entertainment', label: 'Entertainment', icon: 'game-controller', color: '#ec4899' },
    { name: 'shopping', label: 'Shopping', icon: 'cart', color: '#14b8a6' },
    { name: 'education', label: 'Education', icon: 'school', color: '#f59e0b' },
    { name: 'bonus', label: 'Bonus', icon: 'gift', color: '#22c55e' },
    { name: 'salary', label: 'Salary', icon: 'cash', color: '#10b981' },
    { name: 'other', label: 'Other', icon: 'ellipsis-horizontal', color: '#6b7280' },
];

// Seed default categories if none exist
router.get('/seed', async (req, res) => {
    try {
        const count = await Category.countDocuments();
        if (count === 0) {
            await Category.insertMany(DEFAULT_CATEGORIES);
            return res.json({ message: 'Default categories seeded' });
        }
        res.json({ message: 'Categories already exist' });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// GET all categories
router.get('/', async (req, res) => {
    try {
        let cats = await Category.find().sort({ name: 1 });
        if (cats.length === 0) {
            cats = await Category.insertMany(DEFAULT_CATEGORIES);
        }
        res.json(cats);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// POST create
router.post('/', async (req, res) => {
    try {
        const cat = new Category(req.body);
        await cat.save();
        res.status(201).json(cat);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

// PUT update budget
router.put('/:id', async (req, res) => {
    try {
        const cat = await Category.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
        });
        if (!cat) return res.status(404).json({ error: 'Not found' });
        res.json(cat);
    } catch (err) {
        res.status(400).json({ error: err.message });
    }
});

module.exports = router;
