const express = require('express');
const mongoose = require('mongoose');
const http = require('http');
const cors = require('cors');
const apiRoutes = require('./routes/apiRoutes');
const { initSocket } = require('./socketInstance');

const app = express();
app.use(cors());
app.use(express.json());

//Routes
app.use('/api',apiRoutes);

//SocketIo
const server = http.createServer(app);
initSocket(server);


mongoose.connect('mongodb+srv://saharaviad_db_user:NFkQyC1nEVXyK1Zp@android-two-project-eff.vjjeyvx.mongodb.net/',
    ).then(() => 
        console.log('Connected to MongoDB Atlas successfully')
    ).catch((err) => 
        console.log('MongoDB Atlas connection error:',err)
    );  

const PORT = 64209;
const chatPORT= 42069;
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});

server.listen(chatPORT, () => {
    console.log(`Chat server running on port ${chatPORT}`);
});