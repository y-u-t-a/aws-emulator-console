import Badge from '@cloudscape-design/components/badge'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { DynamoDbTable } from '#shared/model/dynamodb'

export function KeySchemaBadges({ keySchema }: { keySchema: DynamoDbTable['KeySchema'] }) {
  return (
    <SpaceBetween
      direction="horizontal"
      size="s"
    >
      {keySchema.map(key => (
        <span key={key.AttributeName}>
          <Badge color={key.KeyType === 'HASH' ? 'blue' : 'grey'}>{key.KeyType}</Badge>
          {' '}
          {key.AttributeName}
        </span>
      ))}
    </SpaceBetween>
  )
}
