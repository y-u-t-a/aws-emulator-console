import { createBrowserRouter } from 'react-router'
import { AppShell, type RouteHandle } from './components/common/AppShell'
import { HomePage } from './pages/HomePage'
import { BucketListPage } from './pages/s3/BucketListPage'
import { ObjectListPage } from './pages/s3/ObjectListPage'
import { QueueListPage } from './pages/sqs/QueueListPage'
import { QueueCreatePage } from './pages/sqs/QueueCreatePage'
import { QueueDetailPage } from './pages/sqs/QueueDetailPage'
import { TableListPage } from './pages/dynamodb/TableListPage'
import { TableCreatePage } from './pages/dynamodb/TableCreatePage'
import { TableDetailPage } from './pages/dynamodb/TableDetailPage'
import { ItemCreatePage } from './pages/dynamodb/ItemCreatePage'
import {
  dynamoDbItemCreatePath,
  dynamoDbTableCreatePath,
  dynamoDbTablePath,
  s3ObjectsPath,
  sqsQueueCreatePath,
  sqsQueuePath,
} from './utils/paths'

export const router = createBrowserRouter([
  {
    path: '/',
    element: <AppShell />,
    children: [
      { index: true, element: <HomePage /> },
      {
        path: 's3',
        handle: { breadcrumb: () => ({ text: 'S3', href: '/s3' }) } satisfies RouteHandle,
        children: [
          { index: true, element: <BucketListPage />, handle: { contentType: 'table' } satisfies RouteHandle },
          {
            path: ':bucketName/*',
            element: <ObjectListPage />,
            handle: {
              contentType: 'table',
              breadcrumb: ({ bucketName = '', '*': splat = '' }) => {
                const keys = splat.split('/').filter(Boolean)
                return [
                  { text: bucketName, href: s3ObjectsPath(bucketName) },
                  ...keys.map((key, index) => ({
                    text: key,
                    href: s3ObjectsPath(bucketName, keys.slice(0, index + 1)),
                  })),
                ]
              },
            } satisfies RouteHandle,
          },
        ],
      },
      {
        path: 'sqs',
        handle: { breadcrumb: () => ({ text: 'SQS', href: '/sqs' }) } satisfies RouteHandle,
        children: [
          { index: true, element: <QueueListPage />, handle: { contentType: 'table' } satisfies RouteHandle },
          {
            path: 'create',
            element: <QueueCreatePage />,
            handle: {
              breadcrumb: () => ({ text: 'キューを作成', href: sqsQueueCreatePath }),
              contentType: 'form',
            } satisfies RouteHandle,
          },
          {
            path: 'queues/:queueName',
            element: <QueueDetailPage />,
            handle: {
              breadcrumb: ({ queueName = '' }) => ({ text: queueName, href: sqsQueuePath(queueName) }),
            } satisfies RouteHandle,
          },
        ],
      },
      {
        path: 'dynamodb',
        handle: { breadcrumb: () => ({ text: 'DynamoDB', href: '/dynamodb' }) } satisfies RouteHandle,
        children: [
          { index: true, element: <TableListPage />, handle: { contentType: 'table' } satisfies RouteHandle },
          {
            path: 'create',
            element: <TableCreatePage />,
            handle: {
              breadcrumb: () => ({ text: 'テーブルを作成', href: dynamoDbTableCreatePath }),
              contentType: 'form',
            } satisfies RouteHandle,
          },
          {
            path: 'tables/:tableName',
            handle: {
              breadcrumb: ({ tableName = '' }) => ({ text: tableName, href: dynamoDbTablePath(tableName) }),
            } satisfies RouteHandle,
            children: [
              { index: true, element: <TableDetailPage /> },
              {
                path: 'items/new',
                element: <ItemCreatePage />,
                handle: {
                  breadcrumb: ({ tableName = '' }) => ({ text: 'アイテムを作成', href: dynamoDbItemCreatePath(tableName) }),
                  contentType: 'form',
                } satisfies RouteHandle,
              },
            ],
          },
        ],
      },
    ],
  },
])
