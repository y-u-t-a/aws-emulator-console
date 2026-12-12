import { useRef, useState, type FormEvent } from 'react'
import Button from '@cloudscape-design/components/button'
import FileUpload, { type FileUploadProps } from '@cloudscape-design/components/file-upload'
import FormField from '@cloudscape-design/components/form-field'
import { apiFetch } from '../../utils/api'
import { targetsLabel } from '../../utils/targetsLabel'
import { FormModal } from '../common/FormModal'
import { useNotify } from '../common/Notifications'

type Props = {
  // ページの主要な操作として置くときは primary、空の状態に置くときは normal にする
  variant: 'primary' | 'normal'
  bucketName: string
  prefix: string
  onUploaded: () => void
}

function uniqueByName(files: File[]) {
  const names = new Set<string>()
  return files.filter((file) => {
    if (names.has(file.name)) return false
    names.add(file.name)
    return true
  })
}

export function ObjectUploadButton({ variant, bucketName, prefix, onUploaded }: Props) {
  const notify = useNotify()
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [files, setFiles] = useState<File[]>([])
  const [errorText, setErrorText] = useState<string>()
  const fileUploadRef = useRef<FileUploadProps.Ref>(null)

  function open() {
    setFiles([])
    setErrorText(undefined)
    setVisible(true)
  }

  async function upload(event?: FormEvent) {
    event?.preventDefault()
    if (files.length === 0) {
      setErrorText('アップロードするファイルを選択してください')
      // Validation パターンに合わせ、エラーのある欄にフォーカスを移す
      fileUploadRef.current?.focus()
      return
    }
    setSubmitting(true)
    const succeeded: string[] = []
    const failed: { name: string, message: string }[] = []
    await Promise.all(files.map(async (file) => {
      const form = new FormData()
      form.append('prefix', prefix)
      form.append('file', file, file.name)
      try {
        await apiFetch(`/api/s3/${encodeURIComponent(bucketName)}/objects`, { method: 'POST', body: form })
        succeeded.push(file.name)
      } catch (e) {
        failed.push({ name: file.name, message: e instanceof Error ? e.message : '不明なエラー' })
      }
    }))
    setSubmitting(false)

    if (succeeded.length > 0) {
      notify({ type: 'success', header: `${targetsLabel('ファイル', succeeded)}をアップロードしました` })
    }
    if (failed.length > 0) {
      notify({
        type: 'error',
        header: `${targetsLabel('ファイル', failed.map(f => f.name))}をアップロードできませんでした`,
        content: failed.map(f => `${f.name}: ${f.message}`).join('\n'),
      })
      setFiles(prev => prev.filter(f => failed.some(x => x.name === f.name)))
    } else {
      setVisible(false)
    }
    onUploaded()
  }

  return (
    <>
      <Button
        iconName="upload"
        variant={variant}
        onClick={open}
      >
        アップロード
      </Button>
      <FormModal
        visible={visible}
        header="ファイルをアップロード"
        description={`アップロード先: ${bucketName}/${prefix}`}
        submitText="アップロード"
        submitting={submitting}
        onDismiss={() => setVisible(false)}
        onSubmit={upload}
      >
        <FormField
          label="ファイル"
          errorText={errorText}
        >
          <FileUpload
            ref={fileUploadRef}
            value={files}
            multiple
            showFileSize
            showFileLastModified
            onChange={({ detail }) => {
              setFiles(uniqueByName(detail.value))
              setErrorText(undefined)
            }}
          />
        </FormField>
      </FormModal>
    </>
  )
}
