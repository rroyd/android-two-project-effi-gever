const Group = require('../models/Group');

const verifyGroupAdmin = async (req, res, next) => {
    const groupId = req.query?.groupId??  req.body?.groupId?? req.params?.groupId;
    const adminId = req.user.uid;
    if(!adminId) return res.status(401).json({ message: 'No adminId provided' });
    if(!groupId) return res.status(401).json({ message: 'No groupId provided' });
    console.log(`Attempting to verify if user: ${adminId} is admin of group: ${groupId}...`);
    try {
        const group = await Group.findById(groupId);
        if (!group) return res.status(404).json({ message: 'Group not found' });
        if (!group.admins.includes(adminId)) return res.status(403).json({ message: 'Unauthorized: You are not an admin of this group' });
        next();
    } catch (err) {
        console.log(err);
        res.status(500).json({ message: 'Internal server error', error: err.message });
    }
};

module.exports = verifyGroupAdmin;