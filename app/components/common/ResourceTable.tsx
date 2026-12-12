import { useState, type ReactNode } from 'react'
import { useCollection } from '@cloudscape-design/collection-hooks'
import Button from '@cloudscape-design/components/button'
import CollectionPreferences, { type CollectionPreferencesProps } from '@cloudscape-design/components/collection-preferences'
import Header from '@cloudscape-design/components/header'
import Pagination from '@cloudscape-design/components/pagination'
import Table, { type TableProps } from '@cloudscape-design/components/table'
import TextFilter from '@cloudscape-design/components/text-filter'
import { TableEmptyState } from './TableEmptyState'

type Preferences = {
  pageSize: number
  wrapLines: boolean
  stripedRows: boolean
}

const DEFAULT_PREFERENCES: Preferences = { pageSize: 20, wrapLines: false, stripedRows: false }
const PAGE_SIZE_OPTIONS = [10, 20, 50, 100]

function storageKey(preferencesKey: string) {
  return `table-preferences:${preferencesKey}`
}

// 表示設定は利用者が戻ってきたときに復元できるよう、localStorage に保存する
function loadPreferences(preferencesKey: string): Preferences {
  try {
    const stored: unknown = JSON.parse(localStorage.getItem(storageKey(preferencesKey)) ?? '{}')
    return { ...DEFAULT_PREFERENCES, ...(stored && typeof stored === 'object' ? stored : {}) }
  } catch {
    return DEFAULT_PREFERENCES
  }
}

type Props<T> = {
  // 「バケット」のようなリソースの呼び名。見出し以外の文言の組み立てに使う
  resourceName: string
  title: ReactNode
  description?: string
  items: T[] | undefined
  loading: boolean
  error: Error | undefined
  trackBy: string
  itemLabel: (item: T) => string
  columnDefinitions: TableProps.ColumnDefinition<T>[]
  // 空の状態に置く、作成ボタンと同じ文言の通常ボタン
  emptyAction: ReactNode
  preferencesKey: string
  actions: (selection: { selectedItems: T[], clearSelection: () => void }) => ReactNode
}

// Cloudscape の Table view パターンに沿った一覧（絞り込み・ページ送り・表示設定付き）
export function ResourceTable<T>({
  resourceName,
  title,
  description,
  items,
  loading,
  error,
  trackBy,
  itemLabel,
  columnDefinitions,
  emptyAction,
  preferencesKey,
  actions,
}: Props<T>) {
  const [preferences, setPreferences] = useState(() => loadPreferences(preferencesKey))

  const {
    items: pageItems,
    actions: collectionActions,
    filteredItemsCount,
    collectionProps,
    filterProps,
    paginationProps,
  } = useCollection(items ?? [], {
    filtering: {},
    pagination: { pageSize: preferences.pageSize },
    selection: { trackBy },
  })

  const selectedItems = [...(collectionProps.selectedItems ?? [])]

  // 絞り込みで 0 件になったとき（zero results）と、リソースが 1 件もないとき（empty state）を分ける
  const emptyState = filterProps.filteringText
    ? (
        <TableEmptyState
          title={`一致する${resourceName}がありません`}
          action={<Button onClick={() => collectionActions.setFiltering('')}>フィルターをクリア</Button>}
        />
      )
    : (
        <TableEmptyState
          title={`${resourceName}がありません`}
          action={emptyAction}
          error={error && { header: `${resourceName}一覧の取得に失敗しました`, message: error.message }}
        />
      )

  function confirmPreferences(detail: CollectionPreferencesProps.Preferences) {
    const next: Preferences = {
      pageSize: detail.pageSize ?? preferences.pageSize,
      wrapLines: detail.wrapLines ?? preferences.wrapLines,
      stripedRows: detail.stripedRows ?? preferences.stripedRows,
    }
    localStorage.setItem(storageKey(preferencesKey), JSON.stringify(next))
    setPreferences(next)
  }

  return (
    <Table
      {...collectionProps}
      empty={emptyState}
      variant="full-page"
      items={pageItems}
      loading={loading}
      loadingText={`${resourceName}を読み込み中`}
      selectionType="multi"
      // セルにリンクやボタンがあるため、キーボードでセル間を移動できるようにする
      enableKeyboardNavigation
      renderAriaLive={({ firstIndex, lastIndex, totalItemsCount }) =>
        `${totalItemsCount ?? 0} 件中 ${firstIndex}〜${lastIndex} 件目を表示`}
      wrapLines={preferences.wrapLines}
      stripedRows={preferences.stripedRows}
      ariaLabels={{
        allItemsSelectionLabel: () => `すべての${resourceName}を選択`,
        itemSelectionLabel: (_, item) => `${itemLabel(item)} を選択`,
        selectionGroupLabel: `${resourceName}の選択`,
      }}
      // 先頭列はリソースを識別する列なので、行見出しにする
      columnDefinitions={columnDefinitions.map((column, index) => (index === 0 ? { isRowHeader: true, ...column } : column))}
      header={(
        <Header
          variant="awsui-h1-sticky"
          counter={items && (selectedItems.length > 0 ? `(${selectedItems.length}/${items.length})` : `(${items.length})`)}
          description={description}
          actions={actions({ selectedItems, clearSelection: () => collectionActions.setSelectedItems([]) })}
        >
          {title}
        </Header>
      )}
      filter={(
        <TextFilter
          {...filterProps}
          filteringPlaceholder={`${resourceName}を検索`}
          filteringAriaLabel={`${resourceName}を絞り込む`}
          countText={filterProps.filteringText ? `${filteredItemsCount ?? 0} 件一致` : undefined}
        />
      )}
      pagination={<Pagination {...paginationProps} />}
      preferences={(
        <CollectionPreferences
          title="表示設定"
          confirmLabel="確定"
          cancelLabel="キャンセル"
          preferences={preferences}
          pageSizePreference={{
            title: '1 ページの表示件数',
            options: PAGE_SIZE_OPTIONS.map(value => ({ value, label: `${value} 件` })),
          }}
          wrapLinesPreference={{ label: '行を折り返す', description: 'セル内の長いテキストを折り返して表示する' }}
          stripedRowsPreference={{ label: '縞模様の行', description: '行の背景色を交互に変える' }}
          onConfirm={({ detail }) => confirmPreferences(detail)}
        />
      )}
    />
  )
}
