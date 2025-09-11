const express = require('express');
const { 
    registerUser, 
    loginUser, 
    logoutUser, 
    authenticateWallet,
    getCurrentUser 
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');

const router = express.Router();

// Traditional Authentication Routes
router.post('/register', registerUser);
router.post('/login', loginUser);
router.post('/logout', logoutUser);

// MetaMask Wallet Authentication
router.post('/authenticate-wallet', authenticateWallet);

// Protected Routes
router.get('/me', protect, getCurrentUser);

module.exports = router;