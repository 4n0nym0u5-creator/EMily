export type ListKind = 'todo' | 'shopping'

export type WidgetList = ListKind | 'both'

export type TextScale = 's' | 'm' | 'l'

export type WallpaperId = 'dusk' | 'sky' | 'meadow' | 'night'

export type InkId = 'light' | 'dark'

export type MealKind = 'breakfast' | 'lunch' | 'dinner' | 'snack'

export interface ListItem {
  id: string
  text: string
  done: boolean
  qty: number
  createdAt: number
}

export interface MealLog {
  id: string
  at: number
  kind: MealKind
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
  wallpaper: WallpaperId
  ink: InkId
}

export interface DayState {
  version: 1
  todos: ListItem[]
  shopping: ListItem[]
  meals: MealLog[]
  widget: WidgetPrefs
}

export const ACCENTS = ['#3d8b6e', '#2f6fed', '#c45c26', '#7a4fd4', '#c43d6e'] as const

export const WALLPAPERS: { id: WallpaperId; label: string; ink: InkId }[] = [
  { id: 'dusk', label: 'Dusk', ink: 'light' },
  { id: 'sky', label: 'Sky', ink: 'dark' },
  { id: 'meadow', label: 'Meadow', ink: 'dark' },
  { id: 'night', label: 'Night', ink: 'light' },
]

export const MEAL_KINDS: { id: MealKind; label: string }[] = [
  { id: 'breakfast', label: 'Breakfast' },
  { id: 'lunch', label: 'Lunch' },
  { id: 'dinner', label: 'Dinner' },
  { id: 'snack', label: 'Snack' },
]

export const DEFAULT_WIDGET: WidgetPrefs = {
  list: 'both',
  maxItems: 6,
  hideDone: true,
  opacity: 0.28,
  textScale: 'm',
  accent: ACCENTS[0],
  title: 'Day',
  showAdd: true,
  wallpaper: 'dusk',
  ink: 'light',
}
