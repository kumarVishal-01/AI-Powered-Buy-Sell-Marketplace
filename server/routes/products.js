const express = require('express');
const {
    getProducts,
    getProduct,
    createProduct,
    updateProduct,
    deleteProduct,
    getMyProducts,
    getProductsSimilarToPreviousPurchases,
    getSimilarProducts,
    getAIPicks
} = require('../controllers/products');

const { protect, authorize, optionalProtect } = require('../middleware/auth');
const upload = require('../middleware/upload');

const router = express.Router();

router.get('/', getProducts);
router.get('/recommendations/previous-purchases', protect, getProductsSimilarToPreviousPurchases);
router.get('/recommendations/ai-picks', optionalProtect, getAIPicks);
router.get('/:id/similar', getSimilarProducts);
router.get('/:id', getProduct);
router.post('/', protect, upload.array('images', 5), createProduct);
router.put('/:id', protect, updateProduct);
router.delete('/:id', protect, deleteProduct);
router.get('/user/me', protect, getMyProducts);

module.exports = router;
