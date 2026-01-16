const { MongoClient } = require('mongodb');

let cachedClient = null;

async function createClient() {
    if (cachedClient) {
        return cachedClient;
    }
    
    const client = new MongoClient(process.env.MONGODB_URI);
    
    cachedClient = client;
    return client;
}

module.exports = { createClient };