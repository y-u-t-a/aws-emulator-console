import { useState } from 'react'
import { useParams } from 'react-router'
import Alert from '@cloudscape-design/components/alert'
import Button from '@cloudscape-design/components/button'
import Container from '@cloudscape-design/components/container'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Header from '@cloudscape-design/components/header'
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { SqsMessage, SqsQueueDetail } from '#shared/model/sqs'
import { MessageList } from '../../components/sqs/MessageList'
import { MessageReceiveControls } from '../../components/sqs/MessageReceiveControls'
import { MessageSendButton } from '../../components/sqs/MessageSendButton'
import { QueueEditButton } from '../../components/sqs/QueueEditButton'
import { QueueTypeBadge } from '../../components/sqs/QueueTypeBadge'
import { useFetch } from '../../hooks/useFetch'

export function QueueDetailPage() {
  const { queueName = '' } = useParams()
  const { data: queue, error, loading, refresh } = useFetch<SqsQueueDetail>(`/api/sqs/${encodeURIComponent(queueName)}`)
  const [messages, setMessages] = useState<SqsMessage[]>([])

  return (
    <ContentLayout header={<Header variant="h1">{queueName}</Header>}>
      {error
        ? (
            <Alert
              type="error"
              header="キュー情報の取得に失敗しました"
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
                      <SpaceBetween
                        direction="horizontal"
                        size="xs"
                      >
                        <Button
                          iconName="refresh"
                          loading={loading}
                          onClick={refresh}
                        >
                          再読み込み
                        </Button>
                        {queue && (
                          <QueueEditButton
                            queueName={queue.Name}
                            visibilityTimeout={queue.VisibilityTimeout}
                            onUpdated={refresh}
                          />
                        )}
                      </SpaceBetween>
                    )}
                  >
                    キュー情報
                  </Header>
                )}
              >
                {queue && (
                  <KeyValuePairs
                    columns={3}
                    items={[
                      { label: 'タイプ', value: <QueueTypeBadge type={queue.Type} /> },
                      { label: 'URL', value: queue.Url },
                      { label: '可視性タイムアウト', value: `${queue.VisibilityTimeout} 秒` },
                      { label: 'メッセージ数（可視）', value: queue.ApproximateNumberOfMessages },
                      { label: 'メッセージ数（処理中）', value: queue.ApproximateNumberOfMessagesNotVisible },
                      { label: 'メッセージ数（遅延中）', value: queue.ApproximateNumberOfMessagesDelayed },
                      ...(queue.Type === 'fifo'
                        ? [{ label: 'コンテンツベース重複排除', value: queue.ContentBasedDeduplication ? '有効' : '無効' }]
                        : []),
                    ]}
                  />
                )}
              </Container>
              <MessageList
                queueName={queueName}
                messages={messages}
                onMessagesChange={setMessages}
                onDeleted={refresh}
                actions={(
                  <SpaceBetween
                    direction="horizontal"
                    size="xs"
                    alignItems="center"
                  >
                    <MessageReceiveControls
                      queueName={queueName}
                      onReceived={(received) => {
                        setMessages(received)
                        refresh()
                      }}
                    />
                    <MessageSendButton
                      queueName={queueName}
                      fifo={queue?.Type === 'fifo'}
                      contentBasedDeduplication={queue?.ContentBasedDeduplication ?? false}
                      onSent={refresh}
                    />
                  </SpaceBetween>
                )}
              />
            </SpaceBetween>
          )}
    </ContentLayout>
  )
}
