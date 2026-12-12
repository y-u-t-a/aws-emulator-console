import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Textarea from '@cloudscape-design/components/textarea'
import { sendSqsMessageApiRequestSchema } from '#shared/schema/sqs'
import type { SendSqsMessageApiRequest } from '#shared/model/sqs'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'

type Props = {
  queueName: string
  fifo: boolean
  contentBasedDeduplication: boolean
  onSent: (messageId: string) => void
}

const initialValues: SendSqsMessageApiRequest = {
  body: '',
  messageGroupId: '',
  messageDeduplicationId: '',
}

export function MessageSendButton({ queueName, fifo, contentBasedDeduplication, onSent }: Props) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, blur, reset, handleSubmit } = useValibotForm(sendSqsMessageApiRequestSchema, initialValues)

  const needsDeduplicationId = fifo && !contentBasedDeduplication

  function open() {
    reset(initialValues)
    setVisible(true)
  }

  const submit = handleSubmit(async ({ body, messageGroupId, messageDeduplicationId }) => {
    setSubmitting(true)
    try {
      const response = await apiFetch<{ MessageId: string }>(`/api/sqs/${encodeURIComponent(queueName)}/messages`, {
        method: 'POST',
        body: {
          body,
          messageGroupId: fifo ? messageGroupId : undefined,
          messageDeduplicationId: needsDeduplicationId ? messageDeduplicationId : undefined,
        } satisfies SendSqsMessageApiRequest,
      })
      notify({ type: 'success', header: 'メッセージを送信しました', content: response.MessageId })
      setVisible(false)
      onSent(response.MessageId)
    } catch (e) {
      notify({ type: 'error', header: 'メッセージの送信に失敗しました', content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        variant="primary"
        iconName="send"
        onClick={open}
      >
        メッセージを送信
      </Button>
      <FormModal
        visible={visible}
        header="メッセージを送信"
        submitText="メッセージを送信"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
      >
        <FormField
          label="メッセージ本文"
          errorText={errors.body}
          stretch
        >
          <Textarea
            value={values.body}
            rows={6}
            autoFocus
            onChange={({ detail }) => setField('body', detail.value)}
            onBlur={() => blur('body')}
          />
        </FormField>
        {fifo && (
          <FormField
            label="MessageGroupId"
            constraintText="FIFOキューでは同一グループ内で順序が保証されます"
            errorText={errors.messageGroupId}
          >
            <Input
              value={values.messageGroupId ?? ''}
              placeholder="group-1"
              onChange={({ detail }) => setField('messageGroupId', detail.value)}
              onBlur={() => blur('messageGroupId')}
            />
          </FormField>
        )}
        {needsDeduplicationId && (
          <FormField
            label="MessageDeduplicationId"
            constraintText="5分以内に同じIDのメッセージは重複として無視されます"
            errorText={errors.messageDeduplicationId}
          >
            <Input
              value={values.messageDeduplicationId ?? ''}
              placeholder="dedup-1"
              onChange={({ detail }) => setField('messageDeduplicationId', detail.value)}
              onBlur={() => blur('messageDeduplicationId')}
            />
          </FormField>
        )}
      </FormModal>
    </>
  )
}
