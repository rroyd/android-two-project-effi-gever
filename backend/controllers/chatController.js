const Chat = require('../models/Chat');
const Message = require('../models/Message');
const Group = require('../models/Group');


exports.getChats = async (req, res) => {
    try{
        const userId = req.query.userId;
        const limit = req.query.limit;
        const chats = await Chat.find({participants: userId}).limit(limit).populate('group');
        if(chats.length > 0)
            return res.status(200).json({message:"Chats imported successfully.", chats});
        else
            return res.status(404).json({message:"No chats were found in database."});
    }catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}


exports.getMessages = async (req, res) => {
    try{
        const chatId = req.params.chatId;
        const limit = req.query?.limit;
        console.log(`Attempting to retrieve messages from chat: ${chatId}...`);
        const messages = await Message.find({chat: chatId}).limit(limit??100);
        if(messages.length > 0)
            return res.status(200).json({message:"Messages imported successfully.", messages});
        else
            return res.status(404).json({message:"No messages were found in database."});
    }catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.sendMessage = async(req, res) => {
    try{
        console.log("Attempting to send message...");
        const {content, author, receiver} = req.body;
        console.log("content: ", content, "author: ", author, "reciever: ", receiver);
        const newChat = new Chat({creator: author, participants: [author, receiver]});
        await newChat.save();
        const newMessage = new Message({content, author, chat: newChat._id});
        await newMessage.save();
        return res.status(201).json({message:"Message sent successfully.", chat:newChat});
    }
    catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}
