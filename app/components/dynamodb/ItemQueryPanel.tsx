import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import SpaceBetween from '@cloudscape-design/components/space-between'
import { queryDynamoDbItemsApiRequestSchema } from '#shared/schema/dynamodb'
import type { DynamoDbItem, QueryDynamoDbItemsApiRequest } from '#shared/model/dynamodb'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch } from '../../utils/api'
import { ItemTable } from './ItemTable'
import type { KeySchema } from './itemKey'

type Props = {
  tableName: string
  partitionKeyName: string
  sortKeyName?: string
  keySchema: KeySchema
}

export function ItemQueryPanel({ tableName, partitionKeyName, sortKeyName, keySchema }: Props) {
  const { values, setField, errors, blur, handleSubmit, formRef } = useValibotForm(queryDynamoDbItemsApiRequestSchema, {
    partitionKeyName,
    partitionKeyValue: '',
    sortKeyName,
    sortKeyValue: '',
    limit: 100,
  })

  const [items, setItems] = useState<DynamoDbItem[]>([])
  const [selected, setSelected] = useState<DynamoDbItem[]>([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()

  async function query(request: QueryDynamoDbItemsApiRequest) {
    setLoading(true)
    setError(undefined)
    setSelected([])
    try {
      setItems(await apiFetch<DynamoDbItem[]>(`/api/dynamodb/${encodeURIComponent(tableName)}/items/query`, {
        method: 'POST',
        body: {
          ...request,
          sortKeyName: request.sortKeyName || undefined,
          sortKeyValue: request.sortKeyValue || undefined,
        } satisfies QueryDynamoDbItemsApiRequest,
      }))
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Query に失敗しました')
    } finally {
      setLoading(false)
    }
  }

  const execute = handleSubmit(query)

  return (
    <ItemTable
      tableName={tableName}
      title="Query 結果"
      items={items}
      totalCount={String(items.length)}
      loading={loading}
      error={error ? { header: 'Query できませんでした', message: error } : undefined}
      keySchema={keySchema}
      selected={selected}
      onSelectionChange={setSelected}
      onDeleted={() => execute()}
      filter={(
        <form
          ref={formRef}
          onSubmit={execute}
        >
          <SpaceBetween
            direction="horizontal"
            size="xs"
            alignItems="end"
          >
            <FormField
              label={`${partitionKeyName}（パーティションキー）`}
              errorText={errors.partitionKeyValue}
            >
              <Input
                name={partitionKeyName}
                value={values.partitionKeyValue}
                placeholder={partitionKeyName}
                onChange={({ detail }) => setField('partitionKeyValue', detail.value)}
                onBlur={() => blur('partitionKeyValue')}
              />
            </FormField>
            {sortKeyName && (
              <FormField label={`${sortKeyName}（ソートキー・省略可）`}>
                <Input
                  value={values.sortKeyValue ?? ''}
                  placeholder={sortKeyName}
                  onChange={({ detail }) => setField('sortKeyValue', detail.value)}
                />
              </FormField>
            )}
            <FormField
              label="取得件数上限"
              errorText={errors.limit}
            >
              <Input
                type="number"
                inputMode="numeric"
                value={Number.isNaN(values.limit) ? '' : String(values.limit)}
                onChange={({ detail }) => setField('limit', detail.value === '' ? Number.NaN : Number(detail.value))}
                onBlur={() => blur('limit')}
              />
            </FormField>
            <Button loading={loading}>
              Query 実行
            </Button>
          </SpaceBetween>
        </form>
      )}
    />
  )
}
