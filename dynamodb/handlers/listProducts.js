const { DynamoDBClient } = require('@aws-sdk/client-dynamodb');
const { DynamoDBDocumentClient, ScanCommand } = require('@aws-sdk/lib-dynamodb');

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
        const page = event.queryStringParameters?.page ? parseInt(event.queryStringParameters.page) : 1;
        const limit = event.queryStringParameters?.limit ? parseInt(event.queryStringParameters.limit) : 10;
        const params = {
            TableName: process.env.TABLE_NAME,
            Limit: limit,
            ExclusiveStartKey: event.queryStringParameters?.lastKey ?
                { id: event.queryStringParameters.lastKey } : undefined
        };
        const result = await ddbDocClient.send(new ScanCommand(params));

        return {
            statusCode: 200,
            body: JSON.stringify({
                products: result.Items,
                pagination: {
                    currentPage: page,
                    itemsPerPage: limit,
                    lastKey: result.LastEvaluatedKey?.id
                }
            })
        };
    } catch (error) {
        return {
            statusCode: 500,
            body: JSON.stringify({ error: error.message })
        };
    }
};
