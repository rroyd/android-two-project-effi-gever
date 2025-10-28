const mongoose = require('mongoose');


const groupSchema = new mongoose.Schema({
    
    name: {
        type: String,
        required: true
    },
    
    creator:{
        type: String,
        required: true
    },

    members:{
        type: [String],
        required: true,
    },

    admins:{
        type: [String],
        required: true,
    },

    joinRequests:{
        type: [String],
        default: [],
    },

    chatId:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Chat',
    },

    logo:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
        default: null
    },

    creationDate:{
        type: Date,
        default: Date.now()
    }

});

module.exports = mongoose.model('Group', groupSchema);