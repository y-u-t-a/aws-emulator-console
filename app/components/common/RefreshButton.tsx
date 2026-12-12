import Button from '@cloudscape-design/components/button'

type Props = {
  loading: boolean
  onRefresh: () => void
}

// Loading and refreshing パターンの手動更新ボタン。テキストがないため ariaLabel と loadingText で状態を伝える
export function RefreshButton({ loading, onRefresh }: Props) {
  return (
    <Button
      iconName="refresh"
      ariaLabel="再読み込み"
      loading={loading}
      loadingText="再読み込み中"
      onClick={onRefresh}
    />
  )
}
