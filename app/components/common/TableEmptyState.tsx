import type { ReactNode } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import SpaceBetween from '@cloudscape-design/components/space-between'

type Props = {
  title: string
  // 次に取る操作のボタン。作成ボタンと同じ文言の通常ボタンにする
  action?: ReactNode
  // 一覧の取得に失敗したとき、空の状態の代わりに表示する
  error?: { header: string, message: string }
}

// Cloudscape の Empty states パターンに沿ったテーブルの空の状態
export function TableEmptyState({ title, action, error }: Props) {
  if (error) {
    return (
      <Alert
        type="error"
        header={error.header}
      >
        {error.message}
      </Alert>
    )
  }

  return (
    <Box
      margin={{ vertical: 'xs' }}
      textAlign="center"
      color="inherit"
    >
      <SpaceBetween size="m">
        <b>{title}</b>
        {action}
      </SpaceBetween>
    </Box>
  )
}
