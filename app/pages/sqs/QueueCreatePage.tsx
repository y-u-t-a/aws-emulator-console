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
      notify({ type: 'success', header: `キュー「${name}」を作成しました` })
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
                { value: 'standard', label: 'Standard', description: 'メッセージを少なくとも 1 回配信します。配信の順序は保証されません。' },
                { value: 'fifo', label: 'FIFO', description: 'メッセージを送信した順序で 1 回だけ配信します。' },
              ]}
              onChange={({ detail }) => setField('fifo', detail.value === 'fifo')}
            />
          </FormField>
          <FormField
            label="キュー名"
            constraintText={values.fifo
              ? 'キュー名は 6〜80 文字で、末尾を .fifo にする必要があります。有効な文字は英数字、ハイフン (-)、アンダースコア (_) です。'
              : 'キュー名は 1〜80 文字にする必要があります。有効な文字は英数字、ハイフン (-)、アンダースコア (_) です。'}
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
