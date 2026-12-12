import StatusIndicator, { type StatusIndicatorProps } from '@cloudscape-design/components/status-indicator'
import type { DynamoDbTable } from '#shared/model/dynamodb'

// API の値（ACTIVE など）をそのまま出さず、状態を表す短い語にする
const statuses: Record<NonNullable<DynamoDbTable['Status']>, { type: StatusIndicatorProps.Type, text: string }> = {
  ACTIVE: { type: 'success', text: 'アクティブ' },
  CREATING: { type: 'in-progress', text: '作成中' },
  UPDATING: { type: 'in-progress', text: '更新中' },
  DELETING: { type: 'in-progress', text: '削除中' },
  ARCHIVING: { type: 'in-progress', text: 'アーカイブ中' },
  ARCHIVED: { type: 'stopped', text: 'アーカイブ済み' },
  INACCESSIBLE_ENCRYPTION_CREDENTIALS: { type: 'error', text: '暗号化キーにアクセス不可' },
  REPLICATION_NOT_AUTHORIZED: { type: 'error', text: 'レプリケーション未承認' },
}

export function TableStatus({ status }: { status: DynamoDbTable['Status'] }) {
  if (!status) return '-'
  const { type, text } = statuses[status]
  return <StatusIndicator type={type}>{text}</StatusIndicator>
}
