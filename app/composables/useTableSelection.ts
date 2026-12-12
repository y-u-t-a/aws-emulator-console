import type { MaybeRefOrGetter, Ref, WritableComputedRef } from 'vue'
import type { RowSelectionState } from '@tanstack/vue-table'

// rowSelection のキーは行 ID なので、UTable の get-row-id にも同じ getRowId を渡す
export function useTableSelection<T>(
  data: MaybeRefOrGetter<T[]>,
  getRowId: (row: T) => string,
  selected?: Ref<T[]>,
): {
  selected: Ref<T[]>
  rowSelection: WritableComputedRef<RowSelectionState>
} {
  const selectedRef = selected ?? ref<T[]>([]) as Ref<T[]>

  const rowSelection = computed<RowSelectionState>({
    get: () => Object.fromEntries(selectedRef.value.map(row => [getRowId(row), true])),
    set: (value) => {
      selectedRef.value = toValue(data).filter(row => value[getRowId(row)])
    },
  })

  return { selected: selectedRef, rowSelection }
}
