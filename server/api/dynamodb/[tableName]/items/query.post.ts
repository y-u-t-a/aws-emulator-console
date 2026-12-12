import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { queryItems } from '#server/utils/dynamodb'
import { queryDynamoDbItemsApiRequestSchema } from '#shared/schema/dynamodb'

export default defineHandler(async (event) => {
  const tableName = getRouterParam(event, 'tableName')
  if (!tableName) {
    throw new HTTPError({ status: 400, message: 'テーブル名が指定されていません' })
  }

  const result = await readValidatedBody(event, v.safeParser(queryDynamoDbItemsApiRequestSchema))
  if (!result.success) {
    throw new HTTPError({ status: 400, message: result.issues[0]?.message ?? 'リクエストが不正です' })
  }

  try {
    return await queryItems(tableName, result.output)
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'Query に失敗しました',
    })
  }
})
