const express = require('express');
const router = express.Router();
const postController = require('../controllers/postController');
const verifyFirebaseToken = require("../middlewares/verifyFirebaseToken"); 

//Get all posts from the database - if speficied userId with query params, get all posts from that user.
router.get('/',verifyFirebaseToken, postController.getAllPosts);
//Search for specific post from the database - Because we fetch by post id, we don't really care for userId.
router.get('/searchid/:id', verifyFirebaseToken, postController.getPostById);
router.get('/search/', verifyFirebaseToken, postController.getPostsByQuery);
router.post('/', verifyFirebaseToken, postController.createPost);
router.post('/like', verifyFirebaseToken, postController.likePost);
router.post('/unlike', verifyFirebaseToken, postController.unlikePost);
router.post('/comment', verifyFirebaseToken, postController.commentPost);
router.put('/:id',verifyFirebaseToken, postController.updatePost);
router.delete('/:id', verifyFirebaseToken, postController.deletePost);

module.exports = router;