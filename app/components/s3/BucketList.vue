<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { S3Bucket } from '~~/shared/model/s3'

const props = defineProps<{
  buckets: S3Bucket[]
  loading: boolean
}>()

const selected = defineModel<S3Bucket[]>('selected', { default: () => [] })

const getRowId = (item: S3Bucket) => item.Name
const { rowSelection } = useTableSelection(() => props.buckets, getRowId, selected)

const columns: TableColumn<S3Bucket>[] = [
  createSelectColumn<S3Bucket>(),
  { accessorKey: 'Name', header: 'バケット名' },
  { accessorKey: 'CreationDate', header: '作成日時' },
]
</script>

<template>
  <UTable
    v-model:row-selection="rowSelection"
    :get-row-id="getRowId"
    :data="buckets ?? []"
    :columns="columns"
    :loading="loading"
  >
    <template #empty>
      <UEmpty
        icon="i-lucide-database"
        title="バケットがありません"
        variant="naked"
      />
    </template>
    <template #Name-cell="{ row }">
      <ULink :to="{ name: 's3-bucketName-objectKeys', params: { bucketName: row.original.Name, objectKeys: [] } }">
        {{ row.original.Name }}
      </ULink>
    </template>
  </UTable>
</template>
