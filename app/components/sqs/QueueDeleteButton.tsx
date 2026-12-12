import type { DeleteSqsQueuesApiRequest, SqsQueue } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'

export function QueueDeleteButton({ queues, onDeleted }: { queues: SqsQueue[], onDeleted: () => void }) {
  const notify = useNotify()
  const names = queues.map(queue => queue.Name)

  async function deleteQueues() {
    try {
      await apiFetch('/api/sqs/queues', {
        method: 'DELETE',
        body: { names } satisfies DeleteSqsQueuesApiRequest,
      })
      notify({ type: 'success', header: 'キューを削除しました', content: names.join(', ') })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: 'キューの削除に失敗しました', content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="キューを削除"
      resourceName="キュー"
      targets={names}
      question="を完全に削除しますか？"
      consequence="キュー内のメッセージもすべて削除されます。"
      confirmText="削除"
      requireConfirmationInput
      disabled={names.length === 0}
      onConfirm={deleteQueues}
    />
  )
}
