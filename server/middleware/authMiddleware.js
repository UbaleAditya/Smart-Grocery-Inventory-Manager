const jwt = require('jsonwebtoken');

// Intercepts traffic to private endpoints, checking for a valid session token
const verifySessionToken = (req, res, next) => {
    const inboundHeader = req.headers['authorization'];
    // Format: "Bearer <token>"
    const incomingToken = inboundHeader && inboundHeader.split(' ')[1];

    if (!incomingToken) {
        return res.status(401).json({ message: 'ACCESS_REJECTED // TRANSACTION_TOKEN_MISSING' });
    }

    try {
        // Cryptographically decode the token string against your secure environmental JWT_SECRET
        const decryptedPayload = jwt.verify(incomingToken, process.env.JWT_SECRET);
        req.user = decryptedPayload; // Attaches user ID to the request object buffer
        next();
    } catch (err) {
        return res.status(403).json({ message: 'SECURITY_VIOLATION // TOKEN_SIGNATURE_INVALID' });
    }
};

module.exports = verifySessionToken;