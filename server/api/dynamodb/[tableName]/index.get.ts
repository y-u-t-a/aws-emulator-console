import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam } from 'nitro/h3'
import { getTableDetail } from '#server/utils/dynamodb'

export default defineHandler(async (event) => {
  const tableName = getRouterParam(event, 'tableName')
  if (!tableName) {
    throw new HTTPError({ status: 400, message: 'テーブル名が指定されていません' })
  }

  try {
    return await getTableDetail(tableName)
  } catch (e) {
    if (e instanceof Error && e.name === 'ResourceNotFoundException') {
      throw new HTTPError({
        status: 404,
        message: `テーブル ${tableName} が見つかりません`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'テーブル情報の取得に失敗しました',
    })
  }
})
