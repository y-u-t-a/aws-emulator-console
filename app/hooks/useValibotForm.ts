import { useEffect, useMemo, useRef, useState, type FormEvent } from 'react'
import * as v from 'valibot'

// Valibot スキーマでフォームの値を検証する（Cloudscape の Validation パターン）。
// 入力欄のエラーは、その欄から離れたとき（blur）と送信時に表示を始める。
// エラーを表示中の欄は、入力のたびに検証し直す。
// 送信時にエラーがあれば、formRef を渡したフォームの中で最初のエラー欄にフォーカスを移す
export function useValibotForm<TSchema extends v.GenericSchema>(
  schema: TSchema,
  initialValues: v.InferInput<TSchema>,
) {
  const [values, setValues] = useState(initialValues)
  // 最初の値。未保存の変更があるか（dirty）の判定に使う
  const [baseline] = useState(() => JSON.stringify(initialValues))
  const dirty = useMemo(() => JSON.stringify(values) !== baseline, [values, baseline])
  // エラーを表示する入力欄のパス（例: 'name', 'fields.0.value'）
  const [visiblePaths, setVisiblePaths] = useState<ReadonlySet<string>>(new Set())
  const formRef = useRef<HTMLFormElement>(null)
  // 送信に失敗した回数。エラーが描画されたあとにフォーカスを移すきっかけにする
  const [failedSubmitCount, setFailedSubmitCount] = useState(0)

  useEffect(() => {
    if (failedSubmitCount === 0) return
    // Cloudscape の入力部品は、FormField にエラーがあると aria-invalid="true" になる
    const firstInvalid = formRef.current?.querySelector<HTMLElement>('[aria-invalid="true"]')
    firstInvalid?.scrollIntoView({ block: 'center' })
    firstInvalid?.focus()
  }, [failedSubmitCount])

  const result = useMemo(() => v.safeParse(schema, values), [schema, values])

  const allErrors = useMemo<Record<string, string>>(() => {
    if (result.success) return {}
    const nested = v.flatten(result.issues).nested ?? {}
    return Object.fromEntries(
      Object.entries(nested).flatMap(([path, messages]) => (messages?.[0] ? [[path, messages[0]]] : [])),
    )
  }, [result])

  const errors = useMemo<Record<string, string | undefined>>(
    () => Object.fromEntries(Object.entries(allErrors).filter(([path]) => visiblePaths.has(path))),
    [allErrors, visiblePaths],
  )

  function setField<K extends keyof v.InferInput<TSchema>>(key: K, value: v.InferInput<TSchema>[K]) {
    setValues(prev => Object.assign({}, prev, { [key]: value }))
  }

  function blur(path: string) {
    const hasError = path in allErrors
    setVisiblePaths((prev) => {
      if (prev.has(path) === hasError) return prev
      const next = new Set(prev)
      if (hasError) next.add(path)
      else next.delete(path)
      return next
    })
  }

  // 値を置き換え、表示中のエラーを消す
  function reset(next: v.InferInput<TSchema>) {
    setValues(next)
    setVisiblePaths(new Set())
  }

  function handleSubmit(onValid: (output: v.InferOutput<TSchema>) => void | Promise<void>) {
    return (event?: FormEvent) => {
      event?.preventDefault()
      setVisiblePaths(new Set(Object.keys(allErrors)))
      if (result.success) {
        void onValid(result.output)
      } else {
        setFailedSubmitCount(count => count + 1)
      }
    }
  }

  return { values, setValues, setField, errors, blur, reset, handleSubmit, formRef, dirty }
}
