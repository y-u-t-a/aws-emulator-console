<script setup lang="ts">
import type { DynamoDbItemField, DynamoDbItemFieldType } from '#shared/model/dynamodb'

const field = defineModel<DynamoDbItemField>({ required: true })

defineProps<{
  name: string
  keyFixed: boolean
}>()

defineEmits<{
  remove: []
}>()

const typeItems: { label: string, value: DynamoDbItemFieldType }[] = [
  { label: 'String (S)', value: 'S' },
  { label: 'Number (N)', value: 'N' },
  { label: 'Boolean (BOOL)', value: 'BOOL' },
  { label: 'Null (NULL)', value: 'NULL' },
]

const boolItems = [
  { label: 'true', value: 'true' },
  { label: 'false', value: 'false' },
]

watch(() => field.value.type, (type) => {
  if (type === 'NULL') field.value = { ...field.value, value: '' }
})
</script>

<template>
  <div class="flex items-start gap-2">
    <UFormField :name="`${name}.key`">
      <UInput
        v-model="field.key"
        placeholder="キー名"
        :disabled="keyFixed"
        class="w-full"
      />
    </UFormField>
    <UFormField :name="`${name}.type`">
      <USelect
        v-model="field.type"
        :items="typeItems"
        class="w-full"
      />
    </UFormField>
    <UFormField :name="`${name}.value`">
      <USelect
        v-if="field.type === 'BOOL'"
        v-model="field.value"
        :name="field.key || undefined"
        :items="boolItems"
        class="w-full"
      />
      <UInput
        v-else
        v-model="field.value"
        :name="field.key || undefined"
        :placeholder="field.type === 'N' ? '0' : field.type === 'NULL' ? 'null' : '値'"
        :readonly="field.type === 'NULL'"
        class="w-full"
      />
    </UFormField>
    <UButton
      icon="i-lucide-x"
      color="neutral"
      variant="ghost"
      size="sm"
      aria-label="フィールドを削除"
      :disabled="keyFixed"
      @click="$emit('remove')"
    />
  </div>
</template>
