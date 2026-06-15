const express = require('express');
const {
    createOrder,
    processPayment,
    getOrder,
    getMyOrders,
    getSellerOrders,
    updateOrderStatus
} = require('../controllers/orders');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.post('/create', protect, createOrder);
router.post('/:id/pay', protect, processPayment);
router.get('/my-orders', protect, getMyOrders);
router.get('/seller-orders', protect, getSellerOrders);
router.get('/:id', protect, getOrder);
router.put('/:id/status', protect, updateOrderStatus);

module.exports = router;
