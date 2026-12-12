import { useState, type ReactNode } from 'react'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Container from '@cloudscape-design/components/container'
import Header from '@cloudscape-design/components/header'
import ItemCard from '@cloudscape-design/components/item-card'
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
  // 空の状態に置く、見出しの受信ボタンと同じ文言のボタン
  emptyAction: ReactNode
}

export function MessageList({ queueName, messages, onMessagesChange, onDeleted, actions, emptyAction }: Props) {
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
      notify({ type: 'success', header: `メッセージ「${message.MessageId}」を削除しました` })
      onDeleted(message.MessageId)
    } catch (e) {
      notify({ type: 'error', header: `メッセージ「${message.MessageId}」を削除できませんでした`, content: errorMessage(e) })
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
              margin={{ vertical: 'xs' }}
              textAlign="center"
              color="inherit"
            >
              <SpaceBetween size="m">
                <div>
                  <b>メッセージがありません</b>
                  <Box
                    variant="p"
                    color="inherit"
                  >
                    受信したメッセージは、可視性タイムアウトの間ほかのクライアントから見えなくなります。
                  </Box>
                </div>
                {emptyAction}
              </SpaceBetween>
            </Box>
          )
        : (
            // コンテナの中にコンテナを入れず、個々のメッセージは embedded の item card で示す
            <SpaceBetween size="m">
              {messages.map(message => (
                <ItemCard
                  key={message.MessageId}
                  variant="embedded"
                  header={message.MessageId}
                  actions={(
                    <Button
                      variant="icon"
                      iconName="remove"
                      ariaLabel={`メッセージ ${message.MessageId} を削除`}
                      loading={deletingId === message.MessageId}
                      onClick={() => void deleteOne(message)}
                    />
                  )}
                >
                  <SpaceBetween size="s">
                    <KeyValuePairs
                      columns={3}
                      items={[
                        {
                          label: '送信日時',
                          value: message.SentTimestamp ? formatDateTime(new Date(Number(message.SentTimestamp))) : '-',
                        },
                        { label: '受信回数', value: message.ApproximateReceiveCount ?? '-' },
                        ...(message.MessageGroupId
                          ? [{ label: 'メッセージグループ ID', value: message.MessageGroupId }]
                          : []),
                      ]}
                    />
                    <Box variant="pre">{message.Body}</Box>
                  </SpaceBetween>
                </ItemCard>
              ))}
            </SpaceBetween>
          )}
    </Container>
  )
}
