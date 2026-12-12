import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import { updateSqsQueueApiRequestSchema } from '#shared/schema/sqs'
import type { UpdateSqsQueueApiRequest } from '#shared/model/sqs'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'
import { VisibilityTimeoutField } from './VisibilityTimeoutField'

type Props = {
  queueName: string
  visibilityTimeout: number
  onUpdated: () => void
}

export function QueueEditButton({ queueName, visibilityTimeout, onUpdated }: Props) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, blur, reset, handleSubmit, formRef } = useValibotForm(updateSqsQueueApiRequestSchema, { visibilityTimeout })

  function open() {
    reset({ visibilityTimeout })
    setVisible(true)
  }

  const submit = handleSubmit(async (output) => {
    setSubmitting(true)
    try {
      await apiFetch(`/api/sqs/${encodeURIComponent(queueName)}`, {
        method: 'PATCH',
        body: { visibilityTimeout: output.visibilityTimeout } satisfies UpdateSqsQueueApiRequest,
      })
      notify({ type: 'success', header: `キュー「${queueName}」の設定を更新しました` })
      setVisible(false)
      onUpdated()
    } catch (e) {
      notify({ type: 'error', header: `キュー「${queueName}」の設定を更新できませんでした`, content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        iconName="settings"
        onClick={open}
      >
        編集
      </Button>
      <FormModal
        visible={visible}
        header="キューの設定を編集"
        submitText="変更を保存"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
        formRef={formRef}
      >
        <VisibilityTimeoutField
          value={values.visibilityTimeout}
          errorText={errors.visibilityTimeout}
          onChange={value => setField('visibilityTimeout', value)}
          onBlur={() => blur('visibilityTimeout')}
        />
      </FormModal>
    </>
  )
}
