import type { ListKind, WidgetList } from './types'

export type AppView = 'widget' | 'app'

export function isStandalone(): boolean {
  const media = window.matchMedia('(display-mode: standalone)').matches
  const iosStandalone = 'standalone' in navigator && Boolean((navigator as Navigator & { standalone?: boolean }).standalone)
  return media || iosStandalone
}

export function readLaunch(): { view: AppView; list: WidgetList | null } {
  const params = new URLSearchParams(window.location.search)
  const viewParam = params.get('view')
  const listParam = params.get('list')
  const list = listParam === 'todo' || listParam === 'shopping' || listParam === 'both' ? listParam : null
  if (viewParam === 'widget' || viewParam === 'app') return { view: viewParam, list }
  return { view: isStandalone() ? 'widget' : 'app', list }
}

export function writeView(view: AppView, list?: ListKind | null): void {
  const url = new URL(window.location.href)
  url.searchParams.set('view', view)
  if (list) url.searchParams.set('list', list)
  else url.searchParams.delete('list')
  window.history.replaceState(null, '', url)
}
