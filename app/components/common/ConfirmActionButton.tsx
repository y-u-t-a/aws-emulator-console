import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Modal from '@cloudscape-design/components/modal'
import SpaceBetween from '@cloudscape-design/components/space-between'

// Delete with additional confirmation パターンで入力を求める語
const CONFIRMATION_WORD = 'confirm'

type Props = {
  buttonText: string
  // 「〇〇の削除」の形にする
  header: string
  // 「以下の〇〇を完全に削除しますか？」のような問いかけ
  question: string
  targets: string[]
  // 操作によって起きること（配下のデータも消えるなど）。警告として表示する
  consequence?: string
  confirmText: string
  // 影響が大きく元に戻せない操作では、確認の文字入力を求める
  requireConfirmationInput?: boolean
  disabled?: boolean
  // 成功したら true を返す。true のときだけモーダルを閉じる
  onConfirm: () => Promise<boolean>
}

// Cloudscape の Delete パターン（simple / additional confirmation）に沿った確認モーダル付きボタン
export function ConfirmActionButton({
  buttonText,
  header,
  question,
  targets,
  consequence,
  confirmText,
  requireConfirmationInput,
  disabled,
  onConfirm,
}: Props) {
  const [visible, setVisible] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [confirmationInput, setConfirmationInput] = useState('')

  const confirmed = !requireConfirmationInput
    || confirmationInput.trim().toLowerCase() === CONFIRMATION_WORD

  function open() {
    setConfirmationInput('')
    setVisible(true)
  }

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
        disabled={disabled}
        onClick={open}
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
              {/* 確認の文字入力を求める単純なフォームは、送信ボタンを無効にしてよい（Validation パターンの例外） */}
              <Button
                variant="primary"
                loading={submitting}
                disabled={!confirmed}
                onClick={confirm}
              >
                {confirmText}
              </Button>
            </SpaceBetween>
          </Box>
        )}
      >
        <SpaceBetween size="m">
          <Box variant="span">
            {question}
            この操作は元に戻せません。
          </Box>
          <ul>
            {targets.map(target => (
              <li key={target}>
                <Box
                  variant="span"
                  fontWeight="bold"
                >
                  {target}
                </Box>
              </li>
            ))}
          </ul>
          {consequence && (
            <Alert type="warning">{consequence}</Alert>
          )}
          {requireConfirmationInput && (
            <FormField
              label={`誤操作を防ぐため、確認として「${CONFIRMATION_WORD}」と入力してください。`}
            >
              <Input
                value={confirmationInput}
                placeholder={CONFIRMATION_WORD}
                ariaRequired
                onChange={({ detail }) => setConfirmationInput(detail.value)}
              />
            </FormField>
          )}
        </SpaceBetween>
      </Modal>
    </>
  )
}
