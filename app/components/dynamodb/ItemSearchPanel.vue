<script setup lang="ts">
import type { DynamoDbTableDetail } from '~~/shared/model/dynamodb'

const props = defineProps<{
  tableName: string
  table: DynamoDbTableDetail | null
}>()

const partitionKeyName = computed(() =>
  props.table?.KeySchema.find(k => k.KeyType === 'HASH')?.AttributeName ?? '',
)
const sortKeyName = computed(() =>
  props.table?.KeySchema.find(k => k.KeyType === 'RANGE')?.AttributeName,
)
const keySchema = computed(() => props.table?.KeySchema ?? [])

const tabItems = [
  { label: 'Scan', slot: 'scan' as const },
  { label: 'Query', slot: 'query' as const },
]
</script>

<template>
  <UTabs :items="tabItems">
    <template #scan>
      <DynamodbItemScanPanel
        :table-name="tableName"
        :key-schema="keySchema"
      />
    </template>
    <template #query>
      <DynamodbItemQueryPanel
        :table-name="tableName"
        :partition-key-name="partitionKeyName"
        :sort-key-name="sortKeyName"
        :key-schema="keySchema"
      />
    </template>
  </UTabs>
</template>
