import type { DeleteDynamoDbTablesApiRequest, DynamoDbTable } from '#shared/model/dynamodb'
import { apiFetch, errorMessage } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
import { ConfirmActionButton } from '../common/ConfirmActionButton'
import { useNotify } from '../common/Notifications'

export function TableDeleteButton({ tables, onDeleted }: { tables: DynamoDbTable[], onDeleted: () => void }) {
  const notify = useNotify()
  const names = tables.map(table => table.Name)

  async function deleteTables() {
    try {
      await apiFetch('/api/dynamodb/tables', {
        method: 'DELETE',
        body: { names } satisfies DeleteDynamoDbTablesApiRequest,
      })
      notify({ type: 'success', header: `${targetsLabel('テーブル', names)}を削除しました` })
      onDeleted()
      return true
    } catch (e) {
      notify({ type: 'error', header: `${targetsLabel('テーブル', names)}を削除できませんでした`, content: errorMessage(e) })
      return false
    }
  }

  return (
    <ConfirmActionButton
      buttonText="削除"
      header="テーブルを削除"
      resourceName="テーブル"
      targets={names}
      question="を完全に削除しますか？"
      consequence="テーブル内のアイテムもすべて削除されます。"
      confirmText="削除"
      requireConfirmationInput
      disabled={names.length === 0}
      onConfirm={deleteTables}
    />
  )
}
