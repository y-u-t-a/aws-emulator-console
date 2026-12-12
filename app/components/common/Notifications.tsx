import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react'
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

const AUTO_DISMISS_MS = 5000

let nextId = 0

export function NotificationsProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<FlashbarProps.MessageDefinition[]>([])

  const dismiss = useCallback((id: string) => {
    setItems(prev => prev.filter(item => item.id !== id))
  }, [])

  const notify = useCallback((notification: Notification) => {
    const id = String(nextId++)
    setItems(prev => [
      {
        id,
        ...notification,
        dismissible: true,
        dismissLabel: '閉じる',
        onDismiss: () => dismiss(id),
      },
      ...prev,
    ])
    // エラーは読み落とさないよう、利用者が閉じるまで残す
    if (notification.type !== 'error') {
      setTimeout(() => dismiss(id), AUTO_DISMISS_MS)
    }
  }, [dismiss])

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
