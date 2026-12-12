import { useEffect, useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Pagination from '@cloudscape-design/components/pagination'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DynamoDbItem, ScanDynamoDbItemsApiRequest } from '#shared/model/dynamodb'
import { apiFetch } from '../../utils/api'
import { ItemTable } from './ItemTable'
import { clampLimit, type KeySchema } from './itemKey'

type ScanResponse = {
  items: DynamoDbItem[]
  lastEvaluatedKey: Record<string, unknown> | undefined
}

type Props = {
  tableName: string
  keySchema: KeySchema
}

const DEFAULT_PAGE_SIZE = '100'

function requestScan(tableName: string, pageSize: string, exclusiveStartKey?: Record<string, unknown>, signal?: AbortSignal) {
  return apiFetch<ScanResponse>(`/api/dynamodb/${encodeURIComponent(tableName)}/items/scan`, {
    method: 'POST',
    body: { limit: clampLimit(pageSize), exclusiveStartKey } satisfies ScanDynamoDbItemsApiRequest,
    signal,
  })
}

function scanErrorMessage(e: unknown) {
  return e instanceof Error ? e.message : 'Scan できませんでした'
}

export function ItemScanPanel({ tableName, keySchema }: Props) {
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE)
  // 取得済みのページ。添字 = ページ番号 - 1
  const [pages, setPages] = useState<ScanResponse[]>([])
  const [currentPage, setCurrentPage] = useState(0)
  // 開いた時点で 1 ページ目を取得するため、取得中から始める
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string>()
  const [selected, setSelected] = useState<DynamoDbItem[]>([])

  const items = pages[currentPage]?.items ?? []

  // 空の状態は取得に成功して 0 件のときだけ示すため、開いた時点で 1 ページ目を取得する
  useEffect(() => {
    const controller = new AbortController()
    requestScan(tableName, DEFAULT_PAGE_SIZE, undefined, controller.signal)
      .then(page => setPages([page]))
      .catch((e: unknown) => {
        if (!controller.signal.aborted) setError(scanErrorMessage(e))
      })
      .finally(() => {
        if (!controller.signal.aborted) setLoading(false)
      })
    return () => controller.abort()
  }, [tableName])

  async function fetchPage(exclusiveStartKey?: Record<string, unknown>) {
    setLoading(true)
    setError(undefined)
    try {
      return await requestScan(tableName, pageSize, exclusiveStartKey)
    } catch (e) {
      setError(scanErrorMessage(e))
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

  // 取得済みの件数。続きのページがあれば全体の件数はわからないため「+」を付ける
  const loadedCount = pages.reduce((sum, page) => sum + page.items.length, 0)
  const hasMore = pages.at(-1)?.lastEvaluatedKey !== undefined

  return (
    <ItemTable
      tableName={tableName}
      title="Scan 結果"
      items={items}
      totalCount={hasMore ? `${loadedCount}+` : String(loadedCount)}
      loading={loading}
      error={error ? { header: 'Scan できませんでした', message: error } : undefined}
      keySchema={keySchema}
      selected={selected}
      onSelectionChange={setSelected}
      onDeleted={() => void execute()}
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
            loading={loading}
            onClick={() => void execute()}
          >
            Scan 実行
          </Button>
        </SpaceBetween>
      )}
      pagination={pages.length > 0 && (
        <Pagination
          currentPageIndex={currentPage + 1}
          pagesCount={pages.length}
          openEnd={hasMore}
          disabled={loading}
          onChange={({ detail }) => goToPage(detail.currentPageIndex - 1)}
        />
      )}
    />
  )
}
