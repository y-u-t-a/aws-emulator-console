import type { DeleteS3ObjectsApiRequest, S3Object } from '#shared/model/s3'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'

type Props = {
  bucketName: string
  objects: S3Object[]
  onDeleted: () => void
}

export function ObjectDeleteButton({ bucketName, objects, onDeleted }: Props) {
  const notify = useNotify()
  const keys = objects.map(object => object.Key)

  async function deleteObjects() {
    try {
      await apiFetch(`/api/s3/${encodeURIComponent(bucketName)}/objects`, {
        method: 'DELETE',
        body: { keys } satisfies DeleteS3ObjectsApiRequest,
      })
      notify({ type: 'success', header: `${targetsLabel('オブジェクト', keys)}を削除しました` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('オブジェクト', keys)}を削除できませんでした`, content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="オブジェクトを削除"
      resourceName="オブジェクト"
      targets={keys}
      question="を完全に削除しますか？"
      consequence="フォルダを選んだ場合は、フォルダ内のオブジェクトもすべて削除されます。"
      confirmText="削除"
      requireConfirmationInput
      disabled={keys.length === 0}
      onConfirm={deleteObjects}
    />
  )
}
