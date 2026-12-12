import { useState } from 'react'
import { useParams } from 'react-router'
import Button from '@cloudscape-design/components/button'
import Header from '@cloudscape-design/components/header'
import Icon from '@cloudscape-design/components/icon'
import Link from '@cloudscape-design/components/link'
import SpaceBetween from '@cloudscape-design/components/space-between'
import Table from '@cloudscape-design/components/table'
import type { S3Object } from '#shared/model/s3'
import { TableEmptyState } from '../../components/common/TableEmptyState'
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
  const [selected, setSelected] = useState<S3Object[]>([])

  function reload() {
    setSelected([])
    refresh()
  }

  return (
    <Table
      variant="full-page"
      items={objects ?? []}
      loading={loading}
      loadingText="読み込み中"
      trackBy="Key"
      selectionType="multi"
      selectedItems={selected}
      onSelectionChange={({ detail }) => setSelected(detail.selectedItems)}
      ariaLabels={{
        allItemsSelectionLabel: () => 'すべてのオブジェクトを選択',
        itemSelectionLabel: (_, item) => `${item.Key} を選択`,
        selectionGroupLabel: 'オブジェクトの選択',
      }}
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
      empty={(
        <TableEmptyState
          title="オブジェクトがありません"
          action={(
            <ObjectUploadButton
              variant="normal"
              bucketName={bucketName}
              prefix={prefix}
              onUploaded={reload}
            />
          )}
          error={error && { header: 'オブジェクト一覧の取得に失敗しました', message: error.message }}
        />
      )}
      header={(
        <Header
          variant="awsui-h1-sticky"
          counter={objects ? `(${objects.length})` : undefined}
          description={prefix ? `${bucketName}/${prefix}` : undefined}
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
              <ObjectDeleteButton
                bucketName={bucketName}
                objects={selected}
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
          )}
        >
          {/* 見出しはパンくずリストの末尾と一致させる */}
          {objectKeys.at(-1) ?? bucketName}
        </Header>
      )}
    />
  )
}
