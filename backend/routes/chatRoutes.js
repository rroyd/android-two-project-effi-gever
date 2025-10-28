const express = require('express');
const router = express.Router();

const chatController = require('../controllers/chatController');
const verifyFirebaseToken = require("../middlewares/verifyFirebaseToken"); 
//const verifyGroupAdmin = require("../middlewares/verifyGroupAdmin");
const verifyChatMember = require("../middlewares/verifyChatMember");


//Like with posts and groups, we get all chats, if we get userId in query params we get all chats with user.
router.get('/', verifyFirebaseToken, chatController.getChats);
router.get('/:chatId', verifyFirebaseToken, verifyChatMember, chatController.getMessages);

router.post('/message', verifyFirebaseToken, chatController.sendMessage);


// router.post('/', verifyFirebaseToken, chatController.createChat);
// router.post('/message', verifyFirebaseToken, chatController.sendMessage);
// //router.post('/join/:id', verifyFirebaseToken, chatController.joinChat);

// router.put('/:id',verifyFirebaseToken, verifyGroupAdmin, chatController.updateChat);


// router.delete('/leave/:id', verifyFirebaseToken, chatController.leaveChat);
// router.delete('/:groupId', verifyFirebaseToken, verifyGroupAdmin, chatController.deleteChat);



module.exports = router;