const GroceryItem = require('../models/GroceryItem');

// Computes real-time stock counters, distribution metrics, and automated alert arrays [cite: 648]
exports.computeOperationalTelemetry = async (req, res) => {
    try {
        const completeDataset = await GroceryItem.find({ userId: req.user.id });
        
        let totals = { totalVolumeCount: completeDataset.length, lowStockAlertCount: 0, expiredItemsCount: 0 };
        let distributionMatrix = { Dairy: 0, Produce: 0, Bakery: 0, Pantry: 0, Meat: 0, Grains: 0, Misc: 0 };
        const simulatedDateTime = new Date();

        const automatedShoppingList = [];
        const absoluteExpiryAlertList = [];

        completeDataset.forEach(item => {
            // Aggregate categorical volume totals for Chart.js display payloads [cite: 151, 656]
            distributionMatrix[item.category] += (item.quantity || 0);

            // Low Stock Evaluation Logic [cite: 672]
            if (item.quantity <= item.minStockThreshold) {
                totals.lowStockAlertCount++;
                automatedShoppingList.push({
                    _id: item._id,
                    name: item.name,
                    category: item.category,
                    currentStock: item.quantity,
                    targetThreshold: item.minStockThreshold,
                    unit: item.unit
                });
            }

            // Expiration Boundary Delta Analysis Logic [cite: 676]
            if (item.expiryDate) {
                const calculatedDeltaTime = new Date(item.expiryDate).getTime() - simulatedDateTime.getTime();
                const totalCalculatedDays = Math.ceil(calculatedDeltaTime / (1000 * 60 * 60 * 24));

                // Intercept warning envelope if shelf life is inside 3 days [cite: 475]
                if (totalCalculatedDays <= 3) {
                    totals.expiredItemsCount++;
                    absoluteExpiryAlertList.push({
                        _id: item._id,
                        name: item.name,
                        remainingDays: totalCalculatedDays,
                        status: totalCalculatedDays < 0 ? 'CRITICAL_EXPIRED' : 'WARNING_URGENT'
                    });
                }
            }
        });

        res.status(200).json({
            totals,
            categoryDistribution: distributionMatrix,
            shoppingList: automatedShoppingList,
            expiryAlerts: absoluteExpiryAlertList
        });
    } catch (error) {
        res.status(500).json({ message: 'TELEMETRY_CRASH', error: error.message });
    }
};