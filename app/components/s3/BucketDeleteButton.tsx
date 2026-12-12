import type { DeleteS3BucketsApiRequest, S3Bucket } from '#shared/model/s3'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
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
      notify({ type: 'success', header: `${targetsLabel('バケット', names)}を削除しました` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('バケット', names)}を削除できませんでした`, content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="バケットを削除"
      resourceName="バケット"
      targets={names}
      question="を完全に削除しますか？"
      consequence="バケット内のオブジェクトもすべて削除されます。"
      confirmText="削除"
      requireConfirmationInput
      disabled={names.length === 0}
      onConfirm={deleteBuckets}
    />
  )
}
