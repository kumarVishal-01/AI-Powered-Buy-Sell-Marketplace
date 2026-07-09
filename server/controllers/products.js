const Product = require('../models/Product');
const Order = require('../models/Order');
const aiService = require('../services/aiService');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const {
            search, category, minPrice, maxPrice,
            sort, page = 1, limit = 10, brand, condition
        } = req.query;

        const query = { isSold: false };

        if (search) {
            query.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } }
            ];
        }
        if (category) query.category = category;
        if (brand) query.brand = { $regex: brand, $options: 'i' };
        if (condition) query.condition = condition;

        if (minPrice || maxPrice) {
            query.price = {};
            if (minPrice) query.price.$gte = Number(minPrice);
            if (maxPrice) query.price.$lte = Number(maxPrice);
        }

        const skip = (page - 1) * limit;

        let result = Product.find(query).populate('seller', 'name avatar contactNumber');

        if (sort) {
            const sortBy = sort.split(',').join(' ');
            result = result.sort(sortBy);
        } else {
            result = result.sort('-createdAt');
        }

        const products = await result.skip(skip).limit(Number(limit));
        const total = await Product.countDocuments(query);

        res.status(200).json({
            success: true,
            count: products.length,
            pagination: {
                total,
                pages: Math.ceil(total / limit),
                currentPage: Number(page)
            },
            data: products
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get single product
// @route   GET /api/products/:id
// @access  Public
exports.getProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id)
            .populate('seller', 'name avatar email contactNumber');

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        res.status(200).json({ success: true, data: product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Create new product
// @route   POST /api/products
// @access  Private
exports.createProduct = async (req, res) => {
    try {
        req.body.seller = req.user.id;

        if (req.files) {
            req.body.images = req.files.map(file => {
                if (file.path.startsWith('http://') || file.path.startsWith('https://')) {
                    return file.path;
                }
                const baseUrl = `${req.protocol}://${req.get('host')}`;
                const relativePath = file.path.replace(/\\/g, '/');
                return `${baseUrl}/${relativePath}`;
            });
        }

        if (req.body.aiTags && typeof req.body.aiTags === 'string') {
            try {
                req.body.aiTags = JSON.parse(req.body.aiTags);
            } catch (err) {
                // Leave as is if parsing fails
            }
        }

        // Create product first
        const product = await Product.create(req.body);

        // Run AI fraud detection asynchronously (don't block the response)
        (async () => {
            try {
                const fraudResult = await aiService.detectFraud(
                    product.title,
                    product.description,
                    product.price,
                    product.category
                );
                await Product.findByIdAndUpdate(product._id, {
                    fraudScore: fraudResult.score,
                    fraudLevel: fraudResult.level,
                    fraudReasons: fraudResult.reasons
                });
            } catch (fraudErr) {
                console.error('Fraud detection failed silently:', fraudErr.message);
            }
        })();

        res.status(201).json({ success: true, data: product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private
exports.updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to update this product' });
        }

        if (req.body.aiTags && typeof req.body.aiTags === 'string') {
            try {
                req.body.aiTags = JSON.parse(req.body.aiTags);
            } catch (err) {
                // Leave as is if parsing fails
            }
        }

        product = await Product.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true
        });

        res.status(200).json({ success: true, data: product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Delete product
// @route   DELETE /api/products/:id
// @access  Private
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to delete this product' });
        }

        await product.deleteOne();

        res.status(200).json({ success: true, data: {} });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get my products
// @route   GET /api/products/user/me
// @access  Private
exports.getMyProducts = async (req, res) => {
    try {
        const products = await Product.find({ seller: req.user.id }).sort('-createdAt');

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get products similar to the user's previous purchases
// @route   GET /api/products/recommendations/previous-purchases
// @access  Private
exports.getProductsSimilarToPreviousPurchases = async (req, res) => {
    try {
        // Find paid orders by this user
        const orders = await Order.find({
            buyerId: req.user.id,
            paymentStatus: 'paid'
        }).populate('productId');

        if (!orders || orders.length === 0) {
            return res.status(200).json({ success: true, count: 0, data: [] });
        }

        const purchasedProductIds = orders.map(o => o.productId?._id?.toString()).filter(Boolean);
        const categories = orders.map(o => o.productId?.category).filter(Boolean);
        const brands = orders.map(o => o.productId?.brand).filter(Boolean);

        // Find available products in same categories or brands, excluding own listings and already purchased products
        const query = {
            isSold: { $ne: true },
            isReserved: { $ne: true },
            seller: { $ne: req.user.id },
            _id: { $nin: purchasedProductIds },
            $or: [
                { category: { $in: categories } },
                { brand: { $in: brands } }
            ]
        };

        const products = await Product.find(query)
            .populate('seller', 'name avatar')
            .limit(8);

        res.status(200).json({ success: true, count: products.length, data: products });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get similar products (based on category, brand, condition, price)
// @route   GET /api/products/:id/similar
// @access  Public
exports.getSimilarProducts = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Fetch up to 30 active products in the same category or brand as candidate recommendations
        const candidates = await Product.find({
            isSold: { $ne: true },
            isReserved: { $ne: true },
            _id: { $ne: product._id }
        }).populate('seller', 'name avatar');

        // Score similarity
        const scored = candidates.map(c => {
            let score = 0;
            if (c.category === product.category) score += 5;
            if (c.brand && product.brand && c.brand.toLowerCase() === product.brand.toLowerCase()) score += 3;
            if (c.condition === product.condition) score += 2;
            
            // Price proximity score (up to 5 points)
            const priceDiffRatio = Math.abs(c.price - product.price) / product.price;
            const priceScore = Math.max(0, 5 * (1 - priceDiffRatio));
            score += priceScore;

            return { product: c, score };
        });

        // Sort descending by score
        scored.sort((a, b) => b.score - a.score);

        // Take top 4
        const similarProducts = scored.slice(0, 4).map(item => item.product);

        res.status(200).json({ success: true, count: similarProducts.length, data: similarProducts });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// Simple cache for AI Picks: { key: { data, timestamp } }
const aiPicksCache = {};
const CACHE_DURATION_MS = 10 * 60 * 1000; // 10 minutes

// @desc    Get top 5 AI picks (personalized if logged in)
// @route   GET /api/products/recommendations/ai-picks
// @access  Public (optional Auth)
exports.getAIPicks = async (req, res) => {
    try {
        const cacheKey = req.user ? `user_${req.user.id}` : 'guest';
        const cached = aiPicksCache[cacheKey];
        if (cached && (Date.now() - cached.timestamp < CACHE_DURATION_MS)) {
            return res.status(200).json({ success: true, data: cached.data });
        }

        // Get all available products
        const products = await Product.find({ isSold: { $ne: true }, isReserved: { $ne: true } }).populate('seller', 'name avatar');
        if (products.length === 0) {
            return res.status(200).json({ success: true, data: [] });
        }

        // Gather user context if logged in
        let userContext = null;
        if (req.user) {
            // Find past purchases to build context
            const orders = await Order.find({
                buyerId: req.user.id,
                paymentStatus: 'paid'
            }).populate('productId');
            
            const purchasedCategories = [...new Set(orders.map(o => o.productId?.category).filter(Boolean))];
            const purchasedBrands = [...new Set(orders.map(o => o.productId?.brand).filter(Boolean))];

            userContext = {
                name: req.user.name,
                purchasedCategories,
                purchasedBrands
            };
        }

        // Call Gemini to select top 5 products and write explanations
        const recommendations = await aiService.generateAIPicks(products, userContext);

        // Map recommendations back to actual product documents
        const mappedProducts = recommendations.map(rec => {
            const prod = products.find(p => p._id.toString() === rec.id);
            if (prod) {
                // Return plain object with reasoning attached
                const prodObj = prod.toObject();
                prodObj.whySuitable = rec.whySuitable;
                return prodObj;
            }
            return null;
        }).filter(Boolean);

        // If mapping failed or returned empty, fallback to first 5 products
        const finalPicks = mappedProducts.length > 0 ? mappedProducts : products.slice(0, 5).map(p => {
            const obj = p.toObject();
            obj.whySuitable = `Excellent product from category ${p.category} showing quality performance.`;
            return obj;
        });

        // Save to cache
        aiPicksCache[cacheKey] = {
            data: finalPicks,
            timestamp: Date.now()
        };

        res.status(200).json({ success: true, data: finalPicks });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
