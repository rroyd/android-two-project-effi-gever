    const express = require('express');
    const mongoose = require('mongoose');
    const cors = require('cors');
    const bodyParser = require('body-parser');

    const app = express();
    app.use(cors());
    app.use(bodyParser.json());

    mongoose.connect('mongodb+srv://davidsa12:4k9Z6BngeXpa8N7i@cluster0.mvfsrvg.mongodb.net/react-app/?retryWrites=true&w=majority&appName=Cluster0');

    const userSchema = new mongoose.Schema({
        name: String,
        email: String,
    });

    const user = mongoose.model('user', userSchema);

    app.post('/api/users', async (req, res) => {
        const {command, data} = req.body;

        try{
            switch(command){
                case 'insert': 
                    const newUser = new user({name:data.name, email:data.email});
                    await newUser.save();
                    return res.json({message:'User inserted successfully', user: newUser}); 
                    
                case 'select':
                    const users = await user.find();
                    return res.json({message:'Users selected successfully', users});

                case 'update':
                    const updateUser = await user.findByIdAndUpdate(
                        data.userId,
                        {email:data.newEmail},
                        {new: true}
                    )
                    if(updateUser){
                        return res.json({message:'User updated successfully', user: updateUser});
                    } else {
                        return res.status(404).json({message:'User not found'});
                    }
                case 'delete':
                    const deletedUser = await user.findByIdAndDelete(data.userId);
                    if(deletedUser){
                        return res.json({message:'User deleted successfully'});
                    } else {
                        return res.status(404).json({message:'User not found'});
                    }
                default:
                    return res.status(400).json({message:'Invalid command'});
            }
        } catch (error) {
            console.log(error);
            return res.status(500).json({message:'Internal server error'});
        }

    });

    const PORT = 64209;
    app.listen(PORT, () => {s
        console.log(`Server running on port ${PORT}`);
    });