import { useState } from 'react'
import { useNavigate } from 'react-router'
import Checkbox from '@cloudscape-design/components/checkbox'
import Container from '@cloudscape-design/components/container'
import FormField from '@cloudscape-design/components/form-field'
import Header from '@cloudscape-design/components/header'
import Input from '@cloudscape-design/components/input'
import RadioGroup from '@cloudscape-design/components/radio-group'
import SpaceBetween from '@cloudscape-design/components/space-between'
import { createSqsQueueApiRequestSchema } from '#shared/schema/sqs'
import type { CreateSqsQueueApiRequest } from '#shared/model/sqs'
import { CreatePageForm } from '../../components/common/CreatePageForm'
import { useNotify } from '../../components/common/Notifications'
import { VisibilityTimeoutField } from '../../components/sqs/VisibilityTimeoutField'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'

const initialValues: CreateSqsQueueApiRequest = {
  name: '',
  fifo: false,
  contentBasedDeduplication: false,
  visibilityTimeout: 30,
}

export function QueueCreatePage() {
  const navigate = useNavigate()
  const notify = useNotify()
  const [submitting, setSubmitting] = useState(false)
  const [errorText, setErrorText] = useState<string>()
  const { values, setField, errors, blur, handleSubmit, formRef, dirty } = useValibotForm(createSqsQueueApiRequestSchema, initialValues)

  const submit = handleSubmit(async ({ name, fifo, contentBasedDeduplication, visibilityTimeout }) => {
    setSubmitting(true)
    setErrorText(undefined)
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
      navigate('/sqs')
    } catch (e) {
      setErrorText(errorMessage(e) ?? 'キューの作成に失敗しました')
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <CreatePageForm
      title="キューを作成"
      cancelHref="/sqs"
      submitText="キューを作成"
      submitting={submitting}
      dirty={dirty}
      errorText={errorText}
      onSubmit={submit}
      formRef={formRef}
    >
      <Container header={<Header variant="h2">キューの設定</Header>}>
        <SpaceBetween size="l">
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
              onBlur={() => blur('name')}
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
            onBlur={() => blur('visibilityTimeout')}
          />
        </SpaceBetween>
      </Container>
    </CreatePageForm>
  )
}
