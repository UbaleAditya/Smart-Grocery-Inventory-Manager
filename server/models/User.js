const mongoose = require('mongoose');

// Defines the data structure required for an operator account profile
const UserProfileSchema = new mongoose.Schema({
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
    password: { type: String, required: true }
}, { timestamps: true });

module.exports = mongoose.model('User', UserProfileSchema);