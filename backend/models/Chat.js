const mongoose = require('mongoose');

const chatSchema = new mongoose.Schema({
    
    participants: {
        type: [String],
        required: true
    },
    
    creator:{
        type: String,
        required: true
    },

    isGroupChat:{
        type: Boolean,
        default: false
    },
    group:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Group',
        default: null
    }

});

module.exports = mongoose.model('Chat', chatSchema);