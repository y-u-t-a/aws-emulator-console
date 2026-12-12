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
    :empty-state="{ icon: 'i-lucide-database', label: 'バケットがありません' }"
  >
    <template #Name-cell="{ row }">
      <RouterLink :to="{ name: 's3-bucketName-objectKeys', params: { bucketName: row.original.Name, objectKeys: [] } }">
        {{ row.original.Name }}
      </RouterLink>
    </template>
  </UTable>
</template>
