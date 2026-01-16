const { createClient } = require('../db/connection');
const { ObjectId } = require('mongodb');
const { validate } = require('../../validate');
const { UpdateProductSchema } = require('../../schemas');

exports.handler = async (event) => {
    const client = await createClient();
    try {
        const productId = event.pathParameters.id;
        
        const body = JSON.parse(event.body);
        const data = validate(body, UpdateProductSchema);

        const db = await client.db();
        const products = db.collection('products');

        const result = await products.updateOne(
            { _id: new ObjectId(productId) },
            { $set: { 
                ...data,
                updatedAt: new Date()
            }}
        );
        
        if (result.matchedCount === 0) {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }
        
        return {
            statusCode: 200,
            body: JSON.stringify({ message: 'Product updated' })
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