import { useMemo, useState } from 'react'
import {
  formatClock,
  formatWhen,
  fromLocalInput,
  planFast,
  remainingLabel,
  toLocalInput,
} from '../fasting'
import { MEAL_KINDS, type MealKind, type MealLog } from '../types'

interface FastingPanelProps {
  meals: MealLog[]
  now: number
  onLog: (kind: MealKind, at: number) => void
  onUpdate: (id: string, patch: { kind?: MealKind; at?: number }) => void
  onRemove: (id: string) => void
}

export function FastingPanel({ meals, now, onLog, onUpdate, onRemove }: FastingPanelProps) {
  const plan = useMemo(() => planFast(meals, now), [meals, now])
  const [kind, setKind] = useState<MealKind>('lunch')
  const [when, setWhen] = useState(() => toLocalInput(now))
  const [editingId, setEditingId] = useState<string | null>(null)

  const recent = [...meals].sort((a, b) => b.at - a.at).slice(0, 12)

  const logAt = (nextKind: MealKind, useNow: boolean) => {
    const at = useNow ? Date.now() : fromLocalInput(when)
    if (at == null) return
    onLog(nextKind, at)
    setKind(nextKind)
    setWhen(toLocalInput(Date.now()))
  }

  return (
    <div className="fast-stack">
      <section className="panel fast-hero">
        <p className="kicker">
          {plan.phase === 'eating' || plan.phase === 'default-open'
            ? 'Eating window'
            : plan.lateMeal && plan.lastMealAt
              ? 'Late meal'
              : 'Fasting'}
        </p>
        <h2>{plan.headline}</h2>
        <p>{plan.detail}</p>
        <dl className="fast-times">
          <div>
            <dt>Window</dt>
            <dd>
              {formatWhen(plan.windowStart, now)} – {formatWhen(plan.windowEnd, now)}
            </dd>
          </div>
          <div>
            <dt>{plan.lateMeal ? 'Late meal' : 'Stop eating'}</dt>
            <dd>{formatWhen(plan.stopEatingAt, now)}</dd>
          </div>
          <div className={plan.lateMeal ? 'is-next' : undefined}>
            <dt>Eat next</dt>
            <dd>{formatWhen(plan.nextEatAt, now)}</dd>
          </div>
          <div>
            <dt>{plan.phase === 'eating' || plan.phase === 'default-open' ? 'Window left' : 'Until next eat'}</dt>
            <dd>
              {plan.phase === 'eating' || plan.phase === 'default-open'
                ? remainingLabel(plan.stopEatingAt, now)
                : remainingLabel(plan.nextEatAt, now)}
            </dd>
          </div>
        </dl>
      </section>

      <section className="panel">
        <h2>Log a meal</h2>
        <p>Tap a meal to log it. Change the time first if you ate earlier.</p>
        <label className="field">
          Time you ate
          <input
            type="datetime-local"
            value={when}
            onChange={(event) => setWhen(event.target.value)}
          />
        </label>
        <div className="choice-row meal-kinds">
          {MEAL_KINDS.map((item) => (
            <button
              key={item.id}
              type="button"
              className={`chip ${kind === item.id ? 'is-on' : ''}`}
              onClick={() => setKind(item.id)}
            >
              {item.label}
            </button>
          ))}
        </div>
        <div className="meal-actions">
          <button type="button" className="btn btn-primary" onClick={() => logAt(kind, true)}>
            I ate now
          </button>
          <button type="button" className="btn" onClick={() => logAt(kind, false)}>
            Log at this time
          </button>
        </div>
        <div className="choice-row meal-kinds">
          {MEAL_KINDS.map((item) => (
            <button key={`log-${item.id}`} type="button" className="btn" onClick={() => logAt(item.id, false)}>
              Log {item.label.toLowerCase()}
            </button>
          ))}
        </div>
      </section>

      <section className="panel">
        <h2>Recommended meals</h2>
        <p>
          {plan.lateMeal
            ? 'After a late meal, the next recommended meal is 16 hours later. This is a schedule, not medical advice.'
            : 'These times follow the current 8-hour window. They are a schedule, not medical advice.'}
        </p>
        <ul className="meal-recs">
          {plan.meals.map((item) => (
            <li key={item.at} className={item.logged ? 'is-done' : ''}>
              <strong>
                {item.title} · {formatWhen(item.at, now)}
              </strong>
              <span>{item.idea}</span>
            </li>
          ))}
        </ul>
      </section>

      <section className="panel">
        <h2>Logged meals</h2>
        {recent.length === 0 ? (
          <p className="empty">No meals logged yet. The default window is 12:00pm to 8:00pm.</p>
        ) : (
          <ul className="meal-log">
            {recent.map((meal) => (
              <li key={meal.id}>
                {editingId === meal.id ? (
                  <div className="meal-edit">
                    <select
                      value={meal.kind}
                      onChange={(event) => onUpdate(meal.id, { kind: event.target.value as MealKind })}
                    >
                      {MEAL_KINDS.map((item) => (
                        <option key={item.id} value={item.id}>
                          {item.label}
                        </option>
                      ))}
                    </select>
                    <input
                      type="datetime-local"
                      value={toLocalInput(meal.at)}
                      onChange={(event) => {
                        const at = fromLocalInput(event.target.value)
                        if (at != null) onUpdate(meal.id, { at })
                      }}
                    />
                    <button type="button" className="text-btn" onClick={() => setEditingId(null)}>
                      Done
                    </button>
                  </div>
                ) : (
                  <>
                    <button type="button" className="item-text" onClick={() => setEditingId(meal.id)}>
                      {MEAL_KINDS.find((item) => item.id === meal.kind)?.label} · {formatWhen(meal.at, now)}
                    </button>
                    <button type="button" className="icon-btn" aria-label={`Remove meal at ${formatClock(meal.at)}`} onClick={() => onRemove(meal.id)}>
                      ×
                    </button>
                  </>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
