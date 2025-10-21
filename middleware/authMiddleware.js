const jwt = require('jsonwebtoken');
const User = require('../models/User');

const auth = async (req, res, next) => {
  try {
    console.log('🔐 Auth Middleware Started');
    console.log('Authorization Header:', req.header("Authorization"));
    
    const authHeader = req.header("Authorization");
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      console.log('❌ No token provided');
      return res.status(401).json({ message: "No token provided!" });
    }

    const token = authHeader.split(' ')[1];
    console.log('📝 Token:', token);
    
    if (!token) {
      console.log('❌ Invalid token format');
      return res.status(401).json({ message: "Invalid token format!" });
    }

    // ✅ Check JWT_SECRET
    if (!process.env.JWT_SECRET) {
      console.log('❌ JWT_SECRET missing in environment');
      return res.status(500).json({ message: "Server configuration error!" });
    }

    // ✅ Token verify
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    console.log('✅ Decoded Token:', decoded);
    
    // ✅ Database theke user check
    const user = await User.findById(decoded.id);
    if (!user) {
      console.log('❌ User not found in database');
      return res.status(404).json({ message: "User not found!" });
    }

    console.log('✅ User found:', user.name);
    
    req.user = {
      id: user._id,
      name: user.name,
      email: user.email
    };
    
    next();
  } catch (error) {
    console.error('❌ Auth middleware error:', error.message);
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({ message: "Invalid token!" });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({ message: "Token expired!" });
    }

    res.status(401).json({ message: "Authentication failed!" });
  }
};

module.exports = auth;