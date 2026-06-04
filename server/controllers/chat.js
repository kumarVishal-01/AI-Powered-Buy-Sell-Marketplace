const Chat = require('../models/Chat');
const Message = require('../models/Message');

// @desc    Get all chats for a user
// @route   GET /api/chat
// @access  Private
exports.getChats = async (req, res) => {
    try {
        const chats = await Chat.find({
            participants: { $in: [req.user.id] }
        })
        .populate('participants', 'name avatar onlineStatus')
        .populate('lastMessage')
        .sort('-updatedAt');

        res.status(200).json({ success: true, data: chats });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Get messages for a chat
// @route   GET /api/chat/:chatId/messages
// @access  Private
exports.getMessages = async (req, res) => {
    try {
        const messages = await Message.find({ chat: req.params.chatId })
            .populate('sender', 'name avatar')
            .sort('createdAt');

        res.status(200).json({ success: true, data: messages });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};

// @desc    Create or get a chat between users
// @route   POST /api/chat
// @access  Private
exports.createChat = async (req, res) => {
    try {
        const { receiverId } = req.body;

        if (!receiverId) {
            return res.status(400).json({ success: false, message: 'Please provide receiverId' });
        }

        let chat = await Chat.findOne({
            participants: { $all: [req.user.id, receiverId] }
        }).populate('participants', 'name avatar onlineStatus');

        if (!chat) {
            chat = await Chat.create({
                participants: [req.user.id, receiverId]
            });
            chat = await Chat.findById(chat._id).populate('participants', 'name avatar onlineStatus');
        }

        res.status(200).json({ success: true, data: chat });
    } catch (err) {
        res.status(400).json({ success: false, message: err.message });
    }
};
