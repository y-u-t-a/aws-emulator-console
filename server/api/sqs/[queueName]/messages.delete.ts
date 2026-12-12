import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { deleteMessage } from '#server/utils/sqs'
import { deleteSqsMessageApiRequestSchema } from '#shared/schema/sqs'

export default defineHandler(async (event) => {
  const queueName = getRouterParam(event, 'queueName')
  if (!queueName) {
    throw new HTTPError({ status: 400, message: 'キュー名が指定されていません' })
  }

  const result = await readValidatedBody(event, v.safeParser(deleteSqsMessageApiRequestSchema))
  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  try {
    await deleteMessage(queueName, result.output.receiptHandle)
    return { success: true }
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'メッセージの削除に失敗しました',
    })
  }
})
