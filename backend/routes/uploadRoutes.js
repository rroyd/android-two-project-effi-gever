const express = require('express');
const multer = require('multer'); // multer is a middleware which is primarily used for uploading files
const verifyFirebaseToken = require("../middlewares/verifyFirebaseToken");
const router = express.Router();
const uploadController = require('../controllers/uploadController');

const upload = multer({storage:multer.memoryStorage()});

router.get('/retrieve/:fileId', verifyFirebaseToken, uploadController.retrieveFile);

router.post('/image', verifyFirebaseToken, upload.single('image'), uploadController.uploadImage);
router.post('/video', verifyFirebaseToken, upload.single('video'), uploadController.uploadVideo);


module.exports = router;