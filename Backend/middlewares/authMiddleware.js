const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Main authentication middleware
exports.protect = async (req, res, next) => {
    let token;
    
    // Check for token in cookies first, then Authorization header
    if (req.cookies.jwt) {
        token = req.cookies.jwt;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (!token) {
        return res.status(401).json({ 
            success: false,
            message: 'Not authorized, no token provided' 
        });
    }

    try {
        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET);
        
        // Get user from token
        req.user = await User.findById(decoded.id).select('-password');
        
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message: 'Not authorized, user not found' 
            });
        }

        next();
    } catch (error) {
        console.error('Token verification error:', error);
        return res.status(401).json({ 
            success: false,
            message: 'Not authorized, token failed' 
        });
    }
};

// Role-based access control
exports.restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return res.status(401).json({ 
                success: false,
                message: 'Not authenticated' 
            });
        }

        if (!roles.includes(req.user.role)) {
            return res.status(403).json({ 
                success: false,
                message: `Forbidden: ${req.user.role} role not authorized for this action` 
            });
        }

        next();
    };
};

// Verified seller middleware
exports.isVerifiedSeller = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            success: false,
            message: 'Not authenticated' 
        });
    }

    if (req.user.role === 'Seller' && req.user.kycStatus === 'verified') {
        next();
    } else {
        return res.status(403).json({ 
            success: false,
            message: 'Forbidden: Only KYC-verified sellers can perform this action' 
        });
    }
};

// Verifier middleware
exports.isVerifier = (req, res, next) => {
    if (!req.user) {
        return res.status(401).json({ 
            success: false,
            message: 'Not authenticated' 
        });
    }

    if (req.user.role === 'Verifier') {
        next();
    } else {
        return res.status(403).json({ 
            success: false,
            message: 'Forbidden: Verifier access required' 
        });
    }
};

// Optional auth middleware (doesn't fail if no token)
exports.optionalAuth = async (req, res, next) => {
    let token;
    
    if (req.cookies.jwt) {
        token = req.cookies.jwt;
    } else if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
        token = req.headers.authorization.split(' ')[1];
    }

    if (token) {
        try {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            req.user = await User.findById(decoded.id).select('-password');
        } catch (error) {
            // Token invalid, but don't fail - just continue without user
            req.user = null;
        }
    }

    next();
};