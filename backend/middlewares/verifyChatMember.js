const Chat = require('../models/Chat');

const verifyChatMember = async (req, res, next) => {
    const chatId = req.params.chatId;
    const userId = req.user.uid;
    console.log(`Attempting to verify if user: ${userId} is member of chat: ${chatId}... (middleware)`);
    try {
        const chat = await Chat.findById(chatId);
        if (!chat) return res.status(404).json({ message: 'Chat not found' });
        if (!chat.participants.includes(userId)) return res.status(403).json({ message: 'Unauthorized: You are not a member of this chat' });
        next();
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

module.exports = verifyChatMember;