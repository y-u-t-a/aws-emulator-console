import { useCallback } from 'react'
import { useNavigate } from 'react-router'

type FollowEvent = {
  preventDefault: () => void
  detail: {
    href?: string
    external?: boolean
  }
}

// Cloudscape のリンク系コンポーネントの onFollow に渡し、ページ遷移を React Router に任せる
export function useFollow() {
  const navigate = useNavigate()
  return useCallback((event: FollowEvent) => {
    const { href, external } = event.detail
    if (external || !href) return
    event.preventDefault()
    navigate(href)
  }, [navigate])
}
