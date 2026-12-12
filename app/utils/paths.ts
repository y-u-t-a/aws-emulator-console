export function s3ObjectsPath(bucketName: string, objectKeys: string[] = []) {
  return `/s3/${[bucketName, ...objectKeys].map(encodeURIComponent).join('/')}`
}

export function sqsQueuePath(queueName: string) {
  return `/sqs/${encodeURIComponent(queueName)}`
}

export function dynamoDbTablePath(tableName: string) {
  return `/dynamodb/${encodeURIComponent(tableName)}`
}

export function dynamoDbItemCreatePath(tableName: string) {
  return `${dynamoDbTablePath(tableName)}/items/new`
}
