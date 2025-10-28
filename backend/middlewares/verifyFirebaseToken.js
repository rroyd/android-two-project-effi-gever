const admin = require("../firebase/firebaseConfig");

/**
 * 
 * This function makes sure the request entering the server comes from our front-end and is supplied
 * with the appropriate firebaseID.
 */
const verifyFirebaseToken = async (req, res, next)=> {
    const authHeader = req.headers.authorization;
    console.log("beginning authoriziation check..");
    // console.log(authHeader);

    if(!authHeader || !authHeader.startsWith("Bearer ")){ 
        console.log("Bad request... Unauthorized.");
        return res.status(401).json({message:"Unauthorized: No token provided"}); }

    const tokenID = authHeader.split(" ")[1];
    try{
        const decodedToken = await admin.auth().verifyIdToken(tokenID);
        console.log(`Receiving request from user ${decodedToken.uid}`);
        req.user = decodedToken;
        next();
    }catch(err){
        console.log(err);
        res.status(401).json({message:"Unauthorized: Invalid token."});
    }
}

module.exports = verifyFirebaseToken;