const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDatabase = require('./config/db');
const routesGateway = require('./routes/apiRoutes');

dotenv.config();
const app = express();

// Enable secure cross-origin communication between React and Express
app.use(cors({ origin: true, credentials: true }));
app.use(express.json());

// Bind the endpoints gateway route map
app.use('/api', routesGateway);

// Initialize the database connection cluster module
connectDatabase();

// Define hardcoded string fallbacks to prevent undefined evaluation failures
const INTERFACE_PORT = process.env.PORT || 5000;
process.env.JWT_SECRET = process.env.JWT_SECRET || 'TACTICAL_CRYPTO_KEY_ENGINE_77';

app.listen(INTERFACE_PORT, () => {
    console.log(`==================================================`);
    console.log(`🚀 TELEMETRY SERVER ROUTER LISTENING ON PORT: ${INTERFACE_PORT}`);
    console.log(`==================================================`);
});