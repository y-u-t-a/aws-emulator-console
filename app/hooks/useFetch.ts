import { useCallback, useEffect, useState } from 'react'
import { apiFetch } from '../utils/api'

type FetchResult<T> = {
  key: string
  data?: T
  error?: Error
}

// GET リクエストの結果を保持する。refresh() で同じ URL を取得し直す
export function useFetch<T>(url: string) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<FetchResult<T>>()

  // 取得中かどうかは、最後に受け取った結果がどのリクエストのものかで判定する
  const key = `${version}:${url}`

  useEffect(() => {
    const controller = new AbortController()
    apiFetch<T>(url, { signal: controller.signal })
      .then(data => setResult({ key, data }))
      .catch((e: unknown) => {
        if (controller.signal.aborted) return
        setResult({ key, error: e instanceof Error ? e : new Error(String(e)) })
      })
    return () => controller.abort()
  }, [url, key])

  const refresh = useCallback(() => setVersion(v => v + 1), [])

  const loading = result?.key !== key
  return {
    data: result?.data,
    error: loading ? undefined : result?.error,
    loading,
    refresh,
  }
}
