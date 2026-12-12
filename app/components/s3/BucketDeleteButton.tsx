import type { DeleteS3BucketsApiRequest, S3Bucket } from '#shared/model/s3'
import { apiFetch, errorMessage } from '../../utils/api'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'

export function BucketDeleteButton({ buckets, onDeleted }: { buckets: S3Bucket[], onDeleted: () => void }) {
  const notify = useNotify()
  const names = buckets.map(bucket => bucket.Name)

  async function deleteBuckets() {
    try {
      await apiFetch('/api/s3/buckets', {
        method: 'DELETE',
        body: { names } satisfies DeleteS3BucketsApiRequest,
      })
      notify({ type: 'success', header: 'バケットを削除しました', content: names.join(', ') })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: 'バケットの削除に失敗しました', content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="バケットの削除"
      question="以下のバケットを完全に削除しますか？"
      targets={names}
      consequence="バケット内のオブジェクトもすべて削除されます。"
      confirmText="削除"
      requireConfirmationInput
      disabled={names.length === 0}
      onConfirm={deleteBuckets}
    />
  )
}
