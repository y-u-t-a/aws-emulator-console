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
      buttonText="バケット削除"
      header="S3バケット削除"
      description="以下のバケットを削除します。バケット内のオブジェクトもすべて削除されます。よろしいですか？"
      targets={names}
      confirmText="削除"
      disabled={names.length === 0}
      onConfirm={deleteBuckets}
    />
  )
}
