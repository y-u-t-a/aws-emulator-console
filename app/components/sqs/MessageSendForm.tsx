import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import Container from '@cloudscape-design/components/container'
import Form from '@cloudscape-design/components/form'
import FormField from '@cloudscape-design/components/form-field'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Textarea from '@cloudscape-design/components/textarea'
import { sendSqsMessageApiRequestSchema } from '#shared/schema/sqs'
import type { SendSqsMessageApiRequest } from '#shared/model/sqs'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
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

// FIFO キューでは入力欄が 3 つになるため、モーダルではなくキュー詳細画面に埋め込む
export function MessageSendForm({ queueName, fifo, contentBasedDeduplication, onSent }: Props) {
  const notify = useNotify()
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState<string>()
  const { values, setField, errors, blur, reset, handleSubmit, formRef } = useValibotForm(sendSqsMessageApiRequestSchema, initialValues)

  const needsDeduplicationId = fifo && !contentBasedDeduplication

  const submit = handleSubmit(async ({ body, messageGroupId, messageDeduplicationId }) => {
    setSubmitting(true)
    setErrorText(undefined)
    try {
      const response = await apiFetch<{ MessageId: string }>(`/api/sqs/${encodeURIComponent(queueName)}/messages`, {
        method: 'POST',
        body: {
          body,
          messageGroupId: fifo ? messageGroupId : undefined,
          messageDeduplicationId: needsDeduplicationId ? messageDeduplicationId : undefined,
        } satisfies SendSqsMessageApiRequest,
      })
      notify({ type: 'success', header: `メッセージを送信しました（メッセージ ID: ${response.MessageId}）` })
      reset(initialValues)
      onSent(response.MessageId)
    } catch (e) {
      setErrorText(errorMessage(e) ?? 'メッセージの送信に失敗しました')
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <Container header={<Header variant="h2">メッセージを送信</Header>}>
      <form
        ref={formRef}
        onSubmit={submit}
      >
        <Form
          variant="embedded"
          errorText={errorText}
          actions={(
            <Button
              variant="primary"
              iconName="send"
              loading={submitting}
            >
              メッセージを送信
            </Button>
          )}
        >
          <SpaceBetween size="l">
            <FormField
              label="メッセージ本文"
              errorText={errors.body}
              stretch
            >
              <Textarea
                value={values.body}
                rows={6}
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
          </SpaceBetween>
        </Form>
      </form>
    </Container>
  )
}
