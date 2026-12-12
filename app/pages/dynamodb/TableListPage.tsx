import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Header from '@cloudscape-design/components/header'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Table from '@cloudscape-design/components/table'
import type { DynamoDbTable } from '#shared/model/dynamodb'
import { KeySchemaBadges } from '../../components/dynamodb/KeySchemaBadges'
import { TableDeleteButton } from '../../components/dynamodb/TableDeleteButton'
import { TableStatus } from '../../components/dynamodb/TableStatus'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { dynamoDbTableCreatePath, dynamoDbTablePath } from '../../utils/paths'

export function TableListPage() {
  const follow = useFollow()
  const { data: tables, error, loading, refresh } = useFetch<DynamoDbTable[]>('/api/dynamodb/tables')
  const [selected, setSelected] = useState<DynamoDbTable[]>([])

  function reload() {
    setSelected([])
    refresh()
  }

  return (
    <SpaceBetween size="m">
      {error && (
        <Alert
          type="error"
          header="テーブル一覧の取得に失敗しました"
        >
          {error.message}
        </Alert>
      )}
      <Table
        variant="full-page"
        items={tables ?? []}
        loading={loading}
        loadingText="読み込み中"
        trackBy="Name"
        selectionType="multi"
        selectedItems={selected}
        onSelectionChange={({ detail }) => setSelected(detail.selectedItems)}
        ariaLabels={{
          allItemsSelectionLabel: () => 'すべてのテーブルを選択',
          itemSelectionLabel: (_, item) => `${item.Name} を選択`,
          selectionGroupLabel: 'テーブルの選択',
        }}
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
        empty={<Box textAlign="center">テーブルがありません</Box>}
        header={(
          <Header
            variant="awsui-h1-sticky"
            counter={tables ? `(${tables.length})` : undefined}
            actions={(
              <SpaceBetween
                direction="horizontal"
                size="xs"
              >
                <Button
                  iconName="refresh"
                  ariaLabel="再読み込み"
                  loading={loading}
                  onClick={reload}
                />
                <TableDeleteButton
                  tables={selected}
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
            )}
          >
            テーブル
          </Header>
        )}
      />
    </SpaceBetween>
  )
}
