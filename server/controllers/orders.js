const Order = require('../models/Order');
const Product = require('../models/Product');
const { v4: uuidv4 } = require('uuid');

// @desc    Create an order (initiated on "Buy Now")
// @route   POST /api/orders/create
// @access  Private
exports.createOrder = async (req, res) => {
    try {
        const { productId, amount, address } = req.body;

        const product = await Product.findById(productId).populate('seller', 'name');
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }
        if (product.isSold) {
            return res.status(400).json({ success: false, message: 'Product is already sold' });
        }
        if (product.isReserved) {
            return res.status(400).json({ success: false, message: 'Product is reserved (pending completion)' });
        }
        if (product.seller._id.toString() === req.user.id) {
            return res.status(400).json({ success: false, message: 'You cannot buy your own product' });
        }

        const finalAddress = address || req.user.address;
        if (!finalAddress) {
            return res.status(400).json({ success: false, message: 'Shipping address is required' });
        }

        const order = await Order.create({
            buyerId: req.user.id,
            sellerId: product.seller._id,
            productId: product._id,
            amount: amount || product.price,
            address: finalAddress,
            currency: 'INR',
            status: 'pending',
            paymentStatus: 'pending'
        });

        res.status(201).json({
            success: true,
            data: {
                orderId: order._id,
                amount: order.amount,
                address: order.address,
                product: {
                    title: product.title,
                    images: product.images,
                    category: product.category
                },
                seller: product.seller.name
            }
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Simulate payment for an order (mock payment)
// @route   POST /api/orders/:id/pay
// @access  Private
exports.processPayment = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id).populate('productId');

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }
        if (order.buyerId.toString() !== req.user.id) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }
        if (order.status !== 'accepted') {
            return res.status(400).json({ success: false, message: 'Order must be accepted by the seller before payment can be made' });
        }
        if (order.paymentStatus === 'paid') {
            return res.status(400).json({ success: false, message: 'Order already paid' });
        }

        // Generate fake transaction ID
        const transactionId = `TXN-${uuidv4().toUpperCase().slice(0, 12)}`;

        // Update order
        order.paymentStatus = 'paid';
        order.status = 'confirmed';
        order.transactionId = transactionId;
        await order.save();

        // Mark product as reserved (instead of sold)
        await Product.findByIdAndUpdate(order.productId._id, { isReserved: true });

        res.status(200).json({
            success: true,
            message: 'Payment successful',
            data: {
                orderId: order._id,
                transactionId,
                amount: order.amount,
                status: order.status,
                paymentStatus: order.paymentStatus
            }
        });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get order details
// @route   GET /api/orders/:id
// @access  Private
exports.getOrder = async (req, res) => {
    try {
        const order = await Order.findById(req.params.id)
            .populate('productId', 'title images price category')
            .populate('sellerId', 'name avatar')
            .populate('buyerId', 'name email');

        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        // Only buyer or seller can view
        if (order.buyerId._id.toString() !== req.user.id &&
            order.sellerId._id.toString() !== req.user.id &&
            req.user.role !== 'admin') {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        res.status(200).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get buyer's order history
// @route   GET /api/orders/my-orders
// @access  Private
exports.getMyOrders = async (req, res) => {
    try {
        const orders = await Order.find({ buyerId: req.user.id })
            .populate('productId', 'title images price category isSold')
            .populate('sellerId', 'name avatar')
            .sort('-createdAt');

        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get seller's incoming orders
// @route   GET /api/orders/seller-orders
// @access  Private
exports.getSellerOrders = async (req, res) => {
    try {
        const orders = await Order.find({ sellerId: req.user.id })
            .populate('productId', 'title images price category')
            .populate('buyerId', 'name avatar email contactNumber')
            .sort('-createdAt');

        res.status(200).json({ success: true, count: orders.length, data: orders });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Update order status (seller or buyer action)
// @route   PUT /api/orders/:id/status
// @access  Private
exports.updateOrderStatus = async (req, res) => {
    try {
        const { status, amount, address } = req.body;

        const order = await Order.findById(req.params.id);
        if (!order) {
            return res.status(404).json({ success: false, message: 'Order not found' });
        }

        const isSeller = order.sellerId.toString() === req.user.id;
        const isBuyer = order.buyerId.toString() === req.user.id;
        const isAdmin = req.user.role === 'admin';

        if (!isSeller && !isBuyer && !isAdmin) {
            return res.status(401).json({ success: false, message: 'Not authorized' });
        }

        // Allow address updates by the buyer
        if (address !== undefined) {
            if (!isBuyer && !isAdmin) {
                return res.status(401).json({ success: false, message: 'Only the buyer can update the shipping address' });
            }
            order.address = address;
        }

        if (status && status !== order.status) {
            const allowed = ['accepted', 'confirmed', 'cancelled', 'completed'];
            if (!allowed.includes(status)) {
                return res.status(400).json({ success: false, message: 'Invalid status' });
            }

            if (status === 'accepted') {
                if (!isSeller && !isAdmin) {
                    return res.status(401).json({ success: false, message: 'Only the seller can accept the purchase request' });
                }
                order.status = 'accepted';
            } else if (status === 'cancelled') {
                if (isSeller && !isAdmin && (order.paymentStatus === 'paid' || order.status === 'confirmed' || order.status === 'completed')) {
                    return res.status(400).json({ success: false, message: 'You cannot cancel the order after payment is completed' });
                }
                order.status = 'cancelled';
                // Cancel order, free the product reservation
                await Product.findByIdAndUpdate(order.productId, { isReserved: false, isSold: false });
            } else if (status === 'completed') {
                if (isSeller || isAdmin) {
                    order.sellerCompleted = true;
                }
                if (isBuyer || isAdmin) {
                    order.buyerCompleted = true;
                }

                // Only complete the order when both have confirmed
                if (order.sellerCompleted && order.buyerCompleted) {
                    order.status = 'completed';
                    await Product.findByIdAndUpdate(order.productId, { isSold: true, isReserved: false });
                }
            } else if (status === 'confirmed') {
                order.status = 'confirmed';
            }
        }

        // Allow amount updates by the seller when accepting/pending
        if (amount !== undefined) {
            if (!isSeller && !isAdmin) {
                return res.status(401).json({ success: false, message: 'Only the seller can update the price' });
            }
            order.amount = Number(amount);
        }

        await order.save();

        res.status(200).json({ success: true, data: order });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
