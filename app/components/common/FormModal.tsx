import type { FormEvent, ReactNode } from 'react'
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
  submitDisabled?: boolean
  onDismiss: () => void
  onSubmit: (event?: FormEvent) => void
  children: ReactNode
}

// フッターはフォームの外に描画されるため、送信ボタンは onSubmit を直接呼ぶ。Enter キーでの送信はフォームの submit イベントで受ける
export function FormModal({ visible, header, description, submitText, submitting, submitDisabled, onDismiss, onSubmit, children }: Props) {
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
              disabled={submitDisabled}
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
        onSubmit={onSubmit}
      >
        <SpaceBetween size="m">
          {children}
        </SpaceBetween>
      </form>
    </Modal>
  )
}
