import { HTTPError, defineHandler } from 'nitro'
import { readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { deleteBucket } from '#server/utils/s3'
import { deleteS3BucketsApiRequestSchema } from '#shared/schema/s3'

export default defineHandler(async (event) => {
  const result = await readValidatedBody(event, v.safeParser(deleteS3BucketsApiRequestSchema))

  if (!result.success) {
    throw new HTTPError({
      status: 400,
      message: result.issues[0]?.message ?? 'リクエストが不正です',
    })
  }

  const { names } = result.output

  const failures: { name: string, message: string }[] = []
  for (const name of names) {
    try {
      await deleteBucket(name)
    } catch (e) {
      failures.push({
        name,
        message: e instanceof Error ? e.message : 'バケットの削除に失敗しました',
      })
    }
  }

  if (failures.length > 0) {
    throw new HTTPError({
      status: 500,
      message: failures.map(f => `${f.name}: ${f.message}`).join(', '),
    })
  }

  return { names }
})
