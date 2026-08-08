<script setup lang="ts">
import type { BreadcrumbItem } from '@nuxt/ui'
import type { DynamoDbItem, DynamoDbTableDetail } from '~~/shared/model/dynamodb'
import type { Field, FieldType } from '~~/app/components/dynamodb/ItemFieldRow.vue'

const route = useRoute('dynamodb-tableName-items-new')
const tableName = computed(() => route.params.tableName)

const toast = useToast()
const submitting = ref(false)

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

function makeInitialFields(): Field[] {
  if (!table.value) return [{ key: '', type: 'S', value: '' }]
  return table.value.KeySchema.map(k => ({
    key: k.AttributeName,
    type: 'S' as FieldType,
    value: '',
  }))
}

type Mode = 'form' | 'json'
const modeItems: { label: string, value: Mode }[] = [
  { label: 'フォーム', value: 'form' },
  { label: 'JSON', value: 'json' },
]
const mode = ref<Mode>('form')

// フォームと JSON はそれぞれ独立した入力として保持する。タブを切り替えても互いに上書きしない
const fields = ref<Field[]>([])
const jsonText = ref('')
const jsonTouched = ref(false)

// テーブルを読み込んだときだけ、キースキーマから両方の初期値を作る
watch(table, () => {
  fields.value = makeInitialFields()
  jsonText.value = toJsonText(fields.value)
  jsonTouched.value = false
}, { immediate: true })

const rowRefs = useTemplateRef<{ hasError: boolean, touchAll: () => void }[]>('rows')

function addField() {
  fields.value.push({ key: '', type: 'S', value: '' })
}

function removeField(index: number) {
  fields.value.splice(index, 1)
}

function toItem(fs: Field[]): DynamoDbItem {
  const obj: DynamoDbItem = {}
  for (const f of fs) {
    if (!f.key.trim()) continue
    if (f.type === 'S') obj[f.key] = f.value
    else if (f.type === 'N') obj[f.key] = f.value === '' ? 0 : Number(f.value)
    else if (f.type === 'BOOL') obj[f.key] = f.value === 'true'
    else if (f.type === 'NULL') obj[f.key] = null
  }
  return obj
}

function toJsonText(fs: Field[]): string {
  return JSON.stringify(toItem(fs), null, 2)
}

type ParsedJson = { ok: true, item: DynamoDbItem } | { ok: false, message: string }

const parsedJson = computed<ParsedJson>(() => {
  const text = jsonText.value.trim()
  if (text === '') return { ok: false, message: 'JSON を入力してください' }

  let parsed: unknown
  try {
    parsed = JSON.parse(text)
  } catch (e) {
    return { ok: false, message: e instanceof Error ? e.message : 'JSON の構文が不正です' }
  }

  if (parsed === null || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return { ok: false, message: 'アイテムはオブジェクト（{ ... }）で入力してください' }
  }

  const item = parsed as DynamoDbItem
  for (const key of keySchemaKeys.value) {
    const value = item[key]
    if (value === undefined) return { ok: false, message: `キー属性 ${key} を含めてください` }
    if (typeof value !== 'string' && typeof value !== 'number') {
      return { ok: false, message: `キー属性 ${key} は文字列か数値で指定してください` }
    }
    if (value === '') return { ok: false, message: `キー属性 ${key} の値を入力してください` }
  }

  return { ok: true, item }
})

const jsonError = computed(() =>
  jsonTouched.value && !parsedJson.value.ok ? parsedJson.value.message : null,
)

const canSubmitForm = computed(() =>
  fields.value.length > 0
  && keySchemaKeys.value.size > 0
  && [...keySchemaKeys.value].every(k => fields.value.some(f => f.key === k))
  && !(rowRefs.value?.some(r => r.hasError) ?? false),
)

const canSubmit = computed(() =>
  mode.value === 'form' ? canSubmitForm.value : parsedJson.value.ok,
)

const jsonPreview = computed(() => toJsonText(fields.value))

async function submit() {
  let item: DynamoDbItem
  if (mode.value === 'form') {
    rowRefs.value?.forEach(r => r.touchAll())
    if (!canSubmitForm.value) return
    item = toItem(fields.value)
  } else {
    jsonTouched.value = true
    const parsed = parsedJson.value
    if (!parsed.ok) return
    item = parsed.item
  }

  submitting.value = true
  try {
    await $fetch(`/api/dynamodb/${tableName.value}/items`, {
      method: 'POST',
      body: { item },
    })
    toast.add({ title: 'アイテムを作成しました', color: 'success' })
    await navigateTo({ name: 'dynamodb-tableName', params: { tableName: tableName.value } })
  } catch (e) {
    toast.add({
      title: 'アイテムの作成に失敗しました',
      description: e instanceof Error ? e.message : undefined,
      color: 'error',
    })
  } finally {
    submitting.value = false
  }
}
</script>

<template>
  <div class="flex flex-col gap-4">
    <UBreadcrumb :items="bread" />

    <UTabs
      v-model="mode"
      :items="modeItems"
      class="self-start"
    />

    <div
      v-if="mode === 'form'"
      class="grid grid-cols-1 md:grid-cols-[65%_35%] gap-6"
    >
      <div class="flex flex-col gap-3">
        <h2 class="font-semibold">
          フィールド
        </h2>

        <DynamodbItemFieldRow
          v-for="(field, index) in fields"
          ref="rows"
          :key="index"
          v-model="fields[index]!"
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
      </div>

      <div class="flex flex-col gap-3">
        <h2 class="font-semibold">
          JSON プレビュー
        </h2>
        <pre class="bg-neutral-100 dark:bg-neutral-900 rounded-md p-4 text-sm font-mono overflow-auto">{{ jsonPreview }}</pre>
      </div>
    </div>

    <div
      v-else
      class="flex flex-col gap-3"
    >
      <h2 class="font-semibold">
        アイテム JSON
      </h2>
      <p class="text-sm text-neutral-500">
        属性名と値をそのまま記述する。ネストしたオブジェクトや配列は M・L 型として保存される。
        フォームタブの入力とは独立していて、作成時は表示中のタブの内容が使われる。
      </p>
      <UFormField :error="jsonError ?? undefined">
        <UTextarea
          v-model="jsonText"
          name="item-json"
          :rows="16"
          :color="jsonError ? 'error' : undefined"
          :ui="{ base: 'font-mono' }"
          class="w-full md:w-2/3"
          @input="jsonTouched = true"
          @blur="jsonTouched = true"
        />
      </UFormField>
    </div>

    <div class="flex gap-2 mt-2">
      <UButton
        color="neutral"
        variant="outline"
        :to="{ name: 'dynamodb-tableName', params: { tableName } }"
      >
        キャンセル
      </UButton>
      <UButton
        color="primary"
        :loading="submitting"
        :disabled="!canSubmit"
        @click="submit"
      >
        作成
      </UButton>
    </div>
  </div>
</template>
