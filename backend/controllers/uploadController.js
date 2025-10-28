const sharp = require('sharp'); // sharp is a middleware which we'll use for resizing images, and webp conversation,
const path = require('path');
const fs = require('fs');
const File = require('../models/File');

const IMAGE_STORAGE_PATH = 'D:/social-media-project/react-storage'

//Checking for directory existence, if not, creating it
if (!fs.existsSync(IMAGE_STORAGE_PATH))
    fs.mkdirSync(IMAGE_STORAGE_PATH, { recursive: true });


exports.uploadImage = async (req, res) => {
    try{
        const {filePath} = req.body;
        const file = req.file;
        const timestamp = Date.now();
        const fileName = `image_${timestamp}.webp`;
        const outputFilePath = filePath? path.join(IMAGE_STORAGE_PATH,filePath, fileName):path.join(IMAGE_STORAGE_PATH, fileName);
        
        console.log("Attempting to upload image...");

        if (!file){
            console.log("No file provided");
            return res.status(400).json({ message: 'No file provided' });
        }

        //File conversation to webp and save to memory
        await sharp(file.buffer).resize(1280,720, {fit:'cover'}).webp({quality:80}).toFile(outputFilePath);
        const savedFile = await File.create({type:"image", path:outputFilePath, createdAt:timestamp}); 
        const {size} = fs.statSync(outputFilePath);
        const sizeInKB = (size/1024).toFixed(2);
        
        console.log(`File uploaded successfully at path: ${outputFilePath} with size: ${sizeInKB}KB`);
        if(savedFile === null) return res.status(500).json({ message: 'File upload failed' });
        return res.status(201).json({ message: 'File uploaded successfully', file: savedFile });
    }
    catch(err){
        console.log(err);
        return res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}

exports.uploadVideo = async (req, res) => {
    
}


exports.retrieveFile = async (req, res) => {
    try{
        const fileId = req.params.fileId;
        console.log("Attempting to retrieve file...", fileId);
        const file = await File.findById(fileId);
        if(!file){
            console.log("File not found on mongo????");
            return res.status(404).json({ message: 'File not found' });
        }

        if(!fs.existsSync(file.path)){
            console.log("File not found on disc????");
            return res.status(404).json({ message: 'File not found on disc' });
        }
        
        // res.type(file.type==='image'? 'image/webp': 'video/mp4');
        console.log(`File retrieved successfully at path: ${file.path}`);
        return res.status(200).sendFile(path.resolve(file.path));
        
    }
    catch(err){
        console.log(err);
        return res.status(500).json({ message: 'Internal server error', error: err.message });
    }
}