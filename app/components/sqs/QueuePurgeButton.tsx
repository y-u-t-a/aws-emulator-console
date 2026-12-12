import type { PurgeSqsQueuesApiRequest, SqsQueue } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'

export function QueuePurgeButton({ queues, onPurged }: { queues: SqsQueue[], onPurged: () => void }) {
  const notify = useNotify()
  const names = queues.map(queue => queue.Name)

  async function purgeQueues() {
    try {
      await apiFetch('/api/sqs/queues', {
        method: 'PATCH',
        body: { names } satisfies PurgeSqsQueuesApiRequest,
      })
      notify({ type: 'success', header: 'メッセージをクリアしました', content: names.join(', ') })
      onPurged()
      return true
    } catch (e) {
      notify({ type: 'error', header: 'メッセージのクリアに失敗しました', content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="メッセージクリア"
      header="SQSキューのメッセージクリア"
      description="以下のキューのメッセージをすべて削除します。処理中のメッセージも消えます。よろしいですか？"
      targets={names}
      confirmText="クリア"
      disabled={names.length === 0}
      onConfirm={purgeQueues}
    />
  )
}
