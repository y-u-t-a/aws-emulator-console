import type { PurgeSqsQueuesApiRequest, SqsQueue } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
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
      notify({ type: 'success', header: `${targetsLabel('キュー', names)}のメッセージをクリアしました` })
      onPurged()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('キュー', names)}のメッセージをクリアできませんでした`, content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="メッセージをクリア"
      header="メッセージをクリア"
      resourceName="キュー"
      targets={names}
      question="のメッセージをすべて削除しますか？"
      consequence="処理中のメッセージも削除されます。"
      confirmText="クリア"
      requireConfirmationInput
      disabled={names.length === 0}
      onConfirm={purgeQueues}
    />
  )
}
