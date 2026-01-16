const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, UpdateCommand, GetCommand} = require('@aws-sdk/lib-dynamodb');
const { validate } = require('../../validate');
const { UpdateProductSchema } = require('../../schemas');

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
        const productId = event.pathParameters.id;
        const body = JSON.parse(event.body);
        const updateData = validate(body, UpdateProductSchema);

        const product = await ddbDocClient.send(new GetCommand({
            TableName: process.env.TABLE_NAME,
            Key: {
                id: productId
            }
        }));

        if (!product.Item) {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }

        let updateExpression = 'set';
        const expressionAttributeValues = {};
        const expressionAttributeNames = {};

        Object.keys(updateData).forEach((key, index) => {
            if (key !== 'id') {
                updateExpression += ` #${key} = :${key},`;
                expressionAttributeValues[`:${key}`] = updateData[key];
                expressionAttributeNames[`#${key}`] = key;
            }
        });

        updateExpression = updateExpression.slice(0, -1);

        const params = {
            TableName: process.env.TABLE_NAME,
            Key: { id: productId },
            UpdateExpression: updateExpression,
            ExpressionAttributeValues: expressionAttributeValues,
            ExpressionAttributeNames: expressionAttributeNames,
            ReturnValues: 'ALL_NEW'
        };

        const result = await ddbDocClient.send(new UpdateCommand(params));

        if (!result.Attributes) {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }
        return {
            statusCode: 200,
            body: JSON.stringify(result.Attributes)
        };
    } catch (error) {
        if (error.code === 'ConditionalCheckFailedException') {
            return {
                statusCode: 404,
                body: JSON.stringify({ error: 'Product not found' })
            };
        }
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};
