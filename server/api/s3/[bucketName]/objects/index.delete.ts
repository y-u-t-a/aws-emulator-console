import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { deleteObjectByKey } from '#server/utils/s3'
import { deleteS3ObjectsApiRequestSchema } from '#shared/schema/s3'

export default defineHandler(async (event) => {
  const bucketName = getRouterParam(event, 'bucketName')

  if (!bucketName) {
    throw new HTTPError({
      status: 400,
      message: 'バケット名を指定してください',
    })
  }

  const result = await readValidatedBody(event, v.safeParser(deleteS3ObjectsApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { keys } = result.output

  const failures: { key: string, message: string }[] = []
  for (const key of keys) {
    try {
      await deleteObjectByKey(bucketName, key)
    } catch (e) {
      failures.push({
        key,
        message: e instanceof Error ? e.message : 'オブジェクトの削除に失敗しました',
      })
    }
  }

  if (failures.length > 0) {
    throw new HTTPError({
      status: 500,
      message: failures.map(f => `${f.key}: ${f.message}`).join(', '),
    })
  }

  return { keys }
})
