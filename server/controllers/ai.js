const Product = require('../models/Product');
const aiService = require('../services/aiService');

// Helper to construct DB query based on extracted AI filters
function buildDbQuery(filters, useCategory = true) {
    const dbQuery = { isSold: false };
    const conditions = [];

    if (useCategory && filters.category) {
        conditions.push({ category: filters.category });
    }
    if (filters.brand) {
        conditions.push({
            $or: [
                { brand: { $regex: filters.brand, $options: 'i' } },
                { title: { $regex: filters.brand, $options: 'i' } }
            ]
        });
    }
    if (filters.keyword) {
        conditions.push({
            $or: [
                { title: { $regex: filters.keyword, $options: 'i' } },
                { description: { $regex: filters.keyword, $options: 'i' } }
            ]
        });
    }
    if (filters.condition) {
        conditions.push({ condition: filters.condition });
    }
    if (filters.maxPrice || filters.minPrice) {
        const priceQuery = {};
        if (filters.maxPrice) priceQuery.$lte = filters.maxPrice;
        if (filters.minPrice) priceQuery.$gte = filters.minPrice;
        conditions.push({ price: priceQuery });
    }

    if (conditions.length > 0) {
        dbQuery.$and = conditions;
    }
    return dbQuery;
}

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
        const { query, history } = req.body;
        if (!query) {
            return res.status(400).json({ success: false, message: 'Query is required' });
        }

        // 1. Extract filters from query & history
        const filters = await aiService.extractAssistantFilters(query, history);

        // 2. Build MongoDB query
        let dbQuery = buildDbQuery(filters, true);
        let products = await Product.find(dbQuery)
            .populate('seller', 'name avatar')
            .sort('-createdAt')
            .limit(12);

        // Fallback: If no products match and category was specified alongside search terms, try without category constraint
        if (products.length === 0 && filters.category && (filters.brand || filters.keyword)) {
            dbQuery = buildDbQuery(filters, false);
            products = await Product.find(dbQuery)
                .populate('seller', 'name avatar')
                .sort('-createdAt')
                .limit(12);
        }

        // 3. Generate response with products
        const reply = await aiService.generateAssistantResponse(query, history, products);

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
        let dbQuery = buildDbQuery(filters, true);
        let products = await Product.find(dbQuery)
            .populate('seller', 'name avatar')
            .sort('-createdAt')
            .limit(20);

        // Fallback: If no products match and category was specified alongside search terms, try without category constraint
        if (products.length === 0 && filters.category && (filters.brand || filters.keyword)) {
            dbQuery = buildDbQuery(filters, false);
            products = await Product.find(dbQuery)
                .populate('seller', 'name avatar')
                .sort('-createdAt')
                .limit(20);
        }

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
