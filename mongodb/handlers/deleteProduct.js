const { createClient } = require('../db/connection');
const { ObjectId } = require('mongodb');

exports.handler = async (event) => {
    const client = await createClient();
    try {
        const productId = event.pathParameters.id;
        const db = await client.db();
        const products = db.collection('products');

        const result = await products.deleteOne({
            _id: new ObjectId(productId)
        });
        
        if (result.deletedCount === 0) {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Product deleted' })
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    } finally {
        await client.close();
    }
};