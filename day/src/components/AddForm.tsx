import { useState } from 'react'

interface AddFormProps {
  label: string
  placeholder: string
  showQty?: boolean
  compact?: boolean
  onAdd: (text: string, qty: number) => void
}

export function AddForm({ label, placeholder, showQty, compact, onAdd }: AddFormProps) {
  const [text, setText] = useState('')
  const [qty, setQty] = useState(1)

  const submit = () => {
    if (!text.trim()) return
    onAdd(text, qty)
    setText('')
    setQty(1)
  }

  return (
    <form
      className={`add-form ${compact ? 'is-compact' : ''}`}
      onSubmit={(event) => {
        event.preventDefault()
        submit()
      }}
    >
      <label className="sr-only" htmlFor={`add-${label}`}>
        {label}
      </label>
      <input
        id={`add-${label}`}
        value={text}
        maxLength={120}
        placeholder={placeholder}
        autoComplete="off"
        enterKeyHint="done"
        onChange={(event) => setText(event.target.value)}
      />
      {showQty && (
        <div className="qty">
          <button type="button" aria-label="Fewer" onClick={() => setQty((value) => Math.max(1, value - 1))}>
            −
          </button>
          <span>{qty}</span>
          <button type="button" aria-label="More" onClick={() => setQty((value) => Math.min(99, value + 1))}>
            +
          </button>
        </div>
      )}
      <button type="submit" className="btn btn-primary" disabled={!text.trim()}>
        Add
      </button>
    </form>
  )
}
