import { useState } from 'react'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import { createS3FolderApiRequestSchema } from '#shared/schema/s3'
import type { CreateS3FolderApiRequest } from '#shared/model/s3'
import { useValibotForm } from '../../hooks/useValibotForm'
import { apiFetch, errorMessage } from '../../utils/api'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'

type Props = {
  bucketName: string
  prefix: string
  onCreated: (folderName: string) => void
}

export function FolderCreateButton({ bucketName, prefix, onCreated }: Props) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const { values, setField, errors, blur, reset, handleSubmit, formRef } = useValibotForm(
    createS3FolderApiRequestSchema,
    { bucketName, prefix, folderName: '' },
  )

  function open() {
    reset({ bucketName, prefix, folderName: '' })
    setVisible(true)
  }

  const submit = handleSubmit(async ({ folderName }) => {
    setSubmitting(true)
    try {
      await apiFetch(`/api/s3/${encodeURIComponent(bucketName)}/folders`, {
        method: 'POST',
        body: { bucketName, prefix, folderName } satisfies CreateS3FolderApiRequest,
      })
      notify({ type: 'success', header: `フォルダ「${folderName}」を作成しました` })
      setVisible(false)
      onCreated(folderName)
    } catch (e) {
      notify({ type: 'error', header: `フォルダ「${folderName}」を作成できませんでした`, content: errorMessage(e) })
    } finally {
      setSubmitting(false)
    }
  })

  return (
    <>
      <Button
        iconName="folder"
        onClick={open}
      >
        フォルダを作成
      </Button>
      <FormModal
        visible={visible}
        header="フォルダを作成"
        submitText="フォルダを作成"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={submit}
        formRef={formRef}
      >
        <FormField
          label="フォルダ名"
          constraintText="フォルダ名は 1〜255 文字にする必要があり、スラッシュ (/) は使えません。"
          errorText={errors.folderName}
        >
          <Input
            value={values.folderName}
            placeholder="my-folder"
            autoFocus
            onChange={({ detail }) => setField('folderName', detail.value)}
            onBlur={() => blur('folderName')}
          />
        </FormField>
      </FormModal>
    </>
  )
}
