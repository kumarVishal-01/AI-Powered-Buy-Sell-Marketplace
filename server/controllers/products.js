const Product = require('../models/Product');

// @desc    Get all products
// @route   GET /api/products
// @access  Public
exports.getProducts = async (req, res) => {
    try {
        const { search, category, minPrice, maxPrice, sort, page = 1, limit = 10 } = req.query;

        const query = { isSold: false };

        if (search) {
            query.title = { $regex: search, $options: 'i' };
        }

        if (category) {
            query.category = category;
        }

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
        const product = await Product.findById(req.params.id).populate('seller', 'name avatar email contactNumber');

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
// @access  Private (Seller/Admin)
exports.createProduct = async (req, res) => {
    try {
        req.body.seller = req.user.id;
        
        if (req.files) {
            req.body.images = req.files.map(file => {
                // If it is a Cloudinary upload, file.path is already the absolute URL
                if (file.path.startsWith('http://') || file.path.startsWith('https://')) {
                    return file.path;
                }
                const baseUrl = `${req.protocol}://${req.get('host')}`;
                // Convert Windows backslashes to forward slashes for URLs
                const relativePath = file.path.replace(/\\/g, '/');
                return `${baseUrl}/${relativePath}`;
            });
        }

        const product = await Product.create(req.body);

        res.status(201).json({ success: true, data: product });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update product
// @route   PUT /api/products/:id
// @access  Private (Seller/Admin)
exports.updateProduct = async (req, res) => {
    try {
        let product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Make sure user is product owner
        if (product.seller.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized to update this product' });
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
// @access  Private (Seller/Admin)
exports.deleteProduct = async (req, res) => {
    try {
        const product = await Product.findById(req.params.id);

        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        // Make sure user is product owner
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
        const products = await Product.find({ seller: req.user.id });

        res.status(200).json({
            success: true,
            count: products.length,
            data: products
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
