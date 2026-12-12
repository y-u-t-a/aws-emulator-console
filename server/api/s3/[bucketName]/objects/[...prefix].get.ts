import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam } from 'nitro/h3'
import { getObjectList } from '#server/utils/s3'

export default defineHandler(async (event) => {
  const bucketName = getRouterParam(event, 'bucketName')
  const prefix = getRouterParam(event, 'prefix') ?? ''

  if (!bucketName) {
    throw new HTTPError({
      status: 400,
      message: 'バケット名を指定してください',
    })
  }

  try {
    return await getObjectList(bucketName, decodeURIComponent(prefix))
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'オブジェクト一覧の取得に失敗しました',
    })
  }
})
