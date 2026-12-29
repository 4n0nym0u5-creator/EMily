import { useState } from 'react'
import type { DayState, ListItem, ListKind, MealKind, WidgetPrefs } from '../types'
import type { AppTab } from '../view'
import { AddForm } from './AddForm'
import { FastingPanel } from './FastingPanel'
import { InstallHelp } from './InstallHelp'
import { ItemRow } from './ItemRow'
import { WidgetSettings } from './WidgetSettings'

interface FullAppProps {
  state: DayState
  now: number
  startTab: AppTab
  onAdd: (kind: ListKind, text: string, qty?: number) => void
  onToggle: (kind: ListKind, id: string) => void
  onRename: (kind: ListKind, id: string, text: string) => void
  onQty: (kind: ListKind, id: string, qty: number) => void
  onRemove: (kind: ListKind, id: string) => void
  onClearDone: (kind: ListKind) => void
  onWidget: (patch: Partial<WidgetPrefs>) => void
  onOpenWidget: () => void
  onLogMeal: (kind: MealKind, at: number) => void
  onUpdateMeal: (id: string, patch: { kind?: MealKind; at?: number }) => void
  onRemoveMeal: (id: string) => void
}

function ListPanel({
  kind,
  items,
  onAdd,
  onToggle,
  onRename,
  onQty,
  onRemove,
  onClearDone,
}: {
  kind: ListKind
  items: ListItem[]
  onAdd: FullAppProps['onAdd']
  onToggle: FullAppProps['onToggle']
  onRename: FullAppProps['onRename']
  onQty: FullAppProps['onQty']
  onRemove: FullAppProps['onRemove']
  onClearDone: FullAppProps['onClearDone']
}) {
  const open = items.filter((item) => !item.done)
  const done = items.filter((item) => item.done)
  const shopping = kind === 'shopping'

  return (
    <section className="panel">
      <header className="panel-head">
        <div>
          <h2>{shopping ? 'Shopping' : 'To-do'}</h2>
          <p>{open.length === 0 ? 'Nothing left' : `${open.length} left`}</p>
        </div>
        {done.length > 0 && (
          <button type="button" className="text-btn" onClick={() => onClearDone(kind)}>
            Clear checked
          </button>
        )}
      </header>
      <AddForm
        label={shopping ? 'shopping-item' : 'todo-item'}
        placeholder={shopping ? 'Milk, bread, batteries…' : 'What needs doing?'}
        showQty={shopping}
        onAdd={(text, qty) => onAdd(kind, text, qty)}
      />
      {items.length === 0 ? (
        <p className="empty">{shopping ? 'Your shopping list is empty.' : 'Your to-do list is empty.'}</p>
      ) : (
        <ul className="item-list">
          {[...open, ...done].map((item) => (
            <ItemRow
              key={item.id}
              kind={kind}
              item={item}
              showQty={shopping}
              onToggle={() => onToggle(kind, item.id)}
              onRename={(text) => onRename(kind, item.id, text)}
              onQty={shopping ? (qty) => onQty(kind, item.id, qty) : undefined}
              onRemove={() => onRemove(kind, item.id)}
            />
          ))}
        </ul>
      )}
    </section>
  )
}

export function FullApp({
  state,
  now,
  startTab,
  onAdd,
  onToggle,
  onRename,
  onQty,
  onRemove,
  onClearDone,
  onWidget,
  onOpenWidget,
  onLogMeal,
  onUpdateMeal,
  onRemoveMeal,
}: FullAppProps) {
  const [tab, setTab] = useState<AppTab>(startTab)
  const [settings, setSettings] = useState(false)

  return (
    <div className="full">
      <header className="full-bar">
        <div>
          <p className="kicker">On this phone</p>
          <h1>Day</h1>
        </div>
        <button type="button" className="btn" onClick={onOpenWidget}>
          Compact view
        </button>
      </header>
      {tab === 'fast' && (
        <FastingPanel meals={state.meals} now={now} onLog={onLogMeal} onUpdate={onUpdateMeal} onRemove={onRemoveMeal} />
      )}
      {tab === 'todo' && (
        <ListPanel
          kind="todo"
          items={state.todos}
          onAdd={onAdd}
          onToggle={onToggle}
          onRename={onRename}
          onQty={onQty}
          onRemove={onRemove}
          onClearDone={onClearDone}
        />
      )}
      {tab === 'shopping' && (
        <ListPanel
          kind="shopping"
          items={state.shopping}
          onAdd={onAdd}
          onToggle={onToggle}
          onRename={onRename}
          onQty={onQty}
          onRemove={onRemove}
          onClearDone={onClearDone}
        />
      )}
      {tab === 'more' && (
        <>
          <InstallHelp />
          <section className="panel">
            <h2>Home screen list</h2>
            <p>Choose which list the compact view shows, how see-through it is, and how many items fit.</p>
            <button type="button" className="btn btn-primary" onClick={() => setSettings(true)}>
              Customise compact view
            </button>
          </section>
        </>
      )}
      <nav className="tabbar" aria-label="Day">
        <button type="button" className={tab === 'fast' ? 'is-on' : ''} onClick={() => setTab('fast')}>
          Fast
        </button>
        <button type="button" className={tab === 'todo' ? 'is-on' : ''} onClick={() => setTab('todo')}>
          To-do
        </button>
        <button type="button" className={tab === 'shopping' ? 'is-on' : ''} onClick={() => setTab('shopping')}>
          Shop
        </button>
        <button type="button" className={tab === 'more' ? 'is-on' : ''} onClick={() => setTab('more')}>
          Phone
        </button>
      </nav>
      {settings && <WidgetSettings prefs={state.widget} onChange={onWidget} onClose={() => setSettings(false)} />}
    </div>
  )
}
