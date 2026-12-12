<script setup lang="ts">
import type { TableColumn } from '@nuxt/ui'
import type { DynamoDbTable } from '~~/shared/model/dynamodb'

const props = defineProps<{
  tables: DynamoDbTable[]
  loading: boolean
}>()

const selected = defineModel<DynamoDbTable[]>('selected', { default: () => [] })

const getRowId = (item: DynamoDbTable) => item.Name
const { rowSelection } = useTableSelection(() => props.tables, getRowId, selected)

const columns: TableColumn<DynamoDbTable>[] = [
  createSelectColumn<DynamoDbTable>(),
  { accessorKey: 'Name', header: 'テーブル名' },
  { accessorKey: 'Status', header: 'ステータス' },
  { accessorKey: 'ItemCount', header: 'アイテム数' },
  { accessorKey: 'SizeBytes', header: 'サイズ' },
  { accessorKey: 'KeySchema', header: 'キースキーマ' },
]
</script>

<template>
  <UTable
    v-model:row-selection="rowSelection"
    :get-row-id="getRowId"
    :data="tables"
    :columns="columns"
    :loading="loading"
  >
    <template #empty>
      <UEmpty
        icon="i-lucide-database"
        title="テーブルがありません"
        variant="naked"
      />
    </template>
    <template #Name-cell="{ row }">
      <ULink :to="{ name: 'dynamodb-tableName', params: { tableName: row.original.Name } }">
        {{ row.original.Name }}
      </ULink>
    </template>
    <template #Status-cell="{ row }">
      <UBadge
        :color="row.original.Status === 'ACTIVE' ? 'success' : 'neutral'"
        variant="subtle"
      >
        {{ row.original.Status }}
      </UBadge>
    </template>
    <template #SizeBytes-cell="{ row }">
      {{ row.original.SizeBytes.toLocaleString() }} B
    </template>
    <template #KeySchema-cell="{ row }">
      <span
        v-for="key in row.original.KeySchema"
        :key="key.AttributeName"
        class="mr-2"
      >
        <UBadge
          :color="key.KeyType === 'HASH' ? 'primary' : 'secondary'"
          variant="outline"
          class="mr-1"
        >
          {{ key.KeyType }}
        </UBadge>{{ key.AttributeName }}
      </span>
    </template>
  </UTable>
</template>
