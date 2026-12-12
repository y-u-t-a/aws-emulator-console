import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam } from 'nitro/h3'
import { downloadObject } from '#server/utils/s3'

export default defineHandler(async (event) => {
  const bucketName = getRouterParam(event, 'bucketName')
  const rawKey = getRouterParam(event, 'key')

  if (!bucketName) {
    throw new HTTPError({
      status: 400,
      message: 'バケット名を指定してください',
    })
  }

  if (!rawKey) {
    throw new HTTPError({
      status: 400,
      message: 'オブジェクトキーを指定してください',
    })
  }

  const key = decodeURIComponent(rawKey)

  if (key.endsWith('/')) {
    throw new HTTPError({
      status: 400,
      message: 'フォルダはダウンロードできません',
    })
  }

  try {
    const { body, contentType, contentLength } = await downloadObject(bucketName, key)
    const filename = key.split('/').pop() || key

    event.res.headers.set('Content-Type', contentType ?? 'application/octet-stream')
    if (contentLength !== undefined) {
      event.res.headers.set('Content-Length', String(contentLength))
    }
    event.res.headers.set(
      'Content-Disposition',
      `attachment; filename*=UTF-8''${encodeURIComponent(filename)}`,
    )

    return body
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'ファイルのダウンロードに失敗しました',
    })
  }
})
