import { ACCENTS, WALLPAPERS, type InkId, type TextScale, type WallpaperId, type WidgetList, type WidgetPrefs } from '../types'

interface WidgetSettingsProps {
  prefs: WidgetPrefs
  onChange: (patch: Partial<WidgetPrefs>) => void
  onClose: () => void
}

export function WidgetSettings({ prefs, onChange, onClose }: WidgetSettingsProps) {
  return (
    <div className="sheet-backdrop" role="presentation" onMouseDown={onClose}>
      <div
        className="sheet"
        role="dialog"
        aria-modal="true"
        aria-labelledby="widget-settings-title"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <header className="sheet-head">
          <h2 id="widget-settings-title">Home screen list</h2>
          <button type="button" className="text-btn" onClick={onClose}>
            Done
          </button>
        </header>
        <label className="field">
          Title
          <input
            value={prefs.title}
            maxLength={24}
            onChange={(event) => onChange({ title: event.target.value })}
          />
        </label>
        <fieldset className="field">
          <legend>Show</legend>
          <div className="choice-row">
            {([
              ['todo', 'To-do'],
              ['shopping', 'Shopping'],
              ['both', 'Both'],
            ] as [WidgetList, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${prefs.list === value ? 'is-on' : ''}`}
                onClick={() => onChange({ list: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <label className="field">
          How many items
          <input
            type="range"
            min={3}
            max={12}
            value={prefs.maxItems}
            onChange={(event) => onChange({ maxItems: Number(event.target.value) })}
          />
          <span className="field-note">{prefs.maxItems}</span>
        </label>
        <label className="field">
          See-through
          <input
            type="range"
            min={8}
            max={88}
            value={Math.round(prefs.opacity * 100)}
            onChange={(event) => onChange({ opacity: Number(event.target.value) / 100 })}
          />
          <span className="field-note">{Math.round(prefs.opacity * 100)}% solid</span>
        </label>
        <fieldset className="field">
          <legend>Text size</legend>
          <div className="choice-row">
            {([
              ['s', 'Small'],
              ['m', 'Medium'],
              ['l', 'Large'],
            ] as [TextScale, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${prefs.textScale === value ? 'is-on' : ''}`}
                onClick={() => onChange({ textScale: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Wallpaper</legend>
          <div className="choice-row">
            {WALLPAPERS.map((paper) => (
              <button
                key={paper.id}
                type="button"
                className={`chip ${prefs.wallpaper === paper.id ? 'is-on' : ''}`}
                onClick={() => onChange({ wallpaper: paper.id as WallpaperId, ink: paper.ink })}
              >
                {paper.label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Text</legend>
          <div className="choice-row">
            {([
              ['light', 'Light'],
              ['dark', 'Dark'],
            ] as [InkId, string][]).map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={`chip ${prefs.ink === value ? 'is-on' : ''}`}
                onClick={() => onChange({ ink: value })}
              >
                {label}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset className="field">
          <legend>Colour</legend>
          <div className="swatches">
            {ACCENTS.map((color) => (
              <button
                key={color}
                type="button"
                className={`swatch ${prefs.accent === color ? 'is-on' : ''}`}
                style={{ background: color }}
                aria-label={`Use colour ${color}`}
                onClick={() => onChange({ accent: color })}
              />
            ))}
          </div>
        </fieldset>
        <label className="toggle">
          <input
            type="checkbox"
            checked={prefs.hideDone}
            onChange={(event) => onChange({ hideDone: event.target.checked })}
          />
          Hide checked items
        </label>
        <label className="toggle">
          <input
            type="checkbox"
            checked={prefs.showAdd}
            onChange={(event) => onChange({ showAdd: event.target.checked })}
          />
          Show the add box
        </label>
      </div>
    </div>
  )
}
