import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { sendMessage } from '#server/utils/sqs'
import { sendSqsMessageApiRequestSchema } from '#shared/schema/sqs'

export default defineHandler(async (event) => {
  const queueName = getRouterParam(event, 'queueName')
  if (!queueName) {
    throw new HTTPError({ status: 400, message: 'キュー名が指定されていません' })
  }

  const result = await readValidatedBody(event, v.safeParser(sendSqsMessageApiRequestSchema))
  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { body, messageGroupId, messageDeduplicationId } = result.output

  try {
    return await sendMessage(queueName, body, {
      messageGroupId: messageGroupId || undefined,
      messageDeduplicationId: messageDeduplicationId || undefined,
    })
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'メッセージの送信に失敗しました',
    })
  }
})
