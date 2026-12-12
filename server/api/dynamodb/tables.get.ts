import { defineHandler } from 'nitro'
import { getTableList } from '#server/utils/dynamodb'

export default defineHandler(async () => {
  return await getTableList()
})
