import type { DynamoDbItem, DynamoDbTable } from '#shared/model/dynamodb'

export type KeySchema = DynamoDbTable['KeySchema']

export function extractKey(item: DynamoDbItem, keySchema: KeySchema): Record<string, string | number> {
  return Object.fromEntries(
    keySchema
      .map(k => [k.AttributeName, item[k.AttributeName] as string | number])
      .filter(([, v]) => v !== undefined && v !== null),
  )
}

// Scan・Query の取得件数の入力値を、API が受け付ける 1〜1000 の整数にする
export function clampLimit(value: string): number {
  return Math.min(Math.max(Math.trunc(Number(value)) || 1, 1), 1000)
}

export function itemKeyLabel(item: DynamoDbItem, keySchema: KeySchema): string {
  return Object.values(extractKey(item, keySchema)).join(' / ')
}
