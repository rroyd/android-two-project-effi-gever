const express = require('express');
const router = express.Router();
const postRoutes = require('./postRoutes');
const groupRoutes = require('./groupRoutes');
const chatRoutes = require('./chatRoutes');
const uploadRoutes = require('./uploadRoutes');
const statisticsRoutes = require('./statisticsRoutes');
const utilsController = require('../controllers/utilsController');
const verifyFirebaseToken = require('../middlewares/verifyFirebaseToken'); 

router.use("/posts", postRoutes);
router.use("/groups", groupRoutes);
router.use("/chats", chatRoutes);
router.use("/upload", uploadRoutes);
router.use("/statistics", statisticsRoutes );

router.post("/heartbeat", verifyFirebaseToken ,utilsController.receiveHearbeat);




module.exports = router;