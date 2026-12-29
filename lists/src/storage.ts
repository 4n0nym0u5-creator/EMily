import { ACCENTS, DEFAULT_WIDGET, type ListItem, type ListsState, type TextScale, type WidgetList, type WidgetPrefs } from './types'

export const STORAGE_KEY = 'lists-app-v1'

const emptyState = (): ListsState => ({
  version: 1,
  todos: [],
  shopping: [],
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

function normalizeList(value: unknown): WidgetList {
  return value === 'todo' || value === 'shopping' || value === 'both' ? value : DEFAULT_WIDGET.list
}

function normalizeScale(value: unknown): TextScale {
  return value === 's' || value === 'm' || value === 'l' ? value : DEFAULT_WIDGET.textScale
}

function normalizeWidget(raw: unknown): WidgetPrefs {
  const source = isRecord(raw) ? raw : {}
  const accent = text(source.accent, DEFAULT_WIDGET.accent)
  return {
    list: normalizeList(source.list),
    maxItems: clamp(Math.round(num(source.maxItems, DEFAULT_WIDGET.maxItems)), 3, 12),
    hideDone: source.hideDone !== false,
    opacity: clamp(num(source.opacity, DEFAULT_WIDGET.opacity), 0.12, 0.92),
    textScale: normalizeScale(source.textScale),
    accent: ACCENTS.includes(accent as (typeof ACCENTS)[number]) ? accent : DEFAULT_WIDGET.accent,
    title: text(source.title, DEFAULT_WIDGET.title).trim().slice(0, 24) || DEFAULT_WIDGET.title,
    showAdd: source.showAdd !== false,
  }
}

export function normalizeState(raw: unknown): ListsState {
  if (!isRecord(raw)) return emptyState()
  return {
    version: 1,
    todos: normalizeItems(raw.todos),
    shopping: normalizeItems(raw.shopping),
    widget: normalizeWidget(raw.widget),
  }
}

export function loadState(): { state: ListsState; warning: string | null } {
  try {
    const raw = localStorage.getItem(STORAGE_KEY)
    if (!raw) return { state: emptyState(), warning: null }
    return { state: normalizeState(JSON.parse(raw) as unknown), warning: null }
  } catch {
    return {
      state: emptyState(),
      warning: 'Saved lists could not be read, so this phone started with empty lists.',
    }
  }
}

export function saveState(state: ListsState): string | null {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state))
    return null
  } catch {
    return 'Lists could not be saved on this phone. Free some storage and try again.'
  }
}

export function newId(): string {
  return crypto.randomUUID()
}
