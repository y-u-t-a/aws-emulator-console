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
      buttonText="キュー削除"
      header="SQSキュー削除"
      description="以下のキューを削除します。キュー内のメッセージもすべて失われます。よろしいですか？"
      targets={names}
      confirmText="削除"
      disabled={names.length === 0}
      onConfirm={deleteQueues}
    />
  )
}
