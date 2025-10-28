const Post = require('../models/Post');
const Group = require('../models/Group');
const mongoose = require('mongoose');

// Get all of the posts available on the database, if userId is specified, get all posts from that user
exports.getAllPosts = async (req, res) => { 
    try {
        const userId = req.query.userId;
        const limit = req.query.limit; // This will always be specified as we never pull the entire collection at once.
        userId
        ? console.log(`Attempting to retrieve all posts by ${userId}`)
        : console.log("Attempting to retrieve all posts...");
        console.log(`Limit: ${limit}`);
        const posts = userId // if userId is specified
            ? await Post.find({ author: userId }).sort({ timestamp: -1 }).limit(limit)  // Sort by timestamp in descending order
            : await Post.find().sort({ timestamp: -1 }).limit(limit);
        if(posts.length === 0) //No posts on the database
            return res.status(404).json({ message: 'Posts not found' });
        else
            res.status(200).json({ message: 'Posts imported successfully', posts });
    } catch (err) {
        console.log(err);   
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};

//Finds a specific post by ID
//LATER: Allow querying by keywords, creation date, likecount, commentcount...
exports.getPostById = async (req, res) => {
    try {
        const postId = req.params.id;
        if(postId){
            console.log(`Attempting to retrieve post: ${postId}...`);
            const post = await Post.findById(postId);
            if (!post) //No post with given ID on database
                return res.status(404).json({ message: 'Post not found' });
            else
                return res.status(200).json({ message: 'Post selected successfully', post });
        }
  
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};

exports.getPostsByQuery = async (req, res) => {
    try{
        const {dateFrom, dateTo, keywordContent, sortByLikes, sortByComments} = req.query;
        console.log(`Attempting to retrieve posts...`);
        let postsFilter = {};
        if(dateFrom || dateTo){
            postsFilter.timestamp = {};
            if(dateFrom) postsFilter.timestamp.$gte = new Date(dateFrom);
            if(dateTo) postsFilter.timestamp.$lte = new Date(dateTo);
        }
        if(keywordContent){
            postsFilter.content =  {$regex: keywordContent, $options: 'i'}; //Insensitive of case(A=aB=b)
        }
        const sortOptions = {};
        if (sortByLikes) sortOptions.likesCount = -1;
        if (sortByComments) sortOptions.commentsCount = -1;
        sortOptions.timestamp = -1;

        const posts = await Post.aggregate([
            { $match: postsFilter },
            { $addFields: {
                likesCount: { $size: "$likes" },
                commentsCount: { $size: "$comments" }
            }},
            { $sort: sortOptions },
            
        ]);

        await Post.populate(posts,{path:"group"});

        if(posts.length === 0) //No posts on the database
            return res.status(404).json({ message: 'Posts not found' });
        else
            res.status(200).json({ message: 'Posts imported successfully', posts });

    } catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}


//Create a new post by a specific user and save on databae
exports.createPost = async (req, res) => {
    const MAX_POSTS = 10000;
    try {
        // Extract author and content from the request body
        const { author, content, group, attachment} = req.body; 
        console.log(`Attempting to create a new post... author= ${author} content=${content}`);
        if(group) console.log(`Attaching to group: ${group}..`);
        const attachedGroup = await Group.findById(group);
        const newPost = new Post({ author, content, likes: [], comments: [], attachment });
        if(attachedGroup) newPost.group = new mongoose.Types.ObjectId(attachedGroup._id); //attach group to the post if attachedGroup;
        const savedPost = await newPost.save();
        
        const totalPosts = await Post.countDocuments();
        if(totalPosts>=MAX_POSTS){
            const deleteCount = totalPosts - MAX_POSTS;
            await Post.find({})
            .sort({ timestamp: -1 })
            .limit(deleteCount)
            .then(docs=>{ //Extracts the IDs of the oldest messages and deletes them, but keeps the newest 10_000 messages.
                const ids = docs.map(doc => doc._id);
                Post.deleteMany({ _id: { $in: ids } });
            });
        }

        res.status(201).json({ message: `Post created successfully ${attachedGroup? "and attached to group": ""}`, post: savedPost });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};

exports.updatePost = async (req, res) => {
    try {
        const updatedPost = await Post.findByIdAndUpdate(
            req.params.id,
            // Update the content of the post
            { content: req.body.content }, 
            { new: true }
        );
        if (updatedPost) 
            res.status(200).json({ message: 'Post updated successfully', post: updatedPost });
        else 
            res.status(404).json({ message: 'Post not found' });
        
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.deletePost = async (req, res) => {
    try {
        const deletedPost = await Post.findByIdAndDelete(req.params.id);
        if (deletedPost) 
            res.status(200).json({ message: 'Post deleted successfully' });
        else 
            res.status(404).json({ message: 'Post not found' });
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.likePost = async (req, res) =>{
    try{
        const {postID, likeeUID} = req.body;
        console.log("Attempting to like post: " + postID, "By the user: " + likeeUID);
        // $addToSet makes sure theres no duplications of UIDs in the likes list.
        const likedPost = await Post.findByIdAndUpdate(postID, {$addToSet: {likes: likeeUID}} , {new: true}); 
        if (likedPost){
            console.log('Post found.');
            res.status(201).json({ message: 'Like added successfully', post:likedPost});
        }
        else{
            res.status(404).json({ message: 'Post not found'});
        }
    }
    catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message});
    }
}

exports.unlikePost = async (req, res) =>{
    try{
        const {postID, likeeUID} = req.body;
        console.log("Attempting to unlike post: " + postID, "By the user: " + likeeUID);
        const unlikedPost = await Post.findByIdAndUpdate(postID, {$pull: {likes: likeeUID}} , {new: true}); 
        if (unlikedPost){
            console.log('Post found.');
            res.status(201).json({ message: 'Like removed successfully', post:unlikedPost});
        }
        else{
            res.status(404).json({ message: 'Post not found'});
        }
    }
    catch(err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message});
    }
}


exports.commentPost = async (req, res) =>{

    try{
        const {postID, commenterID, content} = req.body;
        console.log("Attempting to comment on post= " + postID , 
                    "Comment content: " + content, 
                    "Commenter ID: " + commenterID );
        const newComment = {userId:commenterID, content };
        const commentedPost = await Post.findByIdAndUpdate(postID, {$push: {comments:newComment}}, {new: true});
        if (commentedPost){
            console.log("Post found - comment added succesfully");
            res.status(201).json({message: "Comment added succesfully", post:commentedPost});
        }
        else{
            res.status(404).json({message: "Post not found"});
        }
        
    }
    catch (err){
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message});
    }
}
