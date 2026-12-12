import type { ReactNode } from 'react'
import Button from '@cloudscape-design/components/button'
import Header from '@cloudscape-design/components/header'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Table from '@cloudscape-design/components/table'
import type { DynamoDbItem } from '#shared/model/dynamodb'
import { useFollow } from '../../hooks/useFollow'
import { dynamoDbItemCreatePath } from '../../utils/paths'
import { TableEmptyState } from '../common/TableEmptyState'
import { ItemDeleteButton } from './ItemDeleteButton'
import { itemKeyLabel, extractKey, type KeySchema } from './itemKey'

type Props = {
  tableName: string
  title: string
  items: DynamoDbItem[]
  // 件数の表示。続きがあり全体の件数がわからないときは「100+」のように渡す
  totalCount: string
  loading: boolean
  error?: { header: string, message: string }
  keySchema: KeySchema
  selected: DynamoDbItem[]
  onSelectionChange: (selected: DynamoDbItem[]) => void
  onDeleted: () => void
  filter?: ReactNode
  pagination?: ReactNode
}

function formatValue(value: DynamoDbItem[string] | undefined) {
  if (value === undefined) return '-'
  if (value === null) return 'null'
  return String(value)
}

export function ItemTable({
  tableName,
  title,
  items,
  totalCount,
  loading,
  error,
  keySchema,
  selected,
  onSelectionChange,
  onDeleted,
  filter,
  pagination,
}: Props) {
  const follow = useFollow()
  const attributeNames = [...new Set(items.flatMap(item => Object.keys(item)))]
  const createPath = dynamoDbItemCreatePath(tableName)

  return (
    <Table<DynamoDbItem>
      items={items}
      loading={loading}
      loadingText="アイテムを読み込み中"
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
              href={createPath}
              onFollow={follow}
            >
              アイテムを作成
            </Button>
          )}
          error={error}
        />
      )}
      header={(
        <Header
          counter={selected.length > 0 ? `(${selected.length}/${totalCount})` : `(${totalCount})`}
          actions={(
            <SpaceBetween
              direction="horizontal"
              size="xs"
            >
              <ItemDeleteButton
                tableName={tableName}
                items={selected}
                keySchema={keySchema}
                onDeleted={onDeleted}
              />
              <Button
                variant="primary"
                href={createPath}
                onFollow={follow}
              >
                アイテムを作成
              </Button>
            </SpaceBetween>
          )}
        >
          {title}
        </Header>
      )}
      filter={filter}
      pagination={pagination}
    />
  )
}
