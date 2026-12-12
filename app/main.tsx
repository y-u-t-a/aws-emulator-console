import '@cloudscape-design/global-styles/index.css'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { RouterProvider } from 'react-router/dom'
import { I18nProvider } from '@cloudscape-design/components/i18n'
import messages from '@cloudscape-design/components/i18n/messages/all.ja'
import { router } from './router'
import { initColorMode } from './utils/colorMode'

initColorMode()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <I18nProvider
      locale="ja"
      messages={[messages]}
    >
      <RouterProvider router={router} />
    </I18nProvider>
  </StrictMode>,
)
