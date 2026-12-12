import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DynamoDbItem, QueryDynamoDbItemsApiRequest } from '#shared/model/dynamodb'
import { apiFetch } from '../../utils/api'
import { ItemDeleteButton } from './ItemDeleteButton'
import { ItemTable } from './ItemTable'
import type { KeySchema } from './itemKey'

type Props = {
  tableName: string
  partitionKeyName: string
  sortKeyName?: string
  keySchema: KeySchema
}

export function ItemQueryPanel({ tableName, partitionKeyName, sortKeyName, keySchema }: Props) {
  const [partitionKeyValue, setPartitionKeyValue] = useState('')
  const [sortKeyValue, setSortKeyValue] = useState('')
  const [limit, setLimit] = useState('100')

  const [items, setItems] = useState<DynamoDbItem[]>([])
  const [selected, setSelected] = useState<DynamoDbItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()

  async function execute() {
    setLoading(true)
    setError(undefined)
    setSelected([])
    try {
      setItems(await apiFetch<DynamoDbItem[]>(`/api/dynamodb/${encodeURIComponent(tableName)}/items/query`, {
        method: 'POST',
        body: {
          partitionKeyName,
          partitionKeyValue,
          sortKeyName: sortKeyName || undefined,
          sortKeyValue: sortKeyValue || undefined,
          limit: Math.min(Math.max(Math.trunc(Number(limit)) || 1, 1), 1000),
        } satisfies QueryDynamoDbItemsApiRequest,
      }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Query に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  return (
    <SpaceBetween size="m">
      {error && (
        <Alert
          type="error"
          header={error}
        />
      )}
      <ItemTable
        items={items}
        loading={loading}
        keySchema={keySchema}
        selected={selected}
        onSelectionChange={setSelected}
        header={(
          <Header
            actions={(
              <ItemDeleteButton
                tableName={tableName}
                items={selected}
                keySchema={keySchema}
                onDeleted={execute}
              />
            )}
          >
            Query 結果
          </Header>
        )}
        filter={(
          <SpaceBetween
            direction="horizontal"
            size="xs"
            alignItems="end"
          >
            <FormField label={`${partitionKeyName}（パーティションキー）`}>
              <Input
                name={partitionKeyName}
                value={partitionKeyValue}
                placeholder={partitionKeyName}
                onChange={({ detail }) => setPartitionKeyValue(detail.value)}
              />
            </FormField>
            {sortKeyName && (
              <FormField label={`${sortKeyName}（ソートキー・省略可）`}>
                <Input
                  value={sortKeyValue}
                  placeholder={sortKeyName}
                  onChange={({ detail }) => setSortKeyValue(detail.value)}
                />
              </FormField>
            )}
            <FormField label="取得件数上限">
              <Input
                type="number"
                inputMode="numeric"
                value={limit}
                onChange={({ detail }) => setLimit(detail.value)}
              />
            </FormField>
            <Button
              variant="primary"
              loading={loading}
              disabled={!partitionKeyValue}
              onClick={execute}
            >
              Query 実行
            </Button>
          </SpaceBetween>
        )}
      />
    </SpaceBetween>
  )
}
