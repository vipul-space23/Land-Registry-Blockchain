const { ethers } = require('ethers');
const jwt = require('jsonwebtoken');
const User = require('../models/userModel');

// Generate JWT token
const generateToken = (id, role, kycStatus, walletAddress = null) => {
    return jwt.sign(
        { id, role, kycStatus, walletAddress }, 
        process.env.JWT_SECRET, 
        { expiresIn: '30d' }
    );
};

// Set JWT cookie
const setTokenCookie = (res, token) => {
    res.cookie('jwt', token, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: 30 * 24 * 60 * 60 * 1000, // 30 days
    });
};

// Traditional Registration
exports.registerUser = async (req, res) => {
    try {
        const { name, email, phone, password, role } = req.body;

        // Validate required fields
        if (!name || !email || !phone || !password || !role) {
            return res.status(400).json({ 
                message: 'All fields are required' 
            });
        }

        // Prevent Verifier registration
        if (role === 'Verifier') {
            return res.status(400).json({ 
                message: 'Cannot register as a Verifier.' 
            });
        }

        // Check if user exists
        const userExists = await User.findOne({ email });
        if (userExists) {
            return res.status(400).json({ 
                message: 'User already exists with this email' 
            });
        }

        // Create user
        const user = await User.create({
            name,
            email,
            phone,
            password,
            role
        });

        if (user) {
            const token = generateToken(user._id, user.role, user.kycStatus);
            setTokenCookie(res, token);

            res.status(201).json({
                success: true,
                message: 'User registered successfully',
                user: {
                    _id: user._id,
                    name: user.name,
                    email: user.email,
                    phone: user.phone,
                    role: user.role,
                    kycStatus: user.kycStatus,
                    walletAddress: user.walletAddress
                }
            });
        }
    } catch (error) {
        console.error('Registration error:', error);
        res.status(500).json({ 
            message: 'Server error during registration' 
        });
    }
};

// Traditional Login
exports.loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate input
        if (!email || !password) {
            return res.status(400).json({ 
                message: "Email and password are required" 
            });
        }

        // Find user
        const user = await User.findOne({ email });
        
        if (!user || !(await user.matchPassword(password.trim()))) {
            return res.status(401).json({ 
                message: 'Invalid email or password' 
            });
        }

        const token = generateToken(user._id, user.role, user.kycStatus, user.walletAddress);
        setTokenCookie(res, token);

        res.json({
            success: true,
            message: 'Login successful',
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                kycStatus: user.kycStatus,
                walletAddress: user.walletAddress
            }
        });
    } catch (error) {
        console.error('Login error:', error);
        res.status(500).json({ 
            message: 'Server error during login' 
        });
    }
};

// MetaMask Authentication
const authMessage = "Please sign this message to authenticate your wallet. This action will not cost any gas fees.";

exports.authenticateWallet = async (req, res) => {
    try {
        const { address, signature, role, userData = null } = req.body;

        // Validate required fields
        if (!address || !signature || !role) {
            return res.status(400).json({ 
                message: "Wallet address, signature, and role are required." 
            });
        }

        // Verify signature
        const recoveredAddress = ethers.utils.verifyMessage(authMessage, signature);
        
        if (recoveredAddress.toLowerCase() !== address.toLowerCase()) {
            return res.status(401).json({ 
                message: "Invalid signature. Authentication failed." 
            });
        }

        // Find existing user with wallet
        let user = await User.findOne({ 
            walletAddress: address.toLowerCase() 
        });

        if (user) {
            // Update existing user
            user.role = role;
            await user.save();
        } else {
            // Check if this is a registration with additional data
            if (userData && userData.name && userData.email && userData.phone) {
                // Create new user with complete profile
                user = new User({
                    name: userData.name,
                    email: userData.email,
                    phone: userData.phone,
                    password: 'wallet-auth-' + Date.now(), // Dummy password for wallet users
                    walletAddress: address.toLowerCase(),
                    role: role
                });
            } else {
                // Create minimal wallet-only user
                user = new User({
                    name: `User_${address.slice(-6)}`,
                    email: `${address.toLowerCase()}@wallet.temp`,
                    phone: '0000000000', // Temporary phone
                    password: 'wallet-auth-' + Date.now(),
                    walletAddress: address.toLowerCase(),
                    role: role
                });
            }
            
            await user.save();
        }

        // Generate token
        const token = generateToken(user._id, user.role, user.kycStatus, user.walletAddress);
        setTokenCookie(res, token);

        res.status(200).json({
            success: true,
            message: "Wallet authentication successful",
            user: {
                _id: user._id,
                name: user.name,
                email: user.email,
                phone: user.phone,
                role: user.role,
                kycStatus: user.kycStatus,
                walletAddress: user.walletAddress
            }
        });

    } catch (error) {
        console.error("Wallet authentication error:", error);
        res.status(500).json({ 
            message: "Server error during wallet authentication" 
        });
    }
};

// Logout
exports.logoutUser = (req, res) => {
    res.cookie('jwt', '', {
        httpOnly: true,
        expires: new Date(0),
    });
    res.status(200).json({ 
        success: true, 
        message: 'Logged out successfully' 
    });
};

// Get current user
exports.getCurrentUser = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');
        res.json({
            success: true,
            user: user
        });
    } catch (error) {
        res.status(500).json({ 
            message: 'Error fetching user data' 
        });
    }
};