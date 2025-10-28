
const MAX_INACTIVITY = 5 * 60*60*1000; //FIVE_HOURS

exports.receiveHearbeat = async (req, res)=>{

    console.log("attempting to receive a heartbeat..");
    
    const {timestamp} = req.body;
    console.log(`timestamp: ${timestamp}`);
    if (!timestamp) res.status(400).json({message: "Bad request - Missing timestamp in payload."});
    
    const inactive = (Date.now() - timestamp )>= MAX_INACTIVITY;

    console.log("Active = " + inactive, "\nTime now: " + Date.now(),  "\nTime inactive: " + (Date.now() - timestamp));

    if(inactive){
        console.log("Session expired due to inactivity...");
        return res.status(440).json({message:"Session expired due to inactivity, please relog."});
    }

    return res.status(200).json({message: "Heartbeat receieved."});

}