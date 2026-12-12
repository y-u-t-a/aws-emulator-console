import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import Checkbox from '@cloudscape-design/components/checkbox'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import RadioGroup from '@cloudscape-design/components/radio-group'
import { createSqsQueueApiRequestSchema } from '#shared/schema/sqs'
import type { CreateSqsQueueApiRequest } from '#shared/model/sqs'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { VisibilityTimeoutField } from './VisibilityTimeoutField'
import { useNotify } from '../common/Notifications'

const initialValues: CreateSqsQueueApiRequest = {
  name: '',
  fifo: false,
  contentBasedDeduplication: false,
  visibilityTimeout: 30,
}

export function QueueCreateButton({ onCreated }: { onCreated: (queueName: string) => void }) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, reset, handleSubmit } = useValibotForm(createSqsQueueApiRequestSchema, initialValues)

  function open() {
    reset(initialValues)
    setVisible(true)
  }

  const submit = handleSubmit(async ({ name, fifo, contentBasedDeduplication, visibilityTimeout }) => {
    setSubmitting(true)
    try {
      await apiFetch('/api/sqs/queues', {
        method: 'POST',
        body: {
          name,
          fifo,
          contentBasedDeduplication: fifo ? contentBasedDeduplication : false,
          visibilityTimeout,
        } satisfies CreateSqsQueueApiRequest,
      })
      notify({ type: 'success', header: 'キューを作成しました', content: name })
      setVisible(false)
      onCreated(name)
    } catch (e) {
      notify({ type: 'error', header: 'キューの作成に失敗しました', content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        variant="primary"
        onClick={open}
      >
        キュー作成
      </Button>
      <FormModal
        visible={visible}
        header="SQSキュー作成"
        submitText="作成"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
      >
        <FormField
          label="キュー名"
          constraintText={values.fifo
            ? '英数字・ハイフン・アンダースコアで、末尾に ".fifo" が必要です'
            : '80文字以内の英数字・ハイフン・アンダースコア'}
          errorText={errors.name}
        >
          <Input
            value={values.name}
            placeholder={values.fifo ? 'my-queue.fifo' : 'my-queue'}
            autoFocus
            onChange={({ detail }) => setField('name', detail.value)}
          />
        </FormField>
        <FormField label="キュータイプ">
          <RadioGroup
            value={values.fifo ? 'fifo' : 'standard'}
            items={[
              { value: 'standard', label: 'Standard' },
              { value: 'fifo', label: 'FIFO' },
            ]}
            onChange={({ detail }) => setField('fifo', detail.value === 'fifo')}
          />
        </FormField>
        {values.fifo && (
          <FormField label="コンテンツベースの重複排除">
            <Checkbox
              checked={values.contentBasedDeduplication ?? false}
              onChange={({ detail }) => setField('contentBasedDeduplication', detail.checked)}
            >
              メッセージ本文から重複排除IDを生成する
            </Checkbox>
          </FormField>
        )}
        <VisibilityTimeoutField
          value={values.visibilityTimeout}
          errorText={errors.visibilityTimeout}
          onChange={value => setField('visibilityTimeout', value)}
        />
      </FormModal>
    </>
  )
}
