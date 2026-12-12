import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import { createS3BucketApiRequestSchema } from '#shared/schema/s3'
import type { CreateS3BucketApiRequest } from '#shared/model/s3'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'

const initialValues: CreateS3BucketApiRequest = { name: '' }

type Props = {
  // ページの主要な操作として置くときは primary、空の状態に置くときは normal にする
  variant: 'primary' | 'normal'
  onCreated: (bucketName: string) => void
}

export function BucketCreateButton({ variant, onCreated }: Props) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, blur, reset, handleSubmit, formRef } = useValibotForm(createS3BucketApiRequestSchema, initialValues)

  function open() {
    reset(initialValues)
    setVisible(true)
  }

  const submit = handleSubmit(async ({ name }) => {
    setSubmitting(true)
    try {
      await apiFetch('/api/s3/buckets', {
        method: 'POST',
        body: { name } satisfies CreateS3BucketApiRequest,
      })
      notify({ type: 'success', header: `バケット「${name}」を作成しました` })
      setVisible(false)
      onCreated(name)
    } catch (e) {
      notify({ type: 'error', header: `バケット「${name}」を作成できませんでした`, content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        variant={variant}
        onClick={open}
      >
        バケットを作成
      </Button>
      <FormModal
        visible={visible}
        header="バケットを作成"
        submitText="バケットを作成"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
        formRef={formRef}
      >
        <FormField
          label="バケット名"
          constraintText="バケット名は 3〜63 文字にする必要があります。有効な文字は英小文字、数字、ハイフン (-)、ピリオド (.) です。"
          errorText={errors.name}
        >
          <Input
            value={values.name}
            placeholder="my-bucket"
            autoFocus
            onChange={({ detail }) => setField('name', detail.value)}
            onBlur={() => blur('name')}
          />
        </FormField>
      </FormModal>
    </>
  )
}
