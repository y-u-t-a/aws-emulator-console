import StatusIndicator from '@cloudscape-design/components/status-indicator'
import type { DynamoDbTable } from '#shared/model/dynamodb'

export function TableStatus({ status }: { status: DynamoDbTable['Status'] }) {
  return (
    <StatusIndicator type={status === 'ACTIVE' ? 'success' : 'pending'}>
      {status}
    </StatusIndicator>
  )
}
