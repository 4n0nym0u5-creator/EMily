import { useEffect, useMemo, useRef, useState } from 'react'
import { FullApp } from './components/FullApp'
import { WidgetView } from './components/WidgetView'
import { loadState, newId, saveState } from './storage'
import type { DayState, ListItem, ListKind, MealKind, WidgetPrefs } from './types'
import { readLaunch, writeView, type AppView } from './view'

function itemsFor(state: DayState, kind: ListKind): ListItem[] {
  return kind === 'todo' ? state.todos : state.shopping
}

function withItems(state: DayState, kind: ListKind, items: ListItem[]): DayState {
  return kind === 'todo' ? { ...state, todos: items } : { ...state, shopping: items }
}

export default function App() {
  const launch = useMemo(() => readLaunch(), [])
  const loaded = useMemo(() => loadState(), [])
  const [state, setState] = useState<DayState>(() => {
    const initial = launch.list
      ? { ...loaded.state, widget: { ...loaded.state.widget, list: launch.list } }
      : loaded.state
    saveState(initial)
    return initial
  })
  const stateRef = useRef(state)
  const [view, setView] = useState<AppView>(launch.view)
  const [saveError, setSaveError] = useState<string | null>(null)
  const [toast, setToast] = useState<string | null>(null)
  const [undo, setUndo] = useState<{ kind: ListKind; items: ListItem[] } | null>(null)
  const [now, setNow] = useState(() => Date.now())

  const commit = (updater: (current: DayState) => DayState) => {
    const next = updater(stateRef.current)
    stateRef.current = next
    setSaveError(saveState(next))
    setState(next)
  }

  useEffect(() => {
    writeView(view)
    document.documentElement.dataset.view = view
    document.body.dataset.view = view
    document.body.dataset.wallpaper = state.widget.wallpaper
    document.body.dataset.ink = state.widget.ink
  }, [view, state.widget.wallpaper, state.widget.ink])

  useEffect(() => {
    const timer = window.setInterval(() => setNow(Date.now()), 30000)
    return () => window.clearInterval(timer)
  }, [])

  useEffect(() => {
    if (!toast) return
    const timer = window.setTimeout(() => {
      setToast(null)
      setUndo(null)
    }, 4200)
    return () => window.clearTimeout(timer)
  }, [toast])

  const updateItems = (kind: ListKind, updater: (items: ListItem[]) => ListItem[]) => {
    commit((current) => withItems(current, kind, updater(itemsFor(current, kind))))
  }

  const addItem = (kind: ListKind, label: string, qty = 1) => {
    const text = label.trim()
    if (!text) return
    updateItems(kind, (items) => [
      { id: newId(), text: text.slice(0, 120), done: false, qty: Math.min(99, Math.max(1, qty)), createdAt: Date.now() },
      ...items,
    ])
  }

  const toggleItem = (kind: ListKind, id: string) => {
    updateItems(kind, (items) => items.map((item) => (item.id === id ? { ...item, done: !item.done } : item)))
  }

  const renameItem = (kind: ListKind, id: string, label: string) => {
    const text = label.trim()
    if (!text) return
    updateItems(kind, (items) => items.map((item) => (item.id === id ? { ...item, text: text.slice(0, 120) } : item)))
  }

  const setQty = (kind: ListKind, id: string, qty: number) => {
    updateItems(kind, (items) =>
      items.map((item) => (item.id === id ? { ...item, qty: Math.min(99, Math.max(1, qty)) } : item)),
    )
  }

  const removeItem = (kind: ListKind, id: string) => {
    const previous = itemsFor(stateRef.current, kind)
    updateItems(kind, (items) => items.filter((item) => item.id !== id))
    setUndo({ kind, items: previous })
    setToast('Item removed')
  }

  const clearDone = (kind: ListKind) => {
    const previous = itemsFor(stateRef.current, kind)
    if (!previous.some((item) => item.done)) return
    updateItems(kind, (items) => items.filter((item) => !item.done))
    setUndo({ kind, items: previous })
    setToast('Checked items cleared')
  }

  const restoreUndo = () => {
    if (!undo) return
    commit((current) => withItems(current, undo.kind, undo.items))
    setUndo(null)
    setToast(null)
  }

  const updateWidget = (patch: Partial<WidgetPrefs>) => {
    commit((current) => ({ ...current, widget: { ...current.widget, ...patch } }))
  }

  const logMeal = (kind: MealKind, at: number) => {
    commit((current) => ({
      ...current,
      meals: [...current.meals, { id: newId(), at, kind }].sort((a, b) => a.at - b.at).slice(-200),
    }))
    setNow(Date.now())
    setToast('Meal logged')
  }

  const updateMeal = (id: string, patch: { kind?: MealKind; at?: number }) => {
    commit((current) => ({
      ...current,
      meals: current.meals
        .map((meal) => (meal.id === id ? { ...meal, ...patch } : meal))
        .sort((a, b) => a.at - b.at),
    }))
  }

  const removeMeal = (id: string) => {
    commit((current) => ({ ...current, meals: current.meals.filter((meal) => meal.id !== id) }))
    setToast('Meal removed')
  }

  const openView = (next: AppView) => setView(next)

  return (
    <>
      {view === 'widget' && <div className={`wallpaper wallpaper-${state.widget.wallpaper}`} aria-hidden="true" />}
      <div
        className={`shell shell-${view}`}
        data-ink={view === 'widget' ? state.widget.ink : undefined}
        style={{
          ['--accent' as string]: state.widget.accent,
          ['--card-alpha' as string]: String(state.widget.opacity),
        }}
      >
        {(loaded.warning || saveError) && (
          <p className="banner" role="status">
            {saveError || loaded.warning}
          </p>
        )}
        {view === 'widget' ? (
          <WidgetView
            state={state}
            onAdd={addItem}
            onToggle={toggleItem}
            onRename={renameItem}
            onRemove={removeItem}
            onWidget={updateWidget}
            onOpenApp={() => openView('app')}
          />
        ) : (
          <FullApp
            state={state}
            now={now}
            startTab={launch.tab}
            onAdd={addItem}
            onToggle={toggleItem}
            onRename={renameItem}
            onQty={setQty}
            onRemove={removeItem}
            onClearDone={clearDone}
            onWidget={updateWidget}
            onOpenWidget={() => openView('widget')}
            onLogMeal={logMeal}
            onUpdateMeal={updateMeal}
            onRemoveMeal={removeMeal}
          />
        )}
        {toast && (
          <div className="toast" role="status">
            <span>{toast}</span>
            {undo && (
              <button type="button" className="text-btn" onClick={restoreUndo}>
                Undo
              </button>
            )}
          </div>
        )}
      </div>
    </>
  )
}
