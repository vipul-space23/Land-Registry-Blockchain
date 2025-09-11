const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
    name: { 
        type: String, 
        required: true, 
        trim: true 
    },
    email: { 
        type: String, 
        required: true, 
        unique: true, 
        lowercase: true, 
        trim: true 
    },
    phone: { 
        type: String, 
        required: true 
    },
    password: { 
        type: String, 
        required: true 
    },
    aadhaarDocumentPath: { 
        type: String 
    },
    role: {
        type: String,
        enum: ['Seller', 'Buyer', 'Verifier'],
        required: true,
    },
    kycStatus: {
        type: String,
        enum: ['pending', 'verified', 'review_pending', 'still-pending', 'rejected'],
        default: 'pending',
    },
    walletAddress: { 
        type: String, 
        unique: true, 
        sparse: true,
        lowercase: true
    },
    isWalletUser: {
        type: Boolean,
        default: false
    }
}, { 
    timestamps: true 
});

// Create index for better query performance
userSchema.index({ email: 1 });
userSchema.index({ walletAddress: 1 });

// Hash password before saving
userSchema.pre('save', async function (next) {
    if (!this.isModified('password')) return next();
    
    try {
        const salt = await bcrypt.genSalt(10);
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// Method to check password
userSchema.methods.matchPassword = async function (enteredPassword) {
    try {
        return await bcrypt.compare(enteredPassword, this.password);
    } catch (error) {
        return false;
    }
};

// Method to check if user is wallet authenticated
userSchema.methods.isWalletAuthenticated = function () {
    return !!this.walletAddress;
};

const User = mongoose.model('User', userSchema);
module.exports = User;