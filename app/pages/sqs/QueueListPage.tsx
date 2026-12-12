import Button from '@cloudscape-design/components/button'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { SqsQueue } from '#shared/model/sqs'
import { RefreshButton } from '../../components/common/RefreshButton'
import { ResourceTable } from '../../components/common/ResourceTable'
import { QueueDeleteButton } from '../../components/sqs/QueueDeleteButton'
import { QueuePurgeButton } from '../../components/sqs/QueuePurgeButton'
import { QueueTypeBadge } from '../../components/sqs/QueueTypeBadge'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { sqsQueueCreatePath, sqsQueuePath } from '../../utils/paths'

export function QueueListPage() {
  const follow = useFollow()
  const { data: queues, error, loading, refresh } = useFetch<SqsQueue[]>('/api/sqs/queues')

  return (
    <ResourceTable
      resourceName="キュー"
      title="キュー"
      items={queues}
      loading={loading}
      error={error}
      trackBy="Name"
      itemLabel={item => item.Name}
      preferencesKey="sqs-queues"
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
      emptyAction={(
        <Button
          href={sqsQueueCreatePath}
          onFollow={follow}
        >
          キューを作成
        </Button>
      )}
      actions={({ selectedItems, clearSelection }) => {
        function reload() {
          clearSelection()
          refresh()
        }
        return (
          <SpaceBetween
            direction="horizontal"
            size="xs"
          >
            <RefreshButton
              loading={loading}
              onRefresh={reload}
            />
            <QueuePurgeButton
              queues={selectedItems}
              onPurged={refresh}
            />
            <QueueDeleteButton
              queues={selectedItems}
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
        )
      }}
    />
  )
}
