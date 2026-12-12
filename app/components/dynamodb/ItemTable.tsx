import type { ReactNode } from 'react'
import Box from '@cloudscape-design/components/box'
import Table from '@cloudscape-design/components/table'
import type { DynamoDbItem } from '#shared/model/dynamodb'
import { itemKeyLabel, extractKey, type KeySchema } from './itemKey'

type Props = {
  items: DynamoDbItem[]
  loading: boolean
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

export function ItemTable({ items, loading, keySchema, selected, onSelectionChange, header, filter, pagination }: Props) {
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
      empty={<Box textAlign="center">アイテムがありません</Box>}
      header={header}
      filter={filter}
      pagination={pagination}
    />
  )
}
