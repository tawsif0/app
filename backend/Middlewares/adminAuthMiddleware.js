const jwt = require('jsonwebtoken');
const Adminmodel = require('../Models/Admin');

const AdminAuth = async (req, res, next) => {
    try {
        // Get token from header
        const token = req.header('Authorization')?.replace('Bearer ', '');
        
        if (!token) {
            return res.status(401).json({
                success: false,
                message: 'No token, authorization denied'
            });
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Find admin and check role
        const admin = await Adminmodel.findOne({
            _id: decoded._id,
            is_active: 'active',
            role: 'admin'
        });

        if (!admin) {
            return res.status(401).json({
                success: false,
                message: 'Admin not found or unauthorized'
            });
        }

        // Add admin to request object
        req.admin = admin;
        req.token = token;
        next();
    } catch (err) {
        console.error('Admin auth error:', err);
        res.status(401).json({
            success: false,
            message: 'Token is not valid'
        });
    }
};

module.exports = AdminAuth;