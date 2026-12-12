import { HTTPError, defineHandler } from 'nitro'
import { readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { createQueue } from '#server/utils/sqs'
import { createSqsQueueApiRequestSchema } from '#shared/schema/sqs'

export default defineHandler(async (event) => {
  const result = await readValidatedBody(event, v.safeParser(createSqsQueueApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { name, fifo, contentBasedDeduplication, visibilityTimeout } = result.output

  try {
    await createQueue(name, fifo, contentBasedDeduplication ?? false, visibilityTimeout)
  } catch (e) {
    if (e instanceof Error && e.name === 'QueueNameExists') {
      throw new HTTPError({
        status: 409,
        message: `キュー ${name} はすでに存在します`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'キューの作成に失敗しました',
    })
  }

  return { name }
})
