import type { ReactNode } from 'react'
import Button from '@cloudscape-design/components/button'
import Table from '@cloudscape-design/components/table'
import type { DynamoDbItem } from '#shared/model/dynamodb'
import { useFollow } from '../../hooks/useFollow'
import { dynamoDbItemCreatePath } from '../../utils/paths'
import { TableEmptyState } from '../common/TableEmptyState'
import { itemKeyLabel, extractKey, type KeySchema } from './itemKey'

type Props = {
  tableName: string
  items: DynamoDbItem[]
  loading: boolean
  error?: { header: string, message: string }
  keySchema: KeySchema
  selected: DynamoDbItem[]
  onSelectionChange: (selected: DynamoDbItem[]) => void
  header: ReactNode
  filter?: ReactNode
  pagination?: ReactNode
}

function formatValue(value: DynamoDbItem[string] | undefined) {
  if (value === undefined) return ''
  if (value === null) return 'null'
  return String(value)
}

export function ItemTable({ tableName, items, loading, error, keySchema, selected, onSelectionChange, header, filter, pagination }: Props) {
  const follow = useFollow()
  const attributeNames = [...new Set(items.flatMap(item => Object.keys(item)))]

  return (
    <Table<DynamoDbItem>
      items={items}
      loading={loading}
      loadingText="読み込み中"
      trackBy={item => JSON.stringify(extractKey(item, keySchema))}
      selectionType="multi"
      selectedItems={selected}
      onSelectionChange={({ detail }) => onSelectionChange(detail.selectedItems)}
      ariaLabels={{
        allItemsSelectionLabel: () => 'すべてのアイテムを選択',
        itemSelectionLabel: (_, item) => `${itemKeyLabel(item, keySchema)} を選択`,
        selectionGroupLabel: 'アイテムの選択',
      }}
      columnDefinitions={attributeNames.map(name => ({
        id: name,
        header: name,
        cell: item => formatValue(item[name]),
      }))}
      empty={(
        <TableEmptyState
          title="アイテムがありません"
          action={(
            <Button
              href={dynamoDbItemCreatePath(tableName)}
              onFollow={follow}
            >
              アイテムを作成
            </Button>
          )}
          error={error}
        />
      )}
      header={header}
      filter={filter}
      pagination={pagination}
    />
  )
}
