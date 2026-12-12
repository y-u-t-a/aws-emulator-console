import { useParams } from 'react-router'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Tabs from '@cloudscape-design/components/tabs'
import type { DynamoDbTableDetail } from '#shared/model/dynamodb'
import { formatDateTime } from '#shared/util/datetime'
import { RefreshButton } from '../../components/common/RefreshButton'
import { ItemQueryPanel } from '../../components/dynamodb/ItemQueryPanel'
import { ItemScanPanel } from '../../components/dynamodb/ItemScanPanel'
import { KeySchemaBadges } from '../../components/dynamodb/KeySchemaBadges'
import { TableStatus } from '../../components/dynamodb/TableStatus'
import { useFetch } from '../../hooks/useFetch'

export function TableDetailPage() {
  const { tableName = '' } = useParams()
  const { data: table, error, loading, refresh } = useFetch<DynamoDbTableDetail>(`/api/dynamodb/${encodeURIComponent(tableName)}`)

  const keySchema = table?.KeySchema ?? []
  const partitionKeyName = keySchema.find(k => k.KeyType === 'HASH')?.AttributeName ?? ''
  const sortKeyName = keySchema.find(k => k.KeyType === 'RANGE')?.AttributeName

  // Cloudscape の Details page with tabs パターン。ContentLayout は使わず、見出しと内容を縦に並べる。
  // アイテムの作成はテーブル全体ではなくアイテム一覧に対する操作なので、各タブの一覧の見出しに置く
  return (
    <SpaceBetween size="m">
      <Header variant="h1">{tableName}</Header>
      {error
        ? (
            <Alert
              type="error"
              header="テーブルの情報を取得できませんでした"
            >
              {error.message}
            </Alert>
          )
        : (
            <SpaceBetween size="l">
              <Container
                header={(
                  <Header
                    variant="h2"
                    actions={(
                      <RefreshButton
                        loading={loading}
                        onRefresh={refresh}
                      />
                    )}
                  >
                    テーブルの設定
                  </Header>
                )}
              >
                {table && (
                  <KeyValuePairs
                    columns={3}
                    items={[
                      { label: 'ステータス', value: <TableStatus status={table.Status} /> },
                      { label: 'アイテム数', value: table.ItemCount.toLocaleString() },
                      { label: 'サイズ', value: `${table.SizeBytes.toLocaleString()} B` },
                      { label: 'キースキーマ', value: <KeySchemaBadges keySchema={table.KeySchema} /> },
                      { label: 'ARN', value: table.Arn },
                      ...(table.CreatedAt
                        ? [{ label: '作成日時', value: formatDateTime(new Date(table.CreatedAt)) }]
                        : []),
                      ...(table.GlobalSecondaryIndexes.length > 0
                        ? [{
                            label: 'GSI',
                            value: (
                              <SpaceBetween size="xxs">
                                {table.GlobalSecondaryIndexes.map(gsi => (
                                  <SpaceBetween
                                    key={gsi.IndexName}
                                    direction="horizontal"
                                    size="s"
                                  >
                                    <Box variant="strong">{gsi.IndexName}</Box>
                                    <span>{`（${gsi.ItemCount.toLocaleString()} 件）`}</span>
                                    <KeySchemaBadges keySchema={gsi.KeySchema} />
                                  </SpaceBetween>
                                ))}
                              </SpaceBetween>
                            ),
                          }]
                        : []),
                    ]}
                  />
                )}
              </Container>
              {table && (
                <Tabs
                  ariaLabel="アイテムの取得方法"
                  tabs={[
                    {
                      id: 'scan',
                      label: 'Scan',
                      content: (
                        <ItemScanPanel
                          tableName={tableName}
                          keySchema={keySchema}
                        />
                      ),
                    },
                    {
                      id: 'query',
                      label: 'Query',
                      content: (
                        <ItemQueryPanel
                          tableName={tableName}
                          partitionKeyName={partitionKeyName}
                          sortKeyName={sortKeyName}
                          keySchema={keySchema}
                        />
                      ),
                    },
                  ]}
                />
              )}
            </SpaceBetween>
          )}
    </SpaceBetween>
  )
}
