import Button from '@cloudscape-design/components/button'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DynamoDbTable } from '#shared/model/dynamodb'
import { RefreshButton } from '../../components/common/RefreshButton'
import { ResourceTable } from '../../components/common/ResourceTable'
import { KeySchemaBadges } from '../../components/dynamodb/KeySchemaBadges'
import { TableDeleteButton } from '../../components/dynamodb/TableDeleteButton'
import { TableStatus } from '../../components/dynamodb/TableStatus'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { dynamoDbTableCreatePath, dynamoDbTablePath } from '../../utils/paths'

export function TableListPage() {
  const follow = useFollow()
  const { data: tables, error, loading, refresh } = useFetch<DynamoDbTable[]>('/api/dynamodb/tables')

  return (
    <ResourceTable
      resourceName="テーブル"
      title="テーブル"
      items={tables}
      loading={loading}
      error={error}
      trackBy="Name"
      itemLabel={item => item.Name}
      preferencesKey="dynamodb-tables"
      columnDefinitions={[
        {
          id: 'name',
          header: 'テーブル名',
          cell: item => (
            <Link
              href={dynamoDbTablePath(item.Name)}
              onFollow={follow}
            >
              {item.Name}
            </Link>
          ),
        },
        { id: 'status', header: 'ステータス', cell: item => <TableStatus status={item.Status} /> },
        { id: 'itemCount', header: 'アイテム数', cell: item => item.ItemCount.toLocaleString() },
        { id: 'size', header: 'サイズ', cell: item => `${item.SizeBytes.toLocaleString()} B` },
        { id: 'keySchema', header: 'キースキーマ', cell: item => <KeySchemaBadges keySchema={item.KeySchema} /> },
      ]}
      emptyAction={(
        <Button
          href={dynamoDbTableCreatePath}
          onFollow={follow}
        >
          テーブルを作成
        </Button>
      )}
      actions={({ selectedItems, clearSelection }) => {
        function reload() {
          clearSelection()
          refresh()
        }
        return (
          <SpaceBetween
            direction="horizontal"
            size="xs"
          >
            <RefreshButton
              loading={loading}
              onRefresh={reload}
            />
            <TableDeleteButton
              tables={selectedItems}
              onDeleted={reload}
            />
            <Button
              variant="primary"
              href={dynamoDbTableCreatePath}
              onFollow={follow}
            >
              テーブルを作成
            </Button>
          </SpaceBetween>
        )
      }}
    />
  )
}
