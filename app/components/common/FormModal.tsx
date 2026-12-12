import type { FormEvent, ReactNode, Ref } from 'react'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Modal from '@cloudscape-design/components/modal'
import SpaceBetween from '@cloudscape-design/components/space-between'

type Props = {
  visible: boolean
  header: string
  description?: string
  submitText: string
  submitting: boolean
  onDismiss: () => void
  onSubmit: (event?: FormEvent) => void
  // useValibotForm の formRef。送信失敗時にエラー欄へフォーカスを移すのに使う
  formRef?: Ref<HTMLFormElement>
  children: ReactNode
}

// フッターはフォームの外に描画されるため、送信ボタンは onSubmit を直接呼ぶ。Enter キーでの送信はフォームの submit イベントで受ける
export function FormModal({ visible, header, description, submitText, submitting, onDismiss, onSubmit, formRef, children }: Props) {
  return (
    <Modal
      visible={visible}
      header={header}
      onDismiss={onDismiss}
      footer={(
        <Box float="right">
          <SpaceBetween
            direction="horizontal"
            size="xs"
          >
            <Button
              variant="link"
              formAction="none"
              disabled={submitting}
              onClick={onDismiss}
            >
              キャンセル
            </Button>
            <Button
              variant="primary"
              formAction="none"
              loading={submitting}
              onClick={() => onSubmit()}
            >
              {submitText}
            </Button>
          </SpaceBetween>
        </Box>
      )}
    >
      {description && <Box margin={{ bottom: 's' }}>{description}</Box>}
      <form
        ref={formRef}
        onSubmit={onSubmit}
      >
        <SpaceBetween size="m">
          {children}
        </SpaceBetween>
      </form>
    </Modal>
  )
}
