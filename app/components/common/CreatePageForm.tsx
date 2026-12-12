import { useEffect, type FormEvent, type ReactNode, type Ref } from 'react'
import { useBlocker } from 'react-router'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Form from '@cloudscape-design/components/form'
import Header from '@cloudscape-design/components/header'
import Modal from '@cloudscape-design/components/modal'
import SpaceBetween from '@cloudscape-design/components/space-between'
import { useFollow } from '../../hooks/useFollow'

type Props = {
  title: string
  cancelHref: string
  submitText: string
  submitting: boolean
  // 入力内容が最初の値から変わっているか。変わっていればページを離れる前に確認する
  dirty: boolean
  // 入力欄に結びつかないサーバー側のエラー。送信ボタンの上に表示する
  errorText?: string
  onSubmit: (event?: FormEvent) => void
  // useValibotForm の formRef。送信失敗時にエラー欄へフォーカスを移すのに使う
  formRef?: Ref<HTMLFormElement>
  children: ReactNode
}

// Cloudscape の Single page create パターンに沿った作成ページの外枠。
// 未保存の入力があるときは Communicating unsaved changes パターンに従い、ページを離れる前に確認する
export function CreatePageForm({ title, cancelHref, submitText, submitting, dirty, errorText, onSubmit, formRef, children }: Props) {
  const follow = useFollow()
  // 送信中は、成功後の画面遷移を止めない
  const shouldConfirm = dirty && !submitting
  const blocker = useBlocker(({ currentLocation, nextLocation }) => shouldConfirm && currentLocation.pathname !== nextLocation.pathname)

  // タブを閉じる・再読み込みするなど、ブラウザの操作で離れるときはブラウザの確認ダイアログを出す
  useEffect(() => {
    if (!shouldConfirm) return
    function onBeforeUnload(event: BeforeUnloadEvent) {
      event.preventDefault()
    }
    window.addEventListener('beforeunload', onBeforeUnload)
    return () => window.removeEventListener('beforeunload', onBeforeUnload)
  }, [shouldConfirm])

  return (
    <>
      <form
        ref={formRef}
        onSubmit={onSubmit}
      >
        <Form
          header={<Header variant="h1">{title}</Header>}
          errorText={errorText}
          actions={(
            <SpaceBetween
              direction="horizontal"
              size="xs"
            >
              <Button
                variant="link"
                formAction="none"
                href={cancelHref}
                onFollow={follow}
              >
                キャンセル
              </Button>
              <Button
                variant="primary"
                loading={submitting}
              >
                {submitText}
              </Button>
            </SpaceBetween>
          )}
        >
          {children}
        </Form>
      </form>
      <Modal
        visible={blocker.state === 'blocked'}
        header="ページを離れる"
        onDismiss={() => blocker.reset?.()}
        footer={(
          <Box float="right">
            <SpaceBetween
              direction="horizontal"
              size="xs"
            >
              <Button
                variant="link"
                onClick={() => blocker.reset?.()}
              >
                キャンセル
              </Button>
              <Button
                variant="primary"
                onClick={() => blocker.proceed?.()}
              >
                離れる
              </Button>
            </SpaceBetween>
          </Box>
        )}
      >
        <Alert type="warning">
          このページを離れると、入力した内容は保存されません。
        </Alert>
      </Modal>
    </>
  )
}
