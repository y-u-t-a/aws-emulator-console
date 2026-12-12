import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam } from 'nitro/h3'
import { getQueueDetail } from '#server/utils/sqs'

export default defineHandler(async (event) => {
  const queueName = getRouterParam(event, 'queueName')
  if (!queueName) {
    throw new HTTPError({ status: 400, message: 'キュー名が指定されていません' })
  }

  try {
    return await getQueueDetail(queueName)
  } catch (e) {
    if (e instanceof Error && e.name === 'QueueDoesNotExist') {
      throw new HTTPError({
        status: 404,
        message: `キュー ${queueName} が見つかりません`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'キュー情報の取得に失敗しました',
    })
  }
})
