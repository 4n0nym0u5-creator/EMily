import { useState } from 'react'
import type { ListItem, ListKind, ListsState, WidgetPrefs } from '../types'
import { AddForm } from './AddForm'
import { InstallHelp } from './InstallHelp'
import { ItemRow } from './ItemRow'
import { WidgetSettings } from './WidgetSettings'

interface FullAppProps {
  state: ListsState
  onAdd: (kind: ListKind, text: string, qty?: number) => void
  onToggle: (kind: ListKind, id: string) => void
  onRename: (kind: ListKind, id: string, text: string) => void
  onQty: (kind: ListKind, id: string, qty: number) => void
  onRemove: (kind: ListKind, id: string) => void
  onClearDone: (kind: ListKind) => void
  onWidget: (patch: Partial<WidgetPrefs>) => void
  onOpenWidget: () => void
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
  onAdd,
  onToggle,
  onRename,
  onQty,
  onRemove,
  onClearDone,
  onWidget,
  onOpenWidget,
}: FullAppProps) {
  const [tab, setTab] = useState<ListKind | 'more'>('todo')
  const [settings, setSettings] = useState(false)

  return (
    <div className="full">
      <header className="full-bar">
        <div>
          <p className="kicker">On this phone</p>
          <h1>Lists</h1>
        </div>
        <button type="button" className="btn" onClick={onOpenWidget}>
          Compact view
        </button>
      </header>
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
      <nav className="tabbar" aria-label="Lists">
        <button type="button" className={tab === 'todo' ? 'is-on' : ''} onClick={() => setTab('todo')}>
          To-do
        </button>
        <button type="button" className={tab === 'shopping' ? 'is-on' : ''} onClick={() => setTab('shopping')}>
          Shopping
        </button>
        <button type="button" className={tab === 'more' ? 'is-on' : ''} onClick={() => setTab('more')}>
          Phone
        </button>
      </nav>
      {settings && <WidgetSettings prefs={state.widget} onChange={onWidget} onClose={() => setSettings(false)} />}
    </div>
  )
}
