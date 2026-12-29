import { useState } from 'react'
import type { DayState, ListItem, ListKind, WidgetPrefs } from '../types'
import { AddForm } from './AddForm'
import { ItemRow } from './ItemRow'
import { WidgetSettings } from './WidgetSettings'

interface WidgetViewProps {
  state: DayState
  onAdd: (kind: ListKind, text: string, qty?: number) => void
  onToggle: (kind: ListKind, id: string) => void
  onRename: (kind: ListKind, id: string, text: string) => void
  onRemove: (kind: ListKind, id: string) => void
  onWidget: (patch: Partial<WidgetPrefs>) => void
  onOpenApp: () => void
}

function visibleItems(items: ListItem[], prefs: WidgetPrefs): ListItem[] {
  const filtered = prefs.hideDone ? items.filter((item) => !item.done) : items
  return filtered.slice(0, prefs.maxItems)
}

function ListCard({
  kind,
  title,
  items,
  prefs,
  onAdd,
  onToggle,
  onRename,
  onRemove,
}: {
  kind: ListKind
  title: string
  items: ListItem[]
  prefs: WidgetPrefs
  onAdd: WidgetViewProps['onAdd']
  onToggle: WidgetViewProps['onToggle']
  onRename: WidgetViewProps['onRename']
  onRemove: WidgetViewProps['onRemove']
}) {
  const shown = visibleItems(items, prefs)
  const left = items.filter((item) => !item.done).length

  return (
    <section className="glass-card">
      <header className="card-head">
        <h2>{title}</h2>
        <p>{left === 0 ? 'All done' : `${left} left`}</p>
      </header>
      {shown.length === 0 ? (
        <p className="empty">Nothing here yet. Add one below.</p>
      ) : (
        <ul className="item-list">
          {shown.map((item) => (
            <ItemRow
              key={item.id}
              kind={kind}
              item={item}
              compact
              onToggle={() => onToggle(kind, item.id)}
              onRename={(text) => onRename(kind, item.id, text)}
              onRemove={() => onRemove(kind, item.id)}
            />
          ))}
        </ul>
      )}
      {prefs.showAdd && (
        <AddForm
          label={kind === 'todo' ? 'task' : 'shop-item'}
          placeholder={kind === 'todo' ? 'Add a task' : 'Add an item'}
          compact
          onAdd={(text, qty) => onAdd(kind, text, qty)}
        />
      )}
    </section>
  )
}

export function WidgetView({ state, onAdd, onToggle, onRename, onRemove, onWidget, onOpenApp }: WidgetViewProps) {
  const [settings, setSettings] = useState(false)
  const prefs = state.widget
  const showTodo = prefs.list === 'todo' || prefs.list === 'both'
  const showShop = prefs.list === 'shopping' || prefs.list === 'both'

  return (
    <div className={`widget scale-${prefs.textScale}`}>
      <header className="widget-bar">
        <div>
          <p className="kicker">Home screen</p>
          <h1>{prefs.title}</h1>
        </div>
        <button type="button" className="btn" onClick={() => setSettings(true)}>
          Customise
        </button>
      </header>
      {showTodo && (
        <ListCard
          kind="todo"
          title="To-do"
          items={state.todos}
          prefs={prefs}
          onAdd={onAdd}
          onToggle={onToggle}
          onRename={onRename}
          onRemove={onRemove}
        />
      )}
      {showShop && (
        <ListCard
          kind="shopping"
          title="Shopping"
          items={state.shopping}
          prefs={prefs}
          onAdd={onAdd}
          onToggle={onToggle}
          onRename={onRename}
          onRemove={onRemove}
        />
      )}
      <p className="widget-note">
        Tick, edit, or add here. The cards stay see-through so the wallpaper shows behind them. This compact view is a
        home-screen page, not a lock-screen widget.
      </p>
      <button type="button" className="btn btn-primary widget-open" onClick={onOpenApp}>
        Open Day
      </button>
      {settings && <WidgetSettings prefs={prefs} onChange={onWidget} onClose={() => setSettings(false)} />}
    </div>
  )
}
