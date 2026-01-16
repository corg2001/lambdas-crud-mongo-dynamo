const { createClient } = require('../db/connection');
const { validate } = require('../../validate');
const { CreateProductSchema } = require('../../schemas');

exports.handler = async (event) => {
    const client = await createClient();
    try {
        
        const body = JSON.parse(event.body);
        const data = validate(body, CreateProductSchema);
        const product = {
            ...data,
            createdAt: new Date()
        };
        
        const db = await client.db();
        const products = db.collection('products');
        const result = await products.insertOne(product);
        
        return {
            statusCode: 201,
            body: JSON.stringify({
                id: result.insertedId,
                ...product
            })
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