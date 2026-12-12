import { applyMode, Mode } from '@cloudscape-design/global-styles'

const STORAGE_KEY = 'color-mode'

export function getColorMode(): Mode {
  const stored = localStorage.getItem(STORAGE_KEY)
  if (stored === Mode.Dark || stored === Mode.Light) return stored
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? Mode.Dark : Mode.Light
}

export function setColorMode(mode: Mode) {
  localStorage.setItem(STORAGE_KEY, mode)
  applyMode(mode)
}

export function initColorMode() {
  applyMode(getColorMode())
}
