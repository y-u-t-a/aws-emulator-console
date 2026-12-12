import type { DeleteDynamoDbItemsApiRequest, DynamoDbItem } from '#shared/model/dynamodb'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'
import { extractKey, itemKeyLabel, type KeySchema } from './itemKey'

type Props = {
  tableName: string
  items: DynamoDbItem[]
  keySchema: KeySchema
  onDeleted: () => void
}

export function ItemDeleteButton({ tableName, items, keySchema, onDeleted }: Props) {
  const notify = useNotify()
  const labels = items.map(item => itemKeyLabel(item, keySchema))

  async function deleteItems() {
    try {
      await apiFetch(`/api/dynamodb/${encodeURIComponent(tableName)}/items`, {
        method: 'DELETE',
        body: { keys: items.map(item => extractKey(item, keySchema)) } satisfies DeleteDynamoDbItemsApiRequest,
      })
      notify({ type: 'success', header: `${targetsLabel('アイテム', labels)}を削除しました` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('アイテム', labels)}を削除できませんでした`, content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="アイテムを削除"
      resourceName="アイテム"
      targets={labels}
      question="を完全に削除しますか？"
      confirmText="削除"
      disabled={items.length === 0}
      onConfirm={deleteItems}
    />
  )
}
