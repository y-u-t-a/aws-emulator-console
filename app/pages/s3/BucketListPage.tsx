import { useState } from 'react'
import Alert from '@cloudscape-design/components/alert'
import Box from '@cloudscape-design/components/box'
import Button from '@cloudscape-design/components/button'
import Header from '@cloudscape-design/components/header'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Table from '@cloudscape-design/components/table'
import type { S3Bucket } from '#shared/model/s3'
import { BucketCreateButton } from '../../components/s3/BucketCreateButton'
import { BucketDeleteButton } from '../../components/s3/BucketDeleteButton'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { s3ObjectsPath } from '../../utils/paths'

export function BucketListPage() {
  const follow = useFollow()
  const { data: buckets, error, loading, refresh } = useFetch<S3Bucket[]>('/api/s3/buckets')
  const [selected, setSelected] = useState<S3Bucket[]>([])

  function reload() {
    setSelected([])
    refresh()
  }

  return (
    <SpaceBetween size="m">
      {error && (
        <Alert
          type="error"
          header="バケット一覧の取得に失敗しました"
        >
          {error.message}
        </Alert>
      )}
      <Table
        variant="full-page"
        items={buckets ?? []}
        loading={loading}
        loadingText="読み込み中"
        trackBy="Name"
        selectionType="multi"
        selectedItems={selected}
        onSelectionChange={({ detail }) => setSelected(detail.selectedItems)}
        ariaLabels={{
          allItemsSelectionLabel: () => 'すべてのバケットを選択',
          itemSelectionLabel: (_, item) => `${item.Name} を選択`,
          selectionGroupLabel: 'バケットの選択',
        }}
        columnDefinitions={[
          {
            id: 'name',
            header: 'バケット名',
            cell: item => (
              <Link
                href={s3ObjectsPath(item.Name)}
                onFollow={follow}
              >
                {item.Name}
              </Link>
            ),
          },
          { id: 'creationDate', header: '作成日時', cell: item => item.CreationDate },
        ]}
        empty={<Box textAlign="center">バケットがありません</Box>}
        header={(
          <Header
            variant="awsui-h1-sticky"
            counter={buckets ? `(${buckets.length})` : undefined}
            actions={(
              <SpaceBetween
                direction="horizontal"
                size="xs"
              >
                <Button
                  iconName="refresh"
                  ariaLabel="再読み込み"
                  loading={loading}
                  onClick={reload}
                />
                <BucketDeleteButton
                  buckets={selected}
                  onDeleted={reload}
                />
                <BucketCreateButton onCreated={reload} />
              </SpaceBetween>
            )}
          >
            バケット
          </Header>
        )}
      />
    </SpaceBetween>
  )
}
