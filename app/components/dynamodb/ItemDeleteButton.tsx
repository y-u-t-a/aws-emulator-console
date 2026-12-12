import type { DeleteDynamoDbItemsApiRequest, DynamoDbItem } from '#shared/model/dynamodb'
import { apiFetch, errorMessage } from '../../utils/api'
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
      notify({ type: 'success', header: 'アイテムを削除しました', content: `${items.length} 件` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: 'アイテムの削除に失敗しました', content: errorMessage(e) })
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
