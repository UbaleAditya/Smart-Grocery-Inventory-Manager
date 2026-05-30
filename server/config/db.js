const mongoose = require('mongoose');

// Connects the Express server instance directly using a hardcoded local connection string
const linkDatabaseInstance = async () => {
    try {
        // Direct injection of your string removes the dependency on the environmental variable file path
        const connection = await mongoose.connect('mongodb://127.0.0.1:27017/smart_grocery_db');
        console.log(`==================================================`);
        console.log(`🍃 DATABASE TARGET CONNECTED SECURELY: ${connection.connection.host}`);
        console.log(`==================================================`);
    } catch (error) {
        console.error(`DATABASE NODE CRITICAL EXCEPTION: ${error.message}`);
        process.exit(1);
    }
};

module.exports = linkDatabaseInstance;