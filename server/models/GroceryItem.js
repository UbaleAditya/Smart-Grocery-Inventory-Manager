const mongoose = require('mongoose');

// Blueprints every single inventory lot tracking metric in the database
const GroceryInventoryItemSchema = new mongoose.Schema({
    userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, required: true, trim: true },
    category: { type: String, required: true, enum: ['Dairy', 'Produce', 'Bakery', 'Pantry', 'Meat', 'Grains', 'Misc'] },
    quantity: { type: Number, required: true, default: 0 },
    unit: { type: String, required: true, default: 'Units' },
    minStockThreshold: { type: Number, required: true, default: 2 },
    expiryDate: { type: Date, required: false }
}, { timestamps: true });

module.exports = mongoose.model('GroceryItem', GroceryInventoryItemSchema);