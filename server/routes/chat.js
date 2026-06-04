const express = require('express');
const {
    getChats,
    getMessages,
    createChat
} = require('../controllers/chat');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.get('/', getChats);
router.post('/', createChat);
router.get('/:chatId/messages', getMessages);

module.exports = router;
