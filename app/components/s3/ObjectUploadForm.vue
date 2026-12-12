<script setup lang="ts">
const props = defineProps<{
  bucketName: string
  prefix: string
}>()

const emits = defineEmits<{
  uploaded: []
}>()

const toast = useToast()

const isOpen = ref(false)
const submitting = ref(false)
const files = ref<File[]>([])

function openForm() {
  files.value = []
  isOpen.value = true
}

function setFiles(list: File[] | null | undefined) {
  const names = new Set<string>()
  files.value = (list ?? []).filter((file) => {
    if (names.has(file.name)) return false
    names.add(file.name)
    return true
  })
}

async function submitUpload() {
  if (files.value.length === 0) return
  submitting.value = true
  const succeeded: string[] = []
  const failed: { name: string, message: string }[] = []
  await Promise.all(files.value.map(async (file) => {
    const form = new FormData()
    form.append('prefix', props.prefix)
    form.append('file', file, file.name)
    try {
      await $fetch(`/api/s3/${props.bucketName}/objects` as '/api/s3/:bucketName/objects', {
        method: 'POST',
        body: form,
      })
      succeeded.push(file.name)
    } catch (e) {
      failed.push({ name: file.name, message: e instanceof Error ? e.message : '不明なエラー' })
    }
  }))
  submitting.value = false

  if (succeeded.length > 0) {
    toast.add({
      title: 'ファイルをアップロードしました',
      description: succeeded.join(', '),
      color: 'success',
    })
  }
  if (failed.length > 0) {
    toast.add({
      title: 'ファイルのアップロードに失敗しました',
      description: failed.map(f => `${f.name}: ${f.message}`).join('\n'),
      color: 'error',
    })
  }

  if (failed.length === 0) {
    isOpen.value = false
  } else {
    files.value = files.value.filter(f => failed.some(x => x.name === f.name))
  }
  emits('uploaded')
}
</script>

<template>
  <UButton
    icon="i-lucide-upload"
    color="primary"
    @click="openForm"
  >
    アップロード
  </UButton>
  <UModal
    v-model:open="isOpen"
    title="ファイルアップロード"
    :description="`アップロード先: ${bucketName}/${prefix}`"
    :ui="{ footer: 'justify-end' }"
  >
    <template #body>
      <UFileUpload
        :model-value="files"
        multiple
        layout="list"
        icon="i-lucide-cloud-upload"
        label="ここにファイルをドラッグ＆ドロップ"
        :interactive="false"
        :disabled="submitting"
        :file-delete="{ disabled: submitting }"
        @update:model-value="setFiles"
      >
        <template #actions="{ open }">
          <UButton
            color="neutral"
            variant="outline"
            :disabled="submitting"
            @click="open()"
          >
            ファイルを選択
          </UButton>
        </template>
      </UFileUpload>
    </template>
    <template #footer="{ close }">
      <UButton
        color="neutral"
        variant="ghost"
        :disabled="submitting"
        @click="close"
      >
        キャンセル
      </UButton>
      <UButton
        color="primary"
        :loading="submitting"
        :disabled="files.length === 0"
        @click="submitUpload"
      >
        アップロード
      </UButton>
    </template>
  </UModal>
</template>
