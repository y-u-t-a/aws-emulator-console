import { HTTPError, defineHandler } from 'nitro'
import { readValidatedBody } from 'nitro/h3'
import * as v from 'valibot'
import { purgeQueue } from '#server/utils/sqs'
import { purgeSqsQueuesApiRequestSchema } from '#shared/schema/sqs'

export default defineHandler(async (event) => {
  const result = await readValidatedBody(event, v.safeParser(purgeSqsQueuesApiRequestSchema))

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
      await purgeQueue(name)
    } catch (e) {
      failures.push({
        name,
        message: e instanceof Error ? e.message : 'メッセージのクリアに失敗しました',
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
