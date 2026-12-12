import Cards from '@cloudscape-design/components/cards'
import ContentLayout from '@cloudscape-design/components/content-layout'
import Header from '@cloudscape-design/components/header'
import Link from '@cloudscape-design/components/link'
import { useFollow } from '../hooks/useFollow'

const services = [
  { name: 'S3', href: '/s3', description: 'バケットとオブジェクトの管理' },
  { name: 'SQS', href: '/sqs', description: 'キューとメッセージの管理' },
  { name: 'DynamoDB', href: '/dynamodb', description: 'テーブルとアイテムの管理' },
]

export function HomePage() {
  const follow = useFollow()

  return (
    <ContentLayout header={<Header variant="h1">AWS Emulator</Header>}>
      <Cards
        items={services}
        trackBy="name"
        // 狭い画面では 1 列にする
        cardsPerRow={[{ cards: 1 }, { minWidth: 500, cards: 3 }]}
        cardDefinition={{
          header: item => (
            <Link
              href={item.href}
              variant="primary"
              fontSize="heading-m"
              onFollow={follow}
            >
              {item.name}
            </Link>
          ),
          sections: [{ id: 'description', content: item => item.description }],
        }}
      />
    </ContentLayout>
  )
}
