const Post = require('../models/Post');
const Message = require('../models/Message');
const mongoose = require('mongoose');

const MONTH_NAMES = [
    "January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"
];

exports.monthlyPosts = async (req ,res) =>{

    console.log("Attempting to retrieve monthly posts...");

    try{
        const groupId = new mongoose.Types.ObjectId(req.params.groupId);
        const toyear = new Date().getFullYear();
        console.log(`groupId: ${groupId}`);
        const results = await Post.aggregate([
            {$match: {group: groupId}},
            {$project: {month:{$month:"$timestamp"}}},
            {$group: {_id: {month: "$month"}, count: {$sum: 1}}},
            {$sort: {_id: 1}}
        ]);

        if(results.length === 0 || !results) {
            console.log("Posts not found" , results);
            return res.status(404).json({message: "Posts not found"});
        }

        const formatted = results.map(result => {
            const monthName = MONTH_NAMES[result._id.month - 1];
            const label = `${monthName}`;
            return { label, count: result.count };
        });

        console.log(formatted);
        res.status(200).json({message: "Posts retrieved successfully", data: formatted});
        
    }
    catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}


exports.monthlyMessages = async (req ,res) =>{

    console.log("Attempting to retrieve monthly messages...");

    try{
        const groupId = new mongoose.Types.ObjectId(req.params.groupId);
        const toyear = new Date().getFullYear();
        const results = await Message.aggregate([
            {$lookup:{from:"chats", localField:"chat", foreignField:"_id", as:"chatObject"}},
            {$unwind:"$chatObject"},
            {$match: {"chatObject.group": groupId}},
            {$project: {month:{$month:"$timestamp"}}},
            {$group: {_id: {month: "$month"}, count: {$sum: 1}}},
            {$sort: {_id: 1}}
        ]);

        if(results.length === 0 || !results){
            console.log("Messages not found" , results);
            return res.status(404).json({message: "Messages not found"});
        } 

        const formatted = results.map(result => {
            const monthName = MONTH_NAMES[result._id.month - 1];
            const label = `${monthName}`;
            return { label, count: result.count };
        });

        console.log(formatted);
        res.status(200).json({message: "Messages retrieved successfully", data: formatted});
        
    }
    catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}