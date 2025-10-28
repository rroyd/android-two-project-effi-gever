const mongoose = require('mongoose');

const commentSchema = new mongoose.Schema({
    userId: {
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    }
});

const postSchema = new mongoose.Schema({
    author: { // Author UID
        type: String,
        required: true
    },
    content: {
        type: String,
        required: true
    },
    timestamp: {
        type: Date,
        default: Date.now
    },
    group: {
        type: mongoose.Schema.Types.ObjectId, 
        ref:'Group',
        default: null
    },
    attachment:{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'File',
        default: null
    },
    likes: [{type: String}], // Array of UIDs
    comments: [commentSchema]
});

module.exports = mongoose.model('Post', postSchema);
console.log("Post model loaded");