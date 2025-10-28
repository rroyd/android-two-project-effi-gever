const mongoose = require('mongoose');

const fileSchema = new mongoose.Schema({
    
    type:{
        type: String,
        required: true
    },
    path:{
        type: String,
        required: true
    },
    createdAt: {
        type: Date,
        required:true
    }

});

module.exports = mongoose.model('File', fileSchema);