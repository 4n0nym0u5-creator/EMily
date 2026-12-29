import {
  ACCENTS,
  DEFAULT_WIDGET,
  MEAL_KINDS,
  WALLPAPERS,
  type DayState,
  type InkId,
  type ListItem,
  type MealKind,
  type MealLog,
  type TextScale,
  type WallpaperId,
  type WidgetList,
  type WidgetPrefs,
} from './types'

export const STORAGE_KEY = 'day-app-v1'

const emptyState = (): DayState => ({
  version: 1,
  todos: [],
  shopping: [],
  meals: [],
  widget: { ...DEFAULT_WIDGET },
})

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function text(value: unknown, fallback = ''): string {
  return typeof value === 'string' ? value : fallback
}

function num(value: unknown, fallback = 0): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value))
}

function normalizeItem(raw: unknown): ListItem | null {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null
  const label = text(raw.text).trim()
  if (!label) return null
  return {
    id: raw.id,
    text: label.slice(0, 120),
    done: raw.done === true,
    qty: clamp(Math.round(num(raw.qty, 1)), 1, 99),
    createdAt: num(raw.createdAt, Date.now()),
  }
}

function normalizeItems(raw: unknown): ListItem[] {
  if (!Array.isArray(raw)) return []
  return raw.map(normalizeItem).filter((item): item is ListItem => item !== null)
}

function normalizeMealKind(value: unknown): MealKind {
  return MEAL_KINDS.some((kind) => kind.id === value) ? (value as MealKind) : 'snack'
}

function normalizeMeal(raw: unknown): MealLog | null {
  if (!isRecord(raw) || typeof raw.id !== 'string' || !raw.id) return null
  const at = num(raw.at, NaN)
  if (!Number.isFinite(at)) return null
  return { id: raw.id, at, kind: normalizeMealKind(raw.kind) }
}

function normalizeMeals(raw: unknown): MealLog[] {
  if (!Array.isArray(raw)) return []
  return raw
    .map(normalizeMeal)
    .filter((meal): meal is MealLog => meal !== null)
    .sort((a, b) => a.at - b.at)
    .slice(-200)
}

function normalizeList(value: unknown): WidgetList {
  return value === 'todo' || value === 'shopping' || value === 'both' ? value : DEFAULT_WIDGET.list
}

function normalizeScale(value: unknown): TextScale {
  return value === 's' || value === 'm' || value === 'l' ? value : DEFAULT_WIDGET.textScale
}

function normalizeWallpaper(value: unknown): WallpaperId {
  return WALLPAPERS.some((paper) => paper.id === value) ? (value as WallpaperId) : DEFAULT_WIDGET.wallpaper
}

function normalizeInk(value: unknown, wallpaper: WallpaperId): InkId {
  if (value === 'light' || value === 'dark') return value
  return WALLPAPERS.find((paper) => paper.id === wallpaper)?.ink ?? DEFAULT_WIDGET.ink
}

function normalizeWidget(raw: unknown): WidgetPrefs {
  const source = isRecord(raw) ? raw : {}
  const accent = text(source.accent, DEFAULT_WIDGET.accent)
  const wallpaper = normalizeWallpaper(source.wallpaper)
  return {
    list: normalizeList(source.list),
    maxItems: clamp(Math.round(num(source.maxItems, DEFAULT_WIDGET.maxItems)), 3, 12),
    hideDone: source.hideDone !== false,
    opacity: clamp(num(source.opacity, DEFAULT_WIDGET.opacity), 0.08, 0.88),
    textScale: normalizeScale(source.textScale),
    accent: ACCENTS.includes(accent as (typeof ACCENTS)[number]) ? accent : DEFAULT_WIDGET.accent,
    title: text(source.title, DEFAULT_WIDGET.title).trim().slice(0, 24) || DEFAULT_WIDGET.title,
    showAdd: source.showAdd !== false,
    wallpaper,
    ink: normalizeInk(source.ink, wallpaper),
  }
}

export function normalizeState(raw: unknown): DayState {
  if (!isRecord(raw)) return emptyState()
  return {
    version: 1,
    todos: normalizeItems(raw.todos),
    shopping: normalizeItems(raw.shopping),
    meals: normalizeMeals(raw.meals),
    widget: normalizeWidget(raw.widget),
  }
}

export function loadState(): { state: DayState; warning: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { state: emptyState(), warning: null }
    return { state: normalizeState(JSON.parse(raw) as unknown), warning: null }
  } catch {
    return {
      state: emptyState(),
      warning: 'Saved data could not be read, so this phone started fresh.',
    }
  }
}

export function saveState(state: DayState): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return null
  } catch {
    return 'Day could not save on this phone. Free some storage and try again.'
  }
}

export function newId(): string {
  return crypto.randomUUID()
}
