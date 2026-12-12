import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import Input from '@cloudscape-design/components/input'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { ReceiveSqsMessagesApiRequest, SqsMessage } from '#shared/model/sqs'
import { apiFetch, errorMessage } from '../../utils/api'
import { useNotify } from '../common/Notifications'

const MAX_MESSAGES = 10

type Props = {
  queueName: string
  onReceived: (messages: SqsMessage[]) => void
}

export function MessageReceiveControls({ queueName, onReceived }: Props) {
  const notify = useNotify()
  const [maxNumberOfMessages, setMaxNumberOfMessages] = useState(String(MAX_MESSAGES))
  const [receiving, setReceiving] = useState(false)

  async function receive() {
    const count = Math.min(Math.max(Math.trunc(Number(maxNumberOfMessages)) || 1, 1), MAX_MESSAGES)
    setReceiving(true)
    try {
      const response = await apiFetch<SqsMessage[]>(`/api/sqs/${encodeURIComponent(queueName)}/messages`, {
        method: 'PUT',
        body: { maxNumberOfMessages: count } satisfies ReceiveSqsMessagesApiRequest,
      })
      if (response.length === 0) {
        notify({ type: 'info', header: '受信できるメッセージはありませんでした' })
      } else {
        notify({ type: 'success', header: `${response.length} 件のメッセージを受信しました` })
      }
      onReceived(response)
    } catch (e) {
      notify({ type: 'error', header: 'メッセージの受信に失敗しました', content: errorMessage(e) })
    } finally {
      setReceiving(false)
    }
  }

  return (
    <SpaceBetween
      direction="horizontal"
      size="xs"
      alignItems="center"
    >
      <Input
        type="number"
        inputMode="numeric"
        ariaLabel="最大受信件数"
        value={maxNumberOfMessages}
        onChange={({ detail }) => setMaxNumberOfMessages(detail.value)}
      />
      <span>件まで</span>
      <Button
        iconName="download"
        loading={receiving}
        onClick={receive}
      >
        メッセージを受信
      </Button>
    </SpaceBetween>
  )
}
