const { createClient } = require('../db/connection');
const { ObjectId } = require('mongodb');

exports.handler = async (event) => {
    const client = await createClient();
    try {
        const productId = event.pathParameters.id;

        const db = await client.db();
        const products = db.collection('products');
        
        const product = await products.findOne({
            _id: new ObjectId(productId)
        });
        
        if (!product) {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify(product)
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