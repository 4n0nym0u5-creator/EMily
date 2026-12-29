import { useState } from 'react'
import type { ListItem, ListKind } from '../types'

interface ItemRowProps {
  kind: ListKind
  item: ListItem
  compact?: boolean
  showQty?: boolean
  onToggle: () => void
  onRename: (text: string) => void
  onRemove: () => void
  onQty?: (qty: number) => void
}

export function ItemRow({ kind, item, compact, showQty, onToggle, onRename, onRemove, onQty }: ItemRowProps) {
  const [editing, setEditing] = useState(false)
  const [draft, setDraft] = useState(item.text)

  const commit = () => {
    const next = draft.trim()
    if (next && next !== item.text) onRename(next)
    else setDraft(item.text)
    setEditing(false)
  }

  return (
    <li className={`item ${item.done ? 'is-done' : ''} ${compact ? 'is-compact' : ''}`}>
      <button
        type="button"
        className="check"
        aria-pressed={item.done}
        aria-label={item.done ? `Mark ${item.text} as not done` : `Mark ${item.text} as done`}
        onClick={onToggle}
      >
        <span aria-hidden="true">{item.done ? '✓' : ''}</span>
      </button>
      {editing ? (
        <input
          className="item-edit"
          value={draft}
          maxLength={120}
          autoFocus
          aria-label={`Edit ${kind === 'todo' ? 'task' : 'item'}`}
          onChange={(event) => setDraft(event.target.value)}
          onBlur={commit}
          onKeyDown={(event) => {
            if (event.key === 'Enter') commit()
            if (event.key === 'Escape') {
              setDraft(item.text)
              setEditing(false)
            }
          }}
        />
      ) : (
        <button type="button" className="item-text" onClick={() => { setDraft(item.text); setEditing(true) }}>
          {item.text}
        </button>
      )}
      {showQty && onQty && (
        <div className="qty">
          <button type="button" aria-label={`Fewer ${item.text}`} onClick={() => onQty(item.qty - 1)}>
            −
          </button>
          <span>{item.qty}</span>
          <button type="button" aria-label={`More ${item.text}`} onClick={() => onQty(item.qty + 1)}>
            +
          </button>
        </div>
      )}
      {!compact && showQty && !onQty && item.qty > 1 && <span className="qty-label">×{item.qty}</span>}
      {compact && kind === 'shopping' && item.qty > 1 && <span className="qty-label">×{item.qty}</span>}
      <button type="button" className="icon-btn" aria-label={`Remove ${item.text}`} onClick={onRemove}>
        ×
      </button>
    </li>
  )
}
