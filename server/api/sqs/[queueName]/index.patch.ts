import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { updateQueueAttributes } from '#server/utils/sqs'
import { updateSqsQueueApiRequestSchema } from '#shared/schema/sqs'

export default defineHandler(async (event) => {
  const queueName = getRouterParam(event, 'queueName')
  if (!queueName) {
    throw new HTTPError({ status: 400, message: 'キュー名が指定されていません' })
  }

  const result = await readValidatedBody(event, v.safeParser(updateSqsQueueApiRequestSchema))
  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { visibilityTimeout } = result.output

  try {
    await updateQueueAttributes(queueName, visibilityTimeout)
    return { success: true }
  } catch (e) {
    if (e instanceof Error && e.name === 'QueueDoesNotExist') {
      throw new HTTPError({
        status: 404,
        message: `キュー ${queueName} が見つかりません`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'キュー属性の更新に失敗しました',
    })
  }
})
