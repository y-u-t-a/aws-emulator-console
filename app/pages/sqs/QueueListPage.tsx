import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Header from '@cloudscape-design/components/header'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Table from '@cloudscape-design/components/table'
import type { SqsQueue } from '#shared/model/sqs'
import { QueueDeleteButton } from '../../components/sqs/QueueDeleteButton'
import { QueuePurgeButton } from '../../components/sqs/QueuePurgeButton'
import { QueueTypeBadge } from '../../components/sqs/QueueTypeBadge'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { sqsQueueCreatePath, sqsQueuePath } from '../../utils/paths'

export function QueueListPage() {
  const follow = useFollow()
  const { data: queues, error, loading, refresh } = useFetch<SqsQueue[]>('/api/sqs/queues')
  const [selected, setSelected] = useState<SqsQueue[]>([])

  function reload() {
    setSelected([])
    refresh()
  }

  return (
    <SpaceBetween size="m">
      {error && (
        <Alert
          type="error"
          header="キュー一覧の取得に失敗しました"
        >
          {error.message}
        </Alert>
      )}
      <Table
        variant="full-page"
        items={queues ?? []}
        loading={loading}
        loadingText="読み込み中"
        trackBy="Name"
        selectionType="multi"
        selectedItems={selected}
        onSelectionChange={({ detail }) => setSelected(detail.selectedItems)}
        ariaLabels={{
          allItemsSelectionLabel: () => 'すべてのキューを選択',
          itemSelectionLabel: (_, item) => `${item.Name} を選択`,
          selectionGroupLabel: 'キューの選択',
        }}
        columnDefinitions={[
          {
            id: 'name',
            header: 'キュー名',
            cell: item => (
              <Link
                href={sqsQueuePath(item.Name)}
                onFollow={follow}
              >
                {item.Name}
              </Link>
            ),
          },
          { id: 'type', header: 'タイプ', cell: item => <QueueTypeBadge type={item.Type} /> },
          { id: 'messages', header: 'メッセージ数', cell: item => item.ApproximateNumberOfMessages },
          { id: 'notVisible', header: '処理中', cell: item => item.ApproximateNumberOfMessagesNotVisible },
          { id: 'delayed', header: '遅延中', cell: item => item.ApproximateNumberOfMessagesDelayed },
          { id: 'url', header: 'URL', cell: item => item.Url },
        ]}
        empty={<Box textAlign="center">キューがありません</Box>}
        header={(
          <Header
            variant="awsui-h1-sticky"
            counter={queues ? `(${queues.length})` : undefined}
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
                <QueuePurgeButton
                  queues={selected}
                  onPurged={refresh}
                />
                <QueueDeleteButton
                  queues={selected}
                  onDeleted={reload}
                />
                <Button
                  variant="primary"
                  href={sqsQueueCreatePath}
                  onFollow={follow}
                >
                  キューを作成
                </Button>
              </SpaceBetween>
            )}
          >
            キュー
          </Header>
        )}
      />
    </SpaceBetween>
  )
}
