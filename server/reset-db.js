require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Product = require('./models/Product');
const Chat = require('./models/Chat');
const Message = require('./models/Message');

async function resetDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...');

        await User.deleteMany({});
        console.log('All users deleted.');

        await Product.deleteMany({});
        console.log('All products deleted.');

        await Chat.deleteMany({});
        console.log('All chats deleted.');

        await Message.deleteMany({});
        console.log('All messages deleted.');

        console.log('Database wipe complete.');
    } catch (err) {
        console.error('Error wiping database:', err);
    } finally {
        await mongoose.disconnect();
        process.exit(0);
    }
}

resetDB();
