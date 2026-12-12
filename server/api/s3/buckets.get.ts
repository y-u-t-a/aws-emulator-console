import { defineHandler } from 'nitro'
import { getBucketList } from '#server/utils/s3'

export default defineHandler(async () => {
  return await getBucketList()
})
