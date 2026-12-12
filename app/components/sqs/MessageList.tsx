import { useState, type ReactNode } from 'react'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import KeyValuePairs from '@cloudscape-design/components/key-value-pairs'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DeleteSqsMessageApiRequest, SqsMessage } from '#shared/model/sqs'
import { formatDateTime } from '#shared/util/datetime'
import { apiFetch, errorMessage } from '../../utils/api'
import { useNotify } from '../common/Notifications'

type Props = {
  queueName: string
  messages: SqsMessage[]
  onMessagesChange: (messages: SqsMessage[]) => void
  onDeleted: (messageId: string) => void
  actions: ReactNode
}

export function MessageList({ queueName, messages, onMessagesChange, onDeleted, actions }: Props) {
  const notify = useNotify()
  const [deletingId, setDeletingId] = useState<string>()

  async function deleteOne(message: SqsMessage) {
    setDeletingId(message.MessageId)
    try {
      await apiFetch(`/api/sqs/${encodeURIComponent(queueName)}/messages`, {
        method: 'DELETE',
        body: { receiptHandle: message.ReceiptHandle } satisfies DeleteSqsMessageApiRequest,
      })
      onMessagesChange(messages.filter(m => m.MessageId !== message.MessageId))
      notify({ type: 'success', header: 'メッセージを削除しました', content: message.MessageId })
      onDeleted(message.MessageId)
    } catch (e) {
      notify({ type: 'error', header: 'メッセージの削除に失敗しました', content: errorMessage(e) })
    } finally {
      setDeletingId(undefined)
    }
  }

  return (
    <Container
      header={(
        <Header
          variant="h2"
          counter={`(${messages.length})`}
          actions={actions}
        >
          受信したメッセージ
        </Header>
      )}
    >
      {messages.length === 0
        ? (
            <Box
              textAlign="center"
              color="text-body-secondary"
            >
              「メッセージを受信」を押すと、ここに最大10件まで表示されます。受信後は可視性タイムアウト中、他のクライアントから見えなくなります。
            </Box>
          )
        : (
            <SpaceBetween size="m">
              {messages.map(message => (
                <Container
                  key={message.MessageId}
                  variant="stacked"
                  header={(
                    <Header
                      variant="h3"
                      actions={(
                        <Button
                          iconName="remove"
                          loading={deletingId === message.MessageId}
                          onClick={() => deleteOne(message)}
                        >
                          削除
                        </Button>
                      )}
                    >
                      {message.MessageId}
                    </Header>
                  )}
                >
                  <SpaceBetween size="s">
                    <KeyValuePairs
                      columns={3}
                      items={[
                        ...(message.SentTimestamp
                          ? [{ label: '送信日時', value: formatDateTime(new Date(Number(message.SentTimestamp))) }]
                          : []),
                        ...(message.ApproximateReceiveCount
                          ? [{ label: '受信回数', value: message.ApproximateReceiveCount }]
                          : []),
                        ...(message.MessageGroupId
                          ? [{ label: 'GroupId', value: message.MessageGroupId }]
                          : []),
                      ]}
                    />
                    <Box variant="pre">{message.Body}</Box>
                  </SpaceBetween>
                </Container>
              ))}
            </SpaceBetween>
          )}
    </Container>
  )
}
