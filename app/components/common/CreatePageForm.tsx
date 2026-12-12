import type { FormEvent, ReactNode, Ref } from 'react'
import Button from '@cloudscape-design/components/button'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Form from '@cloudscape-design/components/form'
import Header from '@cloudscape-design/components/header'
import SpaceBetween from '@cloudscape-design/components/space-between'
import { useFollow } from '../../hooks/useFollow'

type Props = {
  title: string
  cancelHref: string
  submitText: string
  submitting: boolean
  // 入力欄に結びつかないサーバー側のエラー。送信ボタンの上に表示する
  errorText?: string
  onSubmit: (event?: FormEvent) => void
  // useValibotForm の formRef。送信失敗時にエラー欄へフォーカスを移すのに使う
  formRef?: Ref<HTMLFormElement>
  children: ReactNode
}

// Cloudscape の Single page create パターンに沿った作成ページの外枠
export function CreatePageForm({ title, cancelHref, submitText, submitting, errorText, onSubmit, formRef, children }: Props) {
  const follow = useFollow()

  return (
    <ContentLayout header={<Header variant="h1">{title}</Header>}>
      <form
        ref={formRef}
        onSubmit={onSubmit}
      >
        <Form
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
    </ContentLayout>
  )
}
