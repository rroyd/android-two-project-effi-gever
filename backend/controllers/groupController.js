const Group = require("../models/Group");
const Chat = require("../models/Chat");
const Post = require('../models/Post');
const mongoose = require('mongoose');

// Get all of the groups available on the database, if userId is specified, get all groups with that user

exports.getAllGroups = async(req, res) => {
    try {
        console.log("");
        const userId = req.query.userId;
        const limit = req.query.limit || 20;
        userId
        ? console.log(`Attempting to retrieve all groups with user=${userId}..`)
        : console.log("Attempting to retrieve all groups..");
        console.log(`Limit: ${limit}`);

        const groups = userId
        ? await Group.find({members: userId}).populate('logo').limit(limit)
        : await Group.find().populate('logo').limit(limit);

        if (groups.length===0)
            return res.status(404).json({message:"No groups were found in database."});
        
        else
            return res.status(200).json({message:"Groups imported successfully.", groups:groups});


    }
    catch (err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }

}


//Finds a specific post by ID
//LATER: Allow querying by keywords, creation date, date, membercount...
exports.getGroupById = async (req, res) => {
    try {
        console.log(`Attempting to retrieve group: ${req.params.id}...`);
        const group = await Group.findById(req.params.id?? req.query.id);
        if (!group) //No group with given ID on database
            return res.status(404).json({ message: 'Group not found' });
        else
            res.status(200).json({ message: 'Group selected successfully', group });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};


exports.getGroupsByQuery = async(req, res) => {
    try {
        console.log(`Attempting to retrieve groups by query...`);
        const {keywordName, dateFrom, sortByMembers, sortByPosts} = req.query;
        const filter = {};
        if (!keywordName || keywordName.trim() === "") {
            return res.status(400).json({ message: "Keyword is required for search." });
        }
        filter.name = {$regex: keywordName, $options: 'i'};
        if (dateFrom) 
            filter.creationDate = {$gte: new Date(dateFrom)};
        const sortOptions = {};
        if (sortByMembers) sortOptions.membersCount = -1;
        if (sortByPosts) sortOptions.postsCount = -1;
        sortOptions.createionDate = -1;
        const groups = await Group.aggregate([
            { $match: filter },
            { $addFields: {
                membersCount: { $size: "$members" }
            }},
            { $lookup:
                {from:"posts", localField:"_id", foreignField:"group", as:"postsList"}
            },
            { $addFields: {
                postsCount: { $size: "$postsList" }
            }},

            { $sort: sortOptions },
            { $project: {postsList:0}}
        ]);
        
        await Post.populate(groups, {path:"chatId"});
        await Post.populate(groups, {path:"logo"});

        if (groups.length===0)
            return res.status(404).json({message:"No groups were found in database."});
        
        else
            return res.status(200).json({message:"Groups imported successfully.", groups:groups});
    }
    catch (err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}




//Create a new group and save on database
exports.createGroup = async (req, res) => {
    try {
        // Extract creator and name from the request body
        const { creator, name } = req.body; 
        console.log(`Attempting to create a new group... creator= ${creator} name=${name}`);
        const newGroup = new Group({ name, creator, members: [creator], admins: [creator] });
        const savedGroup = await newGroup.save();
        const chatId = new Chat({participants:[creator], creator, isGroupChat:true, group: savedGroup._id});
        await chatId.save();
        savedGroup.chatId = chatId._id;
        await savedGroup.save();
        console.log(`Chat id: ${savedGroup.chatId}`);
        if(savedGroup && savedGroup.chatId)
            res.status(201).json({ message: 'group created successfully', group: savedGroup });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};

exports.updateGroup = async (req, res) => {
    try {
        const id = req.params.id;
        const {name, logo, members, admins} = req.body;
        const updateFields = {};
        console.log(`Attempting to update group: ${id}...`);
        //Sometimes we don't want to update all the fields, so we only update the ones that are not null to avoid destroying data.
        if (admins) updateFields.admins = admins; 
        if (members) updateFields.members = members;
        if (name) updateFields.name = name;
        if (logo) updateFields.logo = logo;

        const updatedGroup = await Group.findByIdAndUpdate(id, {$set: updateFields}, {new: true});
        if (updatedGroup) 
            res.status(200).json({ message: 'Group updated successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
        
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}


exports.deleteGroup = async (req, res) => {
    try {
        const id=req.params.groupId; 
        console.log(`Attempting to delete group: ${id}...`);
        const group = await Group.findById(id);
        const deletedChat = await Chat.findByIdAndDelete(group.chatId);
        const deletedGroup = await Group.findByIdAndDelete(id);
        if (deletedGroup && deletedChat) 
            res.status(200).json({ message: 'Group deleted successfully' });
        else if (!deletedGroup) 
            res.status(404).json({ message: 'Group not found' });
        else 
            res.status(404).json({ message: 'Chat not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.inviteUser = async (req, res) => {
    try {
        const {groupId} = req.body;
        const invitedUser = req.params.id;
        console.log(`Attempting to invite user: ${invitedUser} to group: ${groupId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$addToSet: {members: invitedUser}}, {new: true}).populate('chatId');
        await Chat.findByIdAndUpdate(updatedGroup.chatId._id, {$addToSet: {participants: invitedUser}}, {new: true});

        if (updatedGroup) 
            res.status(200).json({ message: 'User invited successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.kickUser = async (req, res) => {
    try {
        const {groupId} = req.query;
        const kickedUser = req.params.id;
        console.log(`Attempting to kick user: ${kickedUser} from group: ${groupId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$pull: {members: kickedUser}}, {new: true});
        const updatedChat = await Chat.findByIdAndUpdate(updatedGroup.chatId, {$pull: {participants: kickedUser}}, {new: true});
        updatedGroup.chatId = updatedChat._id;
        await updatedGroup.save();
        if (updatedGroup) 
            res.status(200).json({ message: 'User kicked successfully ;)', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.joinGroup = async (req, res) => {
    try {
        const {groupId} = req.body;
        const userId = req.params.id;
        console.log(`Attempting to join group: ${groupId} by userId: ${userId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$push: {joinRequests: userId}}, {new: true});
        
        if (updatedGroup) 
            res.status(200).json({ message: 'Join request sent successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.leaveGroup = async (req, res) => {
    try {
        const {groupId} = req.query;
        const userId = req.params.id;
        console.log(`Attempting to leave group: ${groupId} by userId: ${userId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$pull: {members: userId}}, {new: true});
        const updatedChat = await Chat.findByIdAndUpdate(updatedGroup.chatId, {$pull: {participants: userId}}, {new: true});
        updatedGroup.chatId = updatedChat._id;
        await updatedGroup.save();
        if (updatedGroup) 
            res.status(200).json({ message: 'User left successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.acceptJoinRequest = async (req, res) => {
    try {
        const {groupId} = req.body;
        const userId = req.params.id;
        console.log(`Attempting to accept join request of user: ${userId} in group: ${groupId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$pull: {joinRequests: userId}, $push: {members: userId}}, {new: true});
        const updatedChat = await Chat.findByIdAndUpdate(updatedGroup.chatId, {$addToSet: {participants: userId}}, {new: true});
        updatedGroup.chatId = updatedChat._id;
        await updatedGroup.save();
        if (updatedGroup) 
            res.status(200).json({ message: 'Join request accepted successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.declineJoinRequest = async (req, res) => {
    try {
        const {groupId} = req.body;
        const userId = req.params.id;
        console.log(`Attempting to deny join request of user: ${userId} in group: ${groupId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, {$addToSet: {joinRequests: userId}}, {new: true});
        if (updatedGroup) 
            res.status(200).json({ message: 'Join request denied successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}


exports.promoteUser = async (req, res) => {
    try {
        const {groupId} = req.body;
        const userId = req.params.id;
        console.log(`Attempting to promote user: ${userId} in group: ${groupId}...`);
        const updatedGroup = await Group.findByIdAndUpdate(groupId, { $addToSet: {admins: userId}}, {new: true});
        if (updatedGroup) 
            res.status(200).json({ message: 'User promoted successfully', group: updatedGroup });
        else 
            res.status(404).json({ message: 'Group not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.getGroupPosts = async (req, res) => {
    try {
        const groupId = req.params.id;
        const limit = req.query.limit;
        console.log(`Attempting to retrieve posts from group: ${groupId}...`);
        console.log(`Limit: ${limit}`);
        const groupObjID = new mongoose.Types.ObjectId(groupId);
        const retrievedPosts = await Post.find({group: groupObjID}).sort({timestamp: -1}).limit(limit);
        if (retrievedPosts.length>0) 
            res.status(200).json({ message: 'Posts imported successfully', posts: retrievedPosts});
        else 
            res.status(404).json({ message: 'Posts not found'   });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}