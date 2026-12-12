// 作成ページ（/sqs/create など）とリソース名が衝突しないよう、詳細ページは queues/・tables/ の下に置く

export function s3ObjectsPath(bucketName: string, objectKeys: string[] = []) {
  return `/s3/${[bucketName, ...objectKeys].map(encodeURIComponent).join('/')}`
}

export const sqsQueueCreatePath = '/sqs/create'

export function sqsQueuePath(queueName: string) {
  return `/sqs/queues/${encodeURIComponent(queueName)}`
}

export const dynamoDbTableCreatePath = '/dynamodb/create'

export function dynamoDbTablePath(tableName: string) {
  return `/dynamodb/tables/${encodeURIComponent(tableName)}`
}

export function dynamoDbItemCreatePath(tableName: string) {
  return `${dynamoDbTablePath(tableName)}/items/new`
}
