const express = require('express');
const verifyFirebaseToken = require("../middlewares/verifyFirebaseToken");
const verifyGroupAdmin = require("../middlewares/verifyGroupAdmin");
const router = express.Router();
const statisticsController = require('../controllers/statisticsController');


router.get('/posts/:groupId', verifyFirebaseToken, verifyGroupAdmin, statisticsController.monthlyPosts);
router.get('/messages/:groupId', verifyFirebaseToken, verifyGroupAdmin, statisticsController.monthlyMessages);


module.exports = router;