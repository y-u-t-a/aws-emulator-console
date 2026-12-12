import Badge from '@cloudscape-design/components/badge'
import type { SqsQueue } from '#shared/model/sqs'

export function QueueTypeBadge({ type }: { type: SqsQueue['Type'] }) {
  return type === 'fifo'
    ? <Badge color="blue">FIFO</Badge>
    : <Badge color="grey">Standard</Badge>
}
