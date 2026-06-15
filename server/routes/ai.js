const express = require('express');
const {
    generateListing,
    recommendPrice,
    assistant,
    naturalSearch
} = require('../controllers/ai');
const { protect } = require('../middleware/auth');

const router = express.Router();

// AI features — generate listing and price rec require login; search/assistant are public
router.post('/generate-listing', protect, generateListing);
router.post('/recommend-price', protect, recommendPrice);
router.post('/assistant', assistant);
router.post('/search', naturalSearch);

module.exports = router;
