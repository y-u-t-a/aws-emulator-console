import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import Select from '@cloudscape-design/components/select'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { ReceiveSqsMessagesApiRequest, SqsMessage } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { useNotify } from '../common/Notifications'

const MAX_MESSAGES = 10

const countOptions = Array.from({ length: MAX_MESSAGES }, (_, i) => ({ value: String(i + 1), label: `${i + 1} 件` }))

// メッセージの受信。受信ボタンは一覧の見出しと空の状態の両方に置くため、状態をここにまとめる
export function useMessageReceiver(queueName: string, onReceived: (messages: SqsMessage[]) => void) {
  const notify = useNotify()
  const [maxNumberOfMessages, setMaxNumberOfMessages] = useState(MAX_MESSAGES)
  const [receiving, setReceiving] = useState(false)

  async function receive() {
    setReceiving(true)
    try {
      const response = await apiFetch<SqsMessage[]>(`/api/sqs/${encodeURIComponent(queueName)}/messages`, {
        method: 'PUT',
        body: { maxNumberOfMessages } satisfies ReceiveSqsMessagesApiRequest,
      })
      if (response.length === 0) {
        notify({ type: 'info', header: '受信できるメッセージはありませんでした' })
      } else {
        notify({ type: 'success', header: `${response.length} 件のメッセージを受信しました` })
      }
      onReceived(response)
    } catch (e) {
      notify({ type: 'error', header: 'メッセージを受信できませんでした', content: errorMessage(e) })
    } finally {
      setReceiving(false)
    }
  }

  return { maxNumberOfMessages, setMaxNumberOfMessages, receiving, receive }
}

export type MessageReceiver = ReturnType<typeof useMessageReceiver>

export function MessageReceiveButton({ receiver }: { receiver: MessageReceiver }) {
  return (
    <Button
      loading={receiver.receiving}
      onClick={() => void receiver.receive()}
    >
      メッセージを受信
    </Button>
  )
}

export function MessageReceiveControls({ receiver }: { receiver: MessageReceiver }) {
  return (
    <SpaceBetween
      direction="horizontal"
      size="xs"
    >
      {/* 見出しの操作欄で縦の余白がないため、ラベルを選択欄の中に表示する */}
      <Select
        inlineLabelText="最大受信件数"
        options={countOptions}
        selectedOption={countOptions[receiver.maxNumberOfMessages - 1] ?? null}
        onChange={({ detail }) => receiver.setMaxNumberOfMessages(Number(detail.selectedOption.value))}
      />
      <MessageReceiveButton receiver={receiver} />
    </SpaceBetween>
  )
}
