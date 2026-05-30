const User = require('../models/User');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

// Spawns a brand-new user identity node in the database instance
exports.registerProfile = async (req, res) => {
    try {
        const { name, email, password } = req.body;
        
        // Block data collisions if email already exists
        const collisionCheck = await User.findOne({ email });
        if (collisionCheck) return res.status(400).json({ message: 'NODE_COLLISION // ACCOUNT_EXISTS' });

        // Generate cryptographic salt and hash the plaintext passphrase
        const saltModifier = await bcrypt.genSalt(10);
        const cryptPassword = await bcrypt.hash(password, saltModifier);

        const freshUser = await User.create({ name, email, password: cryptPassword });
        
        // Issue stateless JWT valid for 24 hours
        const dynamicToken = jwt.sign({ id: freshUser._id }, process.env.JWT_SECRET, { expiresIn: '24h' });

        res.status(201).json({ token: dynamicToken, user: { name: freshUser.name, email: freshUser.email } });
    } catch (error) {
        res.status(500).json({ message: 'INTERNAL_SERVER_ERROR', err: error.message });
    }
};

// Verifies credentials and authorizes an active management session
exports.authenticateProfile = async (req, res) => {
    try {
        const { email, password } = req.body;
        
        const identityRecord = await User.findOne({ email });
        if (!identityRecord) return res.status(400).json({ message: 'VALIDATION_ERROR // IDENTITY_NOT_FOUND' });

        // Compare the submitted password hash against the stored database value
        const verificationMatch = await bcrypt.compare(password, identityRecord.password);
        if (!verificationMatch) return res.status(400).json({ message: 'VALIDATION_ERROR // PASSWORD_MISMATCH' });

        const dynamicToken = jwt.sign({ id: identityRecord._id }, process.env.JWT_SECRET, { expiresIn: '24h' });
        res.status(200).json({ token: dynamicToken, user: { name: identityRecord.name, email: identityRecord.email } });
    } catch (error) {
        res.status(500).json({ message: 'INTERNAL_SERVER_ERROR', err: error.message });
    }
};