import { useParams } from 'react-router'
import Alert from '@cloudscape-design/components/alert'
import Button from '@cloudscape-design/components/button'
import Container from '@cloudscape-design/components/container'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Header from '@cloudscape-design/components/header'
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Tabs from '@cloudscape-design/components/tabs'
import type { DynamoDbTableDetail } from '#shared/model/dynamodb'
import { ItemQueryPanel } from '../../components/dynamodb/ItemQueryPanel'
import { ItemScanPanel } from '../../components/dynamodb/ItemScanPanel'
import { KeySchemaBadges } from '../../components/dynamodb/KeySchemaBadges'
import { TableStatus } from '../../components/dynamodb/TableStatus'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { dynamoDbItemCreatePath } from '../../utils/paths'

export function TableDetailPage() {
  const follow = useFollow()
  const { tableName = '' } = useParams()
  const { data: table, error, loading, refresh } = useFetch<DynamoDbTableDetail>(`/api/dynamodb/${encodeURIComponent(tableName)}`)

  const keySchema = table?.KeySchema ?? []
  const partitionKeyName = keySchema.find(k => k.KeyType === 'HASH')?.AttributeName ?? ''
  const sortKeyName = keySchema.find(k => k.KeyType === 'RANGE')?.AttributeName

  return (
    <ContentLayout
      header={(
        <Header
          variant="h1"
          actions={(
            <Button
              variant="primary"
              href={dynamoDbItemCreatePath(tableName)}
              onFollow={follow}
            >
              アイテムを作成
            </Button>
          )}
        >
          {tableName}
        </Header>
      )}
    >
      {error
        ? (
            <Alert
              type="error"
              header="テーブル情報の取得に失敗しました"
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
                      <Button
                        iconName="refresh"
                        loading={loading}
                        onClick={refresh}
                      >
                        再読み込み
                      </Button>
                    )}
                  >
                    テーブル情報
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
                        ? [{ label: '作成日時', value: new Date(table.CreatedAt).toLocaleString('ja-JP') }]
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
                                    <strong>{gsi.IndexName}</strong>
                                    <span>
                                      (
                                      {gsi.ItemCount.toLocaleString()}
                                      {' '}
                                      items)
                                    </span>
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
    </ContentLayout>
  )
}
