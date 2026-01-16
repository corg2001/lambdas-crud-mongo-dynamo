const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, DeleteCommand } = require('@aws-sdk/lib-dynamodb');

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
        const params = {
            TableName: process.env.TABLE_NAME,
            Key: {
                id: event.pathParameters.id
            },
            ReturnValues: 'ALL_OLD'
        };
        const result = await ddbDocClient.send(new DeleteCommand(params));

        if (!result.Attributes) {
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
    }
};
