import { HTTPError, defineHandler } from 'nitro'
import { readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { createTable } from '#server/utils/dynamodb'
import { createDynamoDbTableApiRequestSchema } from '#shared/schema/dynamodb'

export default defineHandler(async (event) => {
  const result = await readValidatedBody(event, v.safeParser(createDynamoDbTableApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  try {
    await createTable(result.output)
  } catch (e) {
    if (e instanceof Error && e.name === 'ResourceInUseException') {
      throw new HTTPError({
        status: 409,
        message: `テーブル ${result.output.name} はすでに存在します`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'テーブルの作成に失敗しました',
    })
  }

  return { name: result.output.name }
})
