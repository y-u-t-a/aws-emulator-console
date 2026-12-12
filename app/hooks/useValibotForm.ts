import { useMemo, useState, type FormEvent } from 'react'
import * as v from 'valibot'

// Valibot スキーマでフォームの値を検証する。
// エラーは最初の送信操作のあとから表示し、以降は入力のたびに更新する
export function useValibotForm<TSchema extends v.GenericSchema>(
  schema: TSchema,
  initialValues: v.InferInput<TSchema>,
) {
  const [values, setValues] = useState(initialValues)
  const [submitted, setSubmitted] = useState(false)

  const result = useMemo(() => v.safeParse(schema, values), [schema, values])

  const errors = useMemo<Record<string, string | undefined>>(() => {
    if (!submitted || result.success) return {}
    const nested = v.flatten(result.issues).nested ?? {}
    return Object.fromEntries(Object.entries(nested).map(([path, messages]) => [path, messages?.[0]]))
  }, [submitted, result])

  function setField<K extends keyof v.InferInput<TSchema>>(key: K, value: v.InferInput<TSchema>[K]) {
    setValues(prev => Object.assign({}, prev, { [key]: value }))
  }

  function reset(next: v.InferInput<TSchema>) {
    setValues(next)
    setSubmitted(false)
  }

  function handleSubmit(onValid: (output: v.InferOutput<TSchema>) => void | Promise<void>) {
    return (event?: FormEvent) => {
      event?.preventDefault()
      setSubmitted(true)
      if (result.success) {
        void onValid(result.output)
      }
    }
  }

  return { values, setValues, setField, errors, reset, handleSubmit }
}
