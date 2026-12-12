import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
import { useLocation } from 'react-router'
import Flashbar, { type FlashbarProps } from '@cloudscape-design/components/flashbar'

type Notification = {
  type: 'success' | 'error' | 'info'
  header: string
  content?: string
}

type NotificationsContextValue = {
  items: FlashbarProps.MessageDefinition[]
  notify: (notification: Notification) => void
}

const NotificationsContext = createContext<NotificationsContextValue | null>(null)

// 通知を出した画面のサービス。通知を残すかの判定に使う
type NotificationItem = FlashbarProps.MessageDefinition & { service: string }

let nextId = 0

// URL の先頭のセグメント（s3・sqs・dynamodb、ホームは空文字）をサービスとみなす
function serviceOf(pathname: string) {
  return pathname.split('/')[1] ?? ''
}

// Cloudscape の Flashbar のガイドラインに従い、通知は利用者が閉じるまで同じサービスの画面に残す。
// 関係のない画面（別のサービスやホーム）へ移ったら、前の画面の通知は消す
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const service = serviceOf(useLocation().pathname)
  const [items, setItems] = useState<NotificationItem[]>([])
  const [prevService, setPrevService] = useState(service)

  // サービスが変わった描画で、ほかのサービスの通知を取り除く
  if (service !== prevService) {
    setPrevService(service)
    setItems(prev => prev.filter(item => item.service === service))
  }

  const dismiss = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  const notify = useCallback((notification: Notification) => {
    const id = String(nextId++)
    setItems(prev => [
      {
        id,
        service,
        ...notification,
        // あとから追加した通知は自動では読み上げられないため、ariaRole で支援技術に伝える
        ariaRole: notification.type === 'error' ? 'alert' : 'status',
        dismissible: true,
        dismissLabel: '閉じる',
        onDismiss: () => dismiss(id),
      },
      ...prev,
    ])
  }, [dismiss, service])

  const value = useMemo(() => ({ items, notify }), [items, notify])

  return (
    <NotificationsContext value={value}>
      {children}
    </NotificationsContext>
  )
}

function useNotificationsContext() {
  const context = useContext(NotificationsContext)
  if (!context) throw new Error('NotificationsProvider の内側で使用してください')
  return context
}

export function useNotify() {
  return useNotificationsContext().notify
}

export function NotificationsFlashbar() {
  const { items } = useNotificationsContext()
  return (
    <Flashbar
      items={items}
      stackItems
    />
  )
}
