import { useState } from 'react'
import { Outlet, useLocation, useMatches, type Params } from 'react-router'
import AppLayout, { type AppLayoutProps } from '@cloudscape-design/components/app-layout'
import BreadcrumbGroup, { type BreadcrumbGroupProps } from '@cloudscape-design/components/breadcrumb-group'
import SideNavigation from '@cloudscape-design/components/side-navigation'
import TopNavigation from '@cloudscape-design/components/top-navigation'
import { Mode } from '@cloudscape-design/global-styles'
import { useFollow } from '../../hooks/useFollow'
import { getColorMode, setColorMode } from '../../utils/colorMode'
import { NotificationsFlashbar, NotificationsProvider } from './Notifications'

export type RouteHandle = {
  breadcrumb?: (params: Params) => BreadcrumbGroupProps.Item | BreadcrumbGroupProps.Item[]
  // ページの種類。一覧は table、作成ページは form にする（AppLayout の幅とサイドナビゲーションの既定の開閉が決まる）
  contentType?: AppLayoutProps.ContentType
}

const TITLE = 'AWS Emulator'

const serviceItems = [
  { type: 'link', text: 'S3', href: '/s3' },
  { type: 'link', text: 'SQS', href: '/sqs' },
  { type: 'link', text: 'DynamoDB', href: '/dynamodb' },
] as const

function useRouteHandles() {
  return useMatches().flatMap((match) => {
    const handle = match.handle as RouteHandle | undefined
    return handle ? [{ handle, params: match.params }] : []
  })
}

export function AppShell() {
  const follow = useFollow()
  const location = useLocation()
  const handles = useRouteHandles()
  const breadcrumbs: BreadcrumbGroupProps.Item[] = [
    { text: TITLE, href: '/' },
    ...handles.flatMap(({ handle, params }) => (handle.breadcrumb ? [handle.breadcrumb(params)].flat() : [])),
  ]
  const contentType = handles.findLast(({ handle }) => handle.contentType)?.handle.contentType ?? 'default'
  const [mode, setMode] = useState(getColorMode)

  const activeHref = `/${location.pathname.split('/')[1] ?? ''}`

  function toggleMode() {
    const next = mode === Mode.Dark ? Mode.Light : Mode.Dark
    setColorMode(next)
    setMode(next)
  }

  return (
    <NotificationsProvider>
      <div
        id="top-nav"
        style={{ position: 'sticky', top: 0, zIndex: 1002 }}
      >
        <TopNavigation
          identity={{ title: TITLE, href: '/', onFollow: follow }}
          utilities={[
            {
              type: 'button',
              text: mode === Mode.Dark ? 'ライトモード' : 'ダークモード',
              onClick: toggleMode,
            },
            {
              type: 'button',
              text: 'GitHub',
              href: 'https://github.com/y-u-t-a/aws-emulator-console',
              external: true,
              externalIconAriaLabel: '（新しいタブで開きます）',
            },
          ]}
        />
      </div>
      <AppLayout
        // サイドナビゲーションの開閉の既定値は最初の描画でしか反映されないため、作成ページに出入りするときは作り直す。
        // 作成ページでは閉じ、それ以外では開いた状態から始まる
        key={contentType === 'form' ? 'form' : 'page'}
        contentType={contentType}
        headerSelector="#top-nav"
        toolsHide
        navigation={(
          <SideNavigation
            header={{ text: 'サービス', href: '/' }}
            activeHref={activeHref}
            items={serviceItems}
            onFollow={follow}
          />
        )}
        breadcrumbs={(
          <BreadcrumbGroup
            items={breadcrumbs}
            ariaLabel="パンくずリスト"
            onFollow={follow}
          />
        )}
        notifications={<NotificationsFlashbar />}
        content={<Outlet />}
      />
    </NotificationsProvider>
  )
}
