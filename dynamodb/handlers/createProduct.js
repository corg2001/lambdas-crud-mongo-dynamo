const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, PutCommand } = require('@aws-sdk/lib-dynamodb');
const { validate } = require('../../validate');
const { CreateProductSchema } = require('../../schemas');
const uuid = require('uuid');

const options = {
    region: process.env.AWS_REGION,
    credentials:{
        accessKeyId: process.env.AWS_ACCESS_KEY_ID,
        secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY
    }
};
const client = new DynamoDBClient(options);
const ddbDocClient = DynamoDBDocumentClient.from(client);

exports.handler = async (event) => {
    try {
        const body = JSON.parse(event.body);
        const product = validate(body, CreateProductSchema);
        product.id = uuid.v4();

        const params = {
            TableName: process.env.TABLE_NAME,
            Item: product
        };

        await ddbDocClient.send(new PutCommand(params));
        return {
            statusCode: 201,
            body: JSON.stringify(product)
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};
