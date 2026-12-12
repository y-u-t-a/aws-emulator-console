<script setup lang="ts">
import type { BreadcrumbItem, Form, FormSubmitEvent } from '@nuxt/ui'
import { createDynamoDbItemFormSchema } from '#shared/schema/dynamodb'
import type { CreateDynamoDbItemForm, DynamoDbItemField, DynamoDbTableDetail, PutDynamoDbItemApiRequest } from '#shared/model/dynamodb'

const route = useRoute('dynamodb-tableName-items-new')
const tableName = computed(() => route.params.tableName)

const toast = useToast()

const { data: table } = await useFetch<DynamoDbTableDetail>(
  () => `/api/dynamodb/${tableName.value}`,
)

const bread = computed<BreadcrumbItem[]>(() => [
  { label: 'テーブル', to: { name: 'dynamodb' } },
  { label: tableName.value, to: { name: 'dynamodb-tableName', params: { tableName: tableName.value } } },
  { label: 'アイテム作成' },
])

const keySchemaKeys = computed(() =>
  new Set(table.value?.KeySchema.map(k => k.AttributeName) ?? []),
)

function makeInitialFields(): DynamoDbItemField[] {
  if (!table.value) return [{ key: '', type: 'S', value: '' }]
  return table.value.KeySchema.map(k => ({
    key: k.AttributeName,
    type: 'S',
    value: '',
  }))
}

const state = reactive<CreateDynamoDbItemForm>({ fields: [] })
watch(table, () => {
  state.fields = makeInitialFields()
}, { immediate: true })

const formRef = useTemplateRef<Form<CreateDynamoDbItemForm>>('form')

function addField() {
  state.fields.push({ key: '', type: 'S', value: '' })
}

function removeField(index: number) {
  state.fields.splice(index, 1)
  // エラーは行の添字で紐づくため、削除で行がずれる前のエラーを残さない
  formRef.value?.clear()
}

const canSubmit = computed(() =>
  state.fields.length > 0
  && keySchemaKeys.value.size > 0
  && [...keySchemaKeys.value].every(k => state.fields.some(f => f.key === k)),
)

function toItem(fs: DynamoDbItemField[]): Record<string, string | number | boolean | null> {
  const obj: Record<string, string | number | boolean | null> = {}
  for (const f of fs) {
    if (!f.key.trim()) continue
    if (f.type === 'S') obj[f.key] = f.value
    else if (f.type === 'N') obj[f.key] = f.value === '' ? 0 : Number(f.value)
    else if (f.type === 'BOOL') obj[f.key] = f.value === 'true'
    else if (f.type === 'NULL') obj[f.key] = null
  }
  return obj
}

const jsonPreview = computed(() => JSON.stringify(toItem(state.fields), null, 2))

async function submit(event: FormSubmitEvent<CreateDynamoDbItemForm>) {
  try {
    await $fetch(`/api/dynamodb/${tableName.value}/items`, {
      method: 'POST',
      body: { item: toItem(event.data.fields) } satisfies PutDynamoDbItemApiRequest,
    })
    toast.add({ title: 'アイテムを作成しました', color: 'success' })
    await navigateTo({ name: 'dynamodb-tableName', params: { tableName: tableName.value } })
  } catch (e) {
    toast.add({
      title: 'アイテムの作成に失敗しました',
      description: e instanceof Error ? e.message : undefined,
      color: 'error',
    })
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <UBreadcrumb :items="bread" />

    <div class="grid grid-cols-1 md:grid-cols-[65%_35%] gap-6">
      <UForm
        ref="form"
        :schema="createDynamoDbItemFormSchema"
        :state="state"
        class="flex flex-col gap-3"
        @submit="submit"
      >
        <h2 class="font-semibold">
          フィールド
        </h2>

        <DynamodbItemFieldRow
          v-for="(field, index) in state.fields"
          :key="index"
          v-model="state.fields[index]!"
          :name="`fields.${index}`"
          :key-fixed="keySchemaKeys.has(field.key)"
          @remove="removeField(index)"
        />

        <UButton
          icon="i-lucide-plus"
          color="neutral"
          variant="outline"
          size="sm"
          class="self-start"
          @click="addField"
        >
          フィールド追加
        </UButton>

        <div class="flex gap-2 mt-2">
          <UButton
            color="neutral"
            variant="outline"
            :to="{ name: 'dynamodb-tableName', params: { tableName } }"
          >
            キャンセル
          </UButton>
          <UButton
            type="submit"
            color="primary"
            loading-auto
            :disabled="!canSubmit"
          >
            作成
          </UButton>
        </div>
      </UForm>

      <div class="flex flex-col gap-3">
        <h2 class="font-semibold">
          JSON プレビュー
        </h2>
        <pre class="bg-elevated rounded-md p-4 text-sm font-mono overflow-auto">{{ jsonPreview }}</pre>
      </div>
    </div>
  </div>
</template>
