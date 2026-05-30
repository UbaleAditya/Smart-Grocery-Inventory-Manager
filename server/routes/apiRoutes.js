const express = require('express');
const router = express.Router();

const authController = require('../controllers/authController');
const groceryController = require('../controllers/groceryController');
const dashboardController = require('../controllers/dashboardController');
const verifySessionGuard = require('../middleware/authMiddleware');

// Public Authentication Endpoints [cite: 63]
router.post('/auth/register', authController.registerProfile);
router.post('/auth/login', authController.authenticateProfile);

// Secure Protected Inventory Endpoints [cite: 64, 65, 663]
router.get('/groceries', verifySessionGuard, groceryController.pullUserInventory);
router.post('/groceries', verifySessionGuard, groceryController.ingestNewItemLot);
router.put('/groceries/:id', verifySessionGuard, groceryController.modifyItemParameters);
router.delete('/groceries/:id', verifySessionGuard, groceryController.purgeInventoryItem);

// Secure Real-Time Telemetry Summary Dashboard Vector [cite: 67]
router.get('/dashboard/summary', verifySessionGuard, dashboardController.computeOperationalTelemetry);

module.exports = router;