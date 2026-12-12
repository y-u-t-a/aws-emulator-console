import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { deleteItems } from '#server/utils/dynamodb'
import { deleteDynamoDbItemsApiRequestSchema } from '#shared/schema/dynamodb'

export default defineHandler(async (event) => {
  const tableName = getRouterParam(event, 'tableName')
  if (!tableName) {
    throw new HTTPError({ status: 400, message: 'テーブル名が指定されていません' })
  }

  const result = await readValidatedBody(event, v.safeParser(deleteDynamoDbItemsApiRequestSchema))
  if (!result.success) {
    throw new HTTPError({ status: 400, message: result.issues[0]?.message ?? 'リクエストが不正です' })
  }

  try {
    await deleteItems(tableName, result.output)
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'アイテムの削除に失敗しました',
    })
  }
})
