export type ListKind = 'todo' | 'shopping'

export type WidgetList = ListKind | 'both'

export type TextScale = 's' | 'm' | 'l'

export interface ListItem {
  id: string
  text: string
  done: boolean
  qty: number
  createdAt: number
}

export interface WidgetPrefs {
  list: WidgetList
  maxItems: number
  hideDone: boolean
  opacity: number
  textScale: TextScale
  accent: string
  title: string
  showAdd: boolean
}

export interface ListsState {
  version: 1
  todos: ListItem[]
  shopping: ListItem[]
  widget: WidgetPrefs
}

export const ACCENTS = ['#3d8b6e', '#2f6fed', '#c45c26', '#7a4fd4', '#c43d6e'] as const

export const DEFAULT_WIDGET: WidgetPrefs = {
  list: 'both',
  maxItems: 6,
  hideDone: true,
  opacity: 0.42,
  textScale: 'm',
  accent: ACCENTS[0],
  title: 'Lists',
  showAdd: true,
}
