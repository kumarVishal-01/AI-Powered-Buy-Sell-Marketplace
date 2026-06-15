const Product = require('../models/Product');
const aiService = require('../services/aiService');

// @desc    Generate AI listing from condition + notes
// @route   POST /api/ai/generate-listing
// @access  Private
exports.generateListing = async (req, res) => {
    try {
        const { condition, notes, category } = req.body;

        if (!condition) {
            return res.status(400).json({ success: false, message: 'Condition is required' });
        }

        const result = await aiService.generateListing(condition, notes, category);

        res.status(200).json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get AI price recommendation
// @route   POST /api/ai/recommend-price
// @access  Private
exports.recommendPrice = async (req, res) => {
    try {
        const { category, brand, ageMonths, condition } = req.body;

        if (!category || !condition) {
            return res.status(400).json({ success: false, message: 'Category and condition are required' });
        }

        const result = await aiService.recommendPrice(category, brand, ageMonths || 0, condition);

        res.status(200).json({ success: true, data: result });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    AI Buyer Assistant — natural language product search with conversation
// @route   POST /api/ai/assistant
// @access  Public
exports.assistant = async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ success: false, message: 'Query is required' });
        }

        // Extract filters from query
        const { filters, reply } = await aiService.runAssistant(query);

        // Build MongoDB query
        const dbQuery = { isSold: false };

        if (filters.category) dbQuery.category = filters.category;
        if (filters.brand) dbQuery.brand = { $regex: filters.brand, $options: 'i' };
        if (filters.keyword) {
            dbQuery.$or = [
                { title: { $regex: filters.keyword, $options: 'i' } },
                { description: { $regex: filters.keyword, $options: 'i' } }
            ];
        }
        if (filters.condition) dbQuery.condition = filters.condition;
        if (filters.maxPrice || filters.minPrice) {
            dbQuery.price = {};
            if (filters.maxPrice) dbQuery.price.$lte = filters.maxPrice;
            if (filters.minPrice) dbQuery.price.$gte = filters.minPrice;
        }

        const products = await Product.find(dbQuery)
            .populate('seller', 'name avatar')
            .sort('-createdAt')
            .limit(12);

        res.status(200).json({
            success: true,
            reply,
            filters,
            count: products.length,
            data: products
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Natural language search — extract filters + return results
// @route   POST /api/ai/search
// @access  Public
exports.naturalSearch = async (req, res) => {
    try {
        const { query } = req.body;
        if (!query) {
            return res.status(400).json({ success: false, message: 'Query is required' });
        }

        // Extract structured filters
        const filters = await aiService.extractSearchFilters(query);

        // Build MongoDB query
        const dbQuery = { isSold: false };

        if (filters.category) dbQuery.category = filters.category;
        if (filters.brand) dbQuery.brand = { $regex: filters.brand, $options: 'i' };
        if (filters.keyword) {
            dbQuery.$or = [
                { title: { $regex: filters.keyword, $options: 'i' } },
                { description: { $regex: filters.keyword, $options: 'i' } }
            ];
        }
        if (filters.condition) dbQuery.condition = filters.condition;
        if (filters.maxPrice || filters.minPrice) {
            dbQuery.price = {};
            if (filters.maxPrice) dbQuery.price.$lte = filters.maxPrice;
            if (filters.minPrice) dbQuery.price.$gte = filters.minPrice;
        }

        const products = await Product.find(dbQuery)
            .populate('seller', 'name avatar')
            .sort('-createdAt')
            .limit(20);

        res.status(200).json({
            success: true,
            filters,
            count: products.length,
            data: products
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
