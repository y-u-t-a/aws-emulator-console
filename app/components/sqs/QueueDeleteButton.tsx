import type { DeleteSqsQueuesApiRequest, SqsQueue } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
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
      notify({ type: 'success', header: `${targetsLabel('キュー', names)}を削除しました` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('キュー', names)}を削除できませんでした`, content: errorMessage(e) })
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
