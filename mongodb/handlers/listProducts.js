const { createClient } = require('../db/connection');

exports.handler = async (event) => {
    const client = await createClient();
    try {
        const db = await client.db();
        const products = db.collection('products');

        const page = event.queryStringParameters?.page ? parseInt(event.queryStringParameters.page) : 1;
        const limit = event.queryStringParameters?.limit ? parseInt(event.queryStringParameters.limit) : 10;
        const skip = (page - 1) * limit;

        const productList = await products
            .find({})
            .skip(skip)
            .limit(limit)
            .toArray();

        const total = await products.countDocuments();

        return {
            statusCode: 200,
            body: JSON.stringify({
                products: productList,
                pagination: {
                    currentPage: page,
                    itemsPerPage: limit,
                    totalItems: total,
                    totalPages: Math.ceil(total / limit)
                }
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