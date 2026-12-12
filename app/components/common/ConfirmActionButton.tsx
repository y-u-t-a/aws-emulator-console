import { useState } from 'react'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import type { IconProps } from '@cloudscape-design/components/icon'
import Modal from '@cloudscape-design/components/modal'
import SpaceBetween from '@cloudscape-design/components/space-between'

type Props = {
  buttonText: string
  iconName?: IconProps.Name
  header: string
  description: string
  targets: string[]
  confirmText: string
  disabled?: boolean
  // 成功したら true を返す。true のときだけモーダルを閉じる
  onConfirm: () => Promise<boolean>
}

export function ConfirmActionButton({ buttonText, iconName, header, description, targets, confirmText, disabled, onConfirm }: Props) {
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)

  async function confirm() {
    setSubmitting(true)
    try {
      if (await onConfirm()) setVisible(false)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Button
        iconName={iconName}
        disabled={disabled}
        onClick={() => setVisible(true)}
      >
        {buttonText}
      </Button>
      <Modal
        visible={visible}
        header={header}
        onDismiss={() => setVisible(false)}
        footer={(
          <Box float="right">
            <SpaceBetween
              direction="horizontal"
              size="xs"
            >
              <Button
                variant="link"
                onClick={() => setVisible(false)}
              >
                キャンセル
              </Button>
              <Button
                variant="primary"
                loading={submitting}
                disabled={targets.length === 0}
                onClick={confirm}
              >
                {confirmText}
              </Button>
            </SpaceBetween>
          </Box>
        )}
      >
        <SpaceBetween size="s">
          <Box>{description}</Box>
          <ul>
            {targets.map(target => (
              <li key={target}>{target}</li>
            ))}
          </ul>
        </SpaceBetween>
      </Modal>
    </>
  )
}
