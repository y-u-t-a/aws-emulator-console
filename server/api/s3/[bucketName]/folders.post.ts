import { HTTPError, defineHandler } from 'nitro'
import { getRouterParam, readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { createFolder } from '#server/utils/s3'
import { createS3FolderApiRequestSchema } from '#shared/schema/s3'

export default defineHandler(async (event) => {
  const bucketName = getRouterParam(event, 'bucketName')

  if (!bucketName) {
    throw new HTTPError({
      status: 400,
      message: 'バケット名を指定してください',
    })
  }

  const result = await readValidatedBody(event, v.safeParser(createS3FolderApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { prefix, folderName } = result.output

  try {
    const key = await createFolder(bucketName, prefix, folderName)
    return { key }
  } catch (e) {
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'フォルダの作成に失敗しました',
    })
  }
})
