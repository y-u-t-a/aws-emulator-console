import Button from '@cloudscape-design/components/button'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { S3Bucket } from '#shared/model/s3'
import { ResourceTable } from '../../components/common/ResourceTable'
import { BucketCreateButton } from '../../components/s3/BucketCreateButton'
import { BucketDeleteButton } from '../../components/s3/BucketDeleteButton'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { s3ObjectsPath } from '../../utils/paths'

export function BucketListPage() {
  const follow = useFollow()
  const { data: buckets, error, loading, refresh } = useFetch<S3Bucket[]>('/api/s3/buckets')

  return (
    <ResourceTable
      resourceName="バケット"
      title="バケット"
      items={buckets}
      loading={loading}
      error={error}
      trackBy="Name"
      itemLabel={item => item.Name}
      preferencesKey="s3-buckets"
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
      emptyAction={(
        <BucketCreateButton
          variant="normal"
          onCreated={refresh}
        />
      )}
      actions={({ selectedItems, clearSelection }) => {
        function reload() {
          clearSelection()
          refresh()
        }
        return (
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
              buckets={selectedItems}
              onDeleted={reload}
            />
            <BucketCreateButton
              variant="primary"
              onCreated={reload}
            />
          </SpaceBetween>
        )
      }}
    />
  )
}
