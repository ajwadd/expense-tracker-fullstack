const mongoose = require('mongoose');

const CategorySchema = new mongoose.Schema(
    {
        name: {
            type: String,
            required: true,
            unique: true,
            trim: true,
            lowercase: true,
        },
        label: {
            type: String,
            required: true,
        },
        icon: {
            type: String,
            default: 'ellipsis-horizontal',
        },
        color: {
            type: String,
            default: '#6B7280',
        },
        budget: {
            type: Number,
            default: 0,
        },
    },
    { timestamps: true }
);

module.exports = mongoose.model('Category', CategorySchema);
