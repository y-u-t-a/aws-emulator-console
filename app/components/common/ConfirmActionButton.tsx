import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import FormField from '@cloudscape-design/components/form-field'
import Input from '@cloudscape-design/components/input'
import Modal from '@cloudscape-design/components/modal'
import SpaceBetween from '@cloudscape-design/components/space-between'

// Delete with additional confirmation パターンで入力を求める語。ガイドラインに従い UI の言語に合わせる
const CONFIRMATION_WORD = '確認'

type Props = {
  buttonText: string
  // 「〇〇を削除」のように動詞と対象の種類を含める
  header: string
  // 「バケット」のような対象の種類
  resourceName: string
  targets: string[]
  // 対象を表す語に続ける問いかけ（例: 「を完全に削除しますか？」）
  question: string
  // 操作によって起きること（配下のデータも消えるなど）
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
  resourceName,
  targets,
  question,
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
          {/* Reassurance: 1 件なら名前を、複数なら件数と種類を太字で示す */}
          <Box variant="span">
            {targets.length === 1
              ? (
                  <>
                    {resourceName}
                    {' '}
                    <Box variant="strong">{targets[0]}</Box>
                    {' '}
                  </>
                )
              : <Box variant="strong">{`${targets.length} 件の${resourceName}`}</Box>}
            {question}
            この操作は元に戻せません。
          </Box>
          {consequence && (
            // 影響が大きい操作（additional confirmation）は warning、それ以外は info で示す
            <Alert type={requireConfirmationInput ? 'warning' : 'info'}>{consequence}</Alert>
          )}
          {requireConfirmationInput && (
            <FormField
              label={`誤操作を防ぐため、「${CONFIRMATION_WORD}」と入力してください。`}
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
