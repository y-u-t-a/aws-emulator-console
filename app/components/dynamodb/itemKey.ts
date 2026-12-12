import type { DynamoDbItem, DynamoDbTable } from '#shared/model/dynamodb'

export type KeySchema = DynamoDbTable['KeySchema']

export function extractKey(item: DynamoDbItem, keySchema: KeySchema): Record<string, string | number> {
  return Object.fromEntries(
    keySchema
      .map(k => [k.AttributeName, item[k.AttributeName] as string | number])
      .filter(([, v]) => v !== undefined && v !== null),
  )
}

export function itemKeyLabel(item: DynamoDbItem, keySchema: KeySchema): string {
  return Object.values(extractKey(item, keySchema)).join(' / ')
}
