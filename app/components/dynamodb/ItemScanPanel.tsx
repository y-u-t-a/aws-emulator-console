import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import Pagination from '@cloudscape-design/components/pagination'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DynamoDbItem, ScanDynamoDbItemsApiRequest } from '#shared/model/dynamodb'
import { apiFetch } from '../../utils/api'
import { ItemDeleteButton } from './ItemDeleteButton'
import { ItemTable } from './ItemTable'
import type { KeySchema } from './itemKey'

type ScanResponse = {
  items: DynamoDbItem[]
  lastEvaluatedKey: Record<string, unknown> | undefined
}

type Props = {
  tableName: string
  keySchema: KeySchema
}

export function ItemScanPanel({ tableName, keySchema }: Props) {
  const [pageSize, setPageSize] = useState('100')
  // 取得済みのページ。添字 = ページ番号 - 1
  const [pages, setPages] = useState<ScanResponse[]>([])
  const [currentPage, setCurrentPage] = useState(0)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string>()
  const [selected, setSelected] = useState<DynamoDbItem[]>([])

  const items = pages[currentPage]?.items ?? []

  async function fetchPage(exclusiveStartKey?: Record<string, unknown>) {
    setLoading(true)
    setError(undefined)
    try {
      const limit = Math.min(Math.max(Math.trunc(Number(pageSize)) || 1, 1), 1000)
      return await apiFetch<ScanResponse>(`/api/dynamodb/${encodeURIComponent(tableName)}/items/scan`, {
        method: 'POST',
        body: { limit, exclusiveStartKey } satisfies ScanDynamoDbItemsApiRequest,
      })
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Scan に失敗しました')
      return null
    } finally {
      setLoading(false)
    }
  }

  async function execute() {
    setPages([])
    setCurrentPage(0)
    setSelected([])
    const page = await fetchPage()
    if (page) setPages([page])
  }

  async function goToPage(index: number) {
    setSelected([])
    if (pages[index]) {
      setCurrentPage(index)
      return
    }
    const page = await fetchPage(pages[currentPage]?.lastEvaluatedKey)
    if (!page) return
    setPages(prev => [...prev, page])
    setCurrentPage(index)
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
            Scan 結果
          </Header>
        )}
        filter={(
          <SpaceBetween
            direction="horizontal"
            size="xs"
            alignItems="end"
          >
            <FormField label="ページサイズ">
              <Input
                type="number"
                inputMode="numeric"
                value={pageSize}
                onChange={({ detail }) => setPageSize(detail.value)}
              />
            </FormField>
            <Button
              variant="primary"
              loading={loading}
              onClick={execute}
            >
              Scan 実行
            </Button>
          </SpaceBetween>
        )}
        pagination={pages.length > 0 && (
          <Pagination
            currentPageIndex={currentPage + 1}
            pagesCount={pages.length}
            openEnd={pages[pages.length - 1]?.lastEvaluatedKey !== undefined}
            disabled={loading}
            onChange={({ detail }) => goToPage(detail.currentPageIndex - 1)}
          />
        )}
      />
    </SpaceBetween>
  )
}
