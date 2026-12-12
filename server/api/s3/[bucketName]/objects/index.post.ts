import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam } from 'nitro/h3'
import { uploadObject } from '#server/utils/s3'

export default defineHandler(async (event) => {
  const bucketName = getRouterParam(event, 'bucketName')

  if (!bucketName) {
    throw new HTTPError({
      status: 400,
      message: 'バケット名を指定してください',
    })
  }

  const form = await event.req.formData()

  const prefixValue = form.get('prefix')
  const prefix = typeof prefixValue === 'string' ? prefixValue : ''
  const normalizedPrefix = !prefix || prefix.endsWith('/') ? prefix : `${prefix}/`

  const file = form.get('file')
  if (!(file instanceof File) || !file.name) {
    throw new HTTPError({
      status: 400,
      message: 'アップロードするファイルが指定されていません',
    })
  }

  const key = `${normalizedPrefix}${file.name}`

  try {
    await uploadObject(bucketName, key, new Uint8Array(await file.arrayBuffer()), file.type || undefined)
    return { key }
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'ファイルのアップロードに失敗しました',
    })
  }
})
