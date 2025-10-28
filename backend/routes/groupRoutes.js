const express = require('express');
const router = express.Router();
const groupController = require('../controllers/groupController');
const verifyFirebaseToken = require("../middlewares/verifyFirebaseToken"); 
const verifyGroupAdmin = require("../middlewares/verifyGroupAdmin");

//Like we posts, we get all groups, if we get userId in query params we get all groups with user.
router.get('/', verifyFirebaseToken, groupController.getAllGroups);
//Search for specific group from the database - Because we fetch by group id, we don't really care for userId.
router.get('/search/:id', verifyFirebaseToken, groupController.getGroupById);
router.get('/searchquery/', verifyFirebaseToken, groupController.getGroupsByQuery);
router.get('/posts/:id', verifyFirebaseToken, groupController.getGroupPosts);


router.post('/', verifyFirebaseToken, groupController.createGroup);
router.post('/join/:id', verifyFirebaseToken, groupController.joinGroup);

router.put('/:id',verifyFirebaseToken, verifyGroupAdmin, groupController.updateGroup);
router.put('/promote/:id', verifyFirebaseToken, verifyGroupAdmin, groupController.promoteUser);
router.put('/accept/:id', verifyFirebaseToken, verifyGroupAdmin, groupController.acceptJoinRequest);
router.put('/decline/:id', verifyFirebaseToken, verifyGroupAdmin, groupController.declineJoinRequest);
router.put('/invite/:id', verifyFirebaseToken, groupController.inviteUser);

router.delete('/leave/:id', verifyFirebaseToken, groupController.leaveGroup);
router.delete('/kick/:id', verifyFirebaseToken, verifyGroupAdmin,  groupController.kickUser);
router.delete('/:groupId', verifyFirebaseToken, verifyGroupAdmin, groupController.deleteGroup);



module.exports = router;