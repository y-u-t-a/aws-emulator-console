import { defineHandler } from 'nitro'
import { getQueueList } from '#server/utils/sqs'

export default defineHandler(async () => {
  return await getQueueList()
})
