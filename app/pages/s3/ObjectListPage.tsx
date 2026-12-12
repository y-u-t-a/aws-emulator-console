import { useParams } from 'react-router'
import Button from '@cloudscape-design/components/button'
import Icon from '@cloudscape-design/components/icon'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import type { S3Object } from '#shared/model/s3'
import { ResourceTable } from '../../components/common/ResourceTable'
import { FolderCreateButton } from '../../components/s3/FolderCreateButton'
import { ObjectDeleteButton } from '../../components/s3/ObjectDeleteButton'
import { ObjectUploadButton } from '../../components/s3/ObjectUploadButton'
import { useFetch } from '../../hooks/useFetch'
import { useFollow } from '../../hooks/useFollow'
import { formatSize } from '../../utils/formatSize'
import { s3ObjectsPath } from '../../utils/paths'

function downloadUrl(object: S3Object) {
  const encodedKey = object.Key.split('/').map(encodeURIComponent).join('/')
  return `/api/s3/${encodeURIComponent(object.Bucket)}/objects/download/${encodedKey}`
}

export function ObjectListPage() {
  const follow = useFollow()
  const { bucketName = '', '*': splat = '' } = useParams()
  const objectKeys = splat.split('/').filter(Boolean)
  const prefix = objectKeys.length === 0 ? '' : `${objectKeys.join('/')}/`

  const apiBase = `/api/s3/${encodeURIComponent(bucketName)}/objects`
  const { data: objects, error, loading, refresh } = useFetch<S3Object[]>(
    prefix === '' ? apiBase : `${apiBase}/${objectKeys.map(encodeURIComponent).join('/')}/`,
  )

  return (
    <ResourceTable
      resourceName="オブジェクト"
      // 見出しはパンくずリストの末尾と一致させる
      title={objectKeys.at(-1) ?? bucketName}
      description={prefix ? `${bucketName}/${prefix}` : undefined}
      items={objects}
      loading={loading}
      error={error}
      trackBy="Key"
      itemLabel={item => item.Key}
      preferencesKey="s3-objects"
      columnDefinitions={[
        {
          id: 'name',
          header: 'オブジェクト名',
          cell: item => item.Type === 'folder'
            ? (
                <Link
                  href={s3ObjectsPath(bucketName, [...objectKeys, item.DisplayObjectName ?? ''])}
                  onFollow={follow}
                >
                  <Icon name="folder" />
                  {' '}
                  {item.DisplayObjectName}
                  /
                </Link>
              )
            : (
                <span>
                  <Icon name="file" />
                  {' '}
                  {item.DisplayObjectName}
                </span>
              ),
        },
        { id: 'size', header: 'サイズ', cell: item => item.Type === 'folder' ? '' : formatSize(item.Size) },
        { id: 'lastModified', header: '最終更新日時', cell: item => item.LastModified },
        {
          id: 'actions',
          header: '',
          cell: item => item.Type === 'file' && (
            <Button
              variant="icon"
              iconName="download"
              ariaLabel="ダウンロード"
              href={downloadUrl(item)}
              download
            />
          ),
        },
      ]}
      emptyAction={(
        <ObjectUploadButton
          variant="normal"
          bucketName={bucketName}
          prefix={prefix}
          onUploaded={refresh}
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
            <ObjectDeleteButton
              bucketName={bucketName}
              objects={selectedItems}
              onDeleted={reload}
            />
            <FolderCreateButton
              bucketName={bucketName}
              prefix={prefix}
              onCreated={reload}
            />
            <ObjectUploadButton
              variant="primary"
              bucketName={bucketName}
              prefix={prefix}
              onUploaded={reload}
            />
          </SpaceBetween>
        )
      }}
    />
  )
}
