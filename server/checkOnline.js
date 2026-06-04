require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

async function checkOnlineUsers() {
    try {
        // Connect to MongoDB using the URI from .env
        await mongoose.connect(process.env.MONGO_URI);
        console.log('Connected to MongoDB...\n');

        // Fetch users who are online
        const onlineUsers = await User.find({ onlineStatus: true }).select('name email role');
        
        console.log(`=== Currently Online Users: ${onlineUsers.length} ===`);
        onlineUsers.forEach((user, index) => {
            console.log(`${index + 1}. ${user.name} (${user.email}) - Role: ${user.role}`);
        });
        
    } catch (err) {
        console.error('Error fetching online users:', err);
    } finally {
        // Close the database connection
        await mongoose.disconnect();
        process.exit(0);
    }
}

checkOnlineUsers();
