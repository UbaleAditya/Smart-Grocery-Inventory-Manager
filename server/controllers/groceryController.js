const GroceryItem = require('../models/GroceryItem');

// Pulls user-specific active pantry records from the database collection
exports.pullUserInventory = async (req, res) => {
    try {
        const dataset = await GroceryItem.find({ userId: req.user.id }).sort({ createdAt: -1 });
        res.status(200).json({ success: true, data: dataset });
    } catch (error) {
        res.status(500).json({ message: 'QUERY_EXCEPTION', error: error.message });
    }
};

// Ingests a completely new grocery lot with target boundary parameters
exports.ingestNewItemLot = async (req, res) => {
    try {
        const { name, category, quantity, unit, minStockThreshold, expiryDate } = req.body;
        const structuredDocument = await GroceryItem.create({
            userId: req.user.id,
            name,
            category,
            quantity: Number(quantity),
            unit,
            minStockThreshold: Number(minStockThreshold),
            expiryDate: expiryDate ? new Date(expiryDate) : null
        });
        res.status(201).json({ success: true, data: structuredDocument });
    } catch (error) {
        res.status(500).json({ message: 'INGESTION_FAILURE', error: error.message });
    }
};

// Modifies stock quantities, threshold bounds, or expiration stamps
exports.modifyItemParameters = async (req, res) => {
    try {
        const updatedRow = await GroceryItem.findOneAndUpdate(
            { _id: req.params.id, userId: req.user.id },
            { $set: req.body },
            { new: true, runValidators: true }
        );
        if (!updatedRow) return res.status(404).json({ message: 'TARGET_NOT_FOUND' });
        res.status(200).json({ success: true, data: updatedRow });
    } catch (error) {
        res.status(500).json({ message: 'MUTATION_ERROR', error: error.message });
    }
};

// Purges an item record permanently from the Mongoose schema
exports.purgeInventoryItem = async (req, res) => {
    try {
        const targetDrop = await GroceryItem.findOneAndDelete({ _id: req.params.id, userId: req.user.id });
        if (!targetDrop) return res.status(404).json({ message: 'TARGET_INDEX_NOT_FOUND' });
        res.status(200).json({ success: true, cleared: true });
    } catch (error) {
        res.status(500).json({ message: 'DELETION_EXCEPTION', error: error.message });
    }
};