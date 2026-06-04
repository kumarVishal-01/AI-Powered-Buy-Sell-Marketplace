const User = require('../models/User');
const Message = require('../models/Message');
const Chat = require('../models/Chat');

module.exports = (io) => {
    io.on('connection', (socket) => {
        console.log('New client connected:', socket.id);

        socket.on('join', async (userId) => {
            socket.join(userId);
            await User.findByIdAndUpdate(userId, { onlineStatus: true });
            socket.broadcast.emit('user-online', userId);
            console.log(`User ${userId} joined and is online`);
        });

        socket.on('send-message', async (data) => {
            const { sender, receiver, message, chatId, productId, image } = data;

            try {
                let currentChatId = chatId;

                // If no chatId, find or create one
                if (!currentChatId) {
                    let chat = await Chat.findOne({
                        participants: { $all: [sender, receiver] }
                    });

                    if (!chat) {
                        chat = await Chat.create({
                            participants: [sender, receiver]
                        });
                    }
                    currentChatId = chat._id;
                }

                const newMessage = await Message.create({
                    chat: currentChatId,
                    sender,
                    receiver,
                    message,
                    productId,
                    image
                });

                await Chat.findByIdAndUpdate(currentChatId, {
                    lastMessage: newMessage._id
                });

                const messageData = await Message.findById(newMessage._id)
                    .populate('sender', 'name avatar')
                    .populate('receiver', 'name avatar');

                // Send to both sender and receiver rooms
                io.to(sender).emit('receive-message', messageData);
                io.to(receiver).emit('receive-message', messageData);
                
                // Also send a notification to receiver
                io.to(receiver).emit('notification', {
                    type: 'new-message',
                    from: sender,
                    chatId: currentChatId
                });

            } catch (err) {
                console.error('Socket error:', err);
            }
        });

        socket.on('typing', (data) => {
            const { receiver, chatId } = data;
            io.to(receiver).emit('display-typing', { chatId });
        });

        socket.on('disconnect', async () => {
            // Note: This is tricky because we don't have the userId here easily 
            // without storing it in a map or using socket.userId
            console.log('Client disconnected');
        });

        socket.on('user-offline', async (userId) => {
            await User.findByIdAndUpdate(userId, { 
                onlineStatus: false,
                lastSeen: Date.now()
            });
            socket.broadcast.emit('user-offline', userId);
        });
    });
};
