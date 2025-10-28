const {Server} = require('socket.io');
const admin = require("./firebase/firebaseConfig");
const Message = require( "./models/Message");
const Chat = require("./models/Chat");

let io = null;

exports.initSocket = (server) => {
    io = new Server(server, {
        cors: {
            origin: '*',
        }
    });

    // Establish connection
    io.on('connection', (socket) => {
        console.log(`User ${socket.id} connected`);

        socket.on("authenticate" , async (token) => {
            console.log(`Attempting to authenticate user...`);
            //DEBUG: console.log(token);
            admin.auth().verifyIdToken(token).then((decodedToken) => {
                console.log(`User ${decodedToken.uid} authenticated successfully`);
                socket.user = decodedToken;
                socket.emit("authenticated", {message:`User ${decodedToken.uid} authenticated in chat server successfully`});
            }).catch(err=>{
                console.log(err);
                socket.emit('error', {message:`User ${socket.id}  is not authenticated in chat server: ${err}`});
            });
        })

        socket.on( "joinChat", async (chatId) => {
            console.log(`Attempting to enter chat ${chatId}...`);
            if(!socket.user){ 
                socket.emit('error', {message:`User ${socket.id} is not authenticated`});
                console.log(`User ${socket.id} is not authenticated`);
                return; 
            }
            const chat = await Chat.findById(chatId);
            if(!chat){ 
                socket.emit('error', {message:`Chat ${chatId} not found.`});
                console.log(`Chat ${chatId} not found`);
                return;
            }
            
            if(!chat.participants.includes(socket.user.uid)){
                socket.emit('error', {message:`User ${socket.id}(${socket.user.uid}) is not a member of chat ${chatId}`});
                console.log(`User ${socket.id}(${socket.user.uid})  is not a member of chat ${chatId}`);
                return;
            }
            console.log(`User ${socket.id}(${socket.user.uid}) joined chat ${chatId}`);
            socket.join(chatId);
            console.log("Socket rooms after join:", [...socket.rooms]);
            socket.emit("joinedChat", {message:`User ${socket.id}(${socket.user.uid})  joined chat ${chatId}`});
        });

        socket.on( "message", async (msg)=>{
            if(!socket.user){
                socket.emit('error', {message:`User ${socket.id}  is not authenticated`});
                console.log(`User ${socket.id}  is not authenticated`);
                return;
            }
            try{
                console.log(`New message recieved from user ${socket.id}(${socket.user.uid}) : ${msg.content}`);
                const message = new Message(msg);
                const savedMessage = await message.save();
                //DEBUG: console.log("typeof savedMessage.chat:", typeof savedMessage.chat);
                //DEBUG: console.log("savedMessage.chat instanceof ObjectId:", savedMessage.chat instanceof require('mongoose').Types.ObjectId);

                const chatId = savedMessage.chat?.toString?.() || savedMessage.chat;
                console.log(`Chat id to emit message: ${chatId}`);
                console.log(`Timestamp: ${savedMessage.timestamp}`);
                io.to(chatId).emit( "message", savedMessage);
            }
            catch(err){
                console.log(err);
            }
        });

        // Abandon connection
        socket.on( "disconnect", async (reason) => {
            console.log(`User ${socket.id} disconnected {${reason? "because " + reason : ""}}`);
        });
    });

}

exports.getSocket = () => {
    return io?? new Error("Socket not initialized");
}