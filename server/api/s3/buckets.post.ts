import { HTTPError, defineHandler } from 'nitro'
import { readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { createBucket } from '#server/utils/s3'
import { createS3BucketApiRequestSchema } from '#shared/schema/s3'

export default defineHandler(async (event) => {
  const result = await readValidatedBody(event, v.safeParser(createS3BucketApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { name } = result.output

  try {
    await createBucket(name)
  } catch (e) {
    if (e instanceof Error && (e.name === 'BucketAlreadyExists' || e.name === 'BucketAlreadyOwnedByYou')) {
      throw new HTTPError({
        status: 409,
        message: `バケット ${name} はすでに存在します`,
      })
    }
    throw new HTTPError({
      status: 500,
      message: e instanceof Error ? e.message : 'バケットの作成に失敗しました',
    })
  }

  return { name }
})
