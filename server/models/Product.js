const mongoose = require('mongoose');

const productSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Please add a title'],
        trim: true
    },
    description: {
        type: String,
        required: [true, 'Please add a description']
    },
    price: {
        type: Number,
        required: [true, 'Please add a price']
    },
    images: {
        type: [String],
        required: [true, 'Please add at least one image']
    },
    category: {
        type: String,
        required: [true, 'Please add a category'],
        enum: ['Electronics', 'Furniture', 'Clothing', 'Books', 'Sports', 'Vehicles', 'Others']
    },
    seller: {
        type: mongoose.Schema.ObjectId,
        ref: 'User',
        required: true
    },
    condition: {
        type: String,
        enum: ['New', 'Used - Like New', 'Used - Good', 'Used - Fair'],
        required: true
    },
    location: {
        type: String,
        required: true
    },
    brand: {
        type: String,
        default: ''
    },
    reviews: [{
        user: {
            type: mongoose.Schema.ObjectId,
            ref: 'User'
        },
        rating: Number,
        comment: String,
        createdAt: {
            type: Date,
            default: Date.now
        }
    }],
    isSold: {
        type: Boolean,
        default: false
    },
    isReserved: {
        type: Boolean,
        default: false
    },
    // AI-generated listing fields
    aiGenerated: {
        type: Boolean,
        default: false
    },
    aiTitle: {
        type: String,
        default: ''
    },
    aiDescription: {
        type: String,
        default: ''
    },
    aiTags: {
        type: [String],
        default: []
    },
    // AI Price recommendation fields
    suggestedPriceMin: {
        type: Number,
        default: null
    },
    suggestedPriceMax: {
        type: Number,
        default: null
    },
    suggestedPriceReasoning: {
        type: String,
        default: ''
    },
    // AI Fraud detection fields
    fraudScore: {
        type: Number,
        default: 0,
        min: 0,
        max: 100
    },
    fraudLevel: {
        type: String,
        enum: ['Low', 'Medium', 'High'],
        default: 'Low'
    },
    fraudReasons: {
        type: [String],
        default: []
    }
}, {
    timestamps: true
});

// Text index for search
productSchema.index({ title: 'text', description: 'text', brand: 'text' });

module.exports = mongoose.model('Product', productSchema);
