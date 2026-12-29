import type { MealKind, MealLog } from './types'

export const EATING_HOURS = 8
export const FASTING_HOURS = 16
export const EATING_MS = EATING_HOURS * 60 * 60 * 1000
export const FASTING_MS = FASTING_HOURS * 60 * 60 * 1000
export const DEFAULT_START_MINUTES = 12 * 60
export const DEFAULT_END_MINUTES = 20 * 60

export type FastPhase = 'before-default' | 'default-open' | 'default-ended' | 'eating' | 'fasting' | 'ready'

export interface RecommendedMeal {
  at: number
  kind: MealKind
  title: string
  idea: string
  logged: boolean
}

export interface EatingSession {
  firstMealAt: number
  lastMealAt: number
  windowStart: number
  windowEnd: number
  nextEatAt: number
  late: boolean
  meals: MealLog[]
}

export interface FastPlan {
  phase: FastPhase
  now: number
  windowStart: number
  windowEnd: number
  stopEatingAt: number
  nextEatAt: number
  firstMealAt: number | null
  lastMealAt: number | null
  shifted: boolean
  lateMeal: boolean
  headline: string
  detail: string
  meals: RecommendedMeal[]
  sessionMeals: MealLog[]
}

function pad(value: number): string {
  return String(value).padStart(2, '0')
}

export function formatClock(ms: number): string {
  const date = new Date(ms)
  let hours = date.getHours()
  const minutes = date.getMinutes()
  const suffix = hours >= 12 ? 'pm' : 'am'
  hours = hours % 12 || 12
  return `${hours}:${pad(minutes)}${suffix}`
}

export function formatWhen(ms: number, now = Date.now()): string {
  const date = new Date(ms)
  const today = new Date(now)
  const tomorrow = new Date(now)
  tomorrow.setDate(today.getDate() + 1)
  const clock = formatClock(ms)
  if (date.toDateString() === today.toDateString()) return clock
  if (date.toDateString() === tomorrow.toDateString()) return `${clock} tomorrow`
  return `${date.toLocaleDateString(undefined, { weekday: 'short' })} ${clock}`
}

export function toLocalInput(ms: number): string {
  const date = new Date(ms)
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function fromLocalInput(value: string): number | null {
  if (!value) return null
  const parsed = new Date(value)
  const time = parsed.getTime()
  return Number.isFinite(time) ? time : null
}

function atLocalMinutes(day: Date, minutes: number): number {
  return new Date(day.getFullYear(), day.getMonth(), day.getDate(), 0, minutes, 0, 0).getTime()
}

function defaultWindow(now: number): { start: number; end: number } {
  const day = new Date(now)
  return {
    start: atLocalMinutes(day, DEFAULT_START_MINUTES),
    end: atLocalMinutes(day, DEFAULT_END_MINUTES),
  }
}

function isAfterDefaultEnd(ms: number): boolean {
  return ms > defaultWindow(ms).end
}

function mealKindFor(ms: number): MealKind {
  const hour = new Date(ms).getHours()
  if (hour >= 5 && hour < 11) return 'breakfast'
  if (hour >= 11 && hour < 15) return 'lunch'
  if (hour >= 15 && hour < 17) return 'snack'
  if (hour >= 17 && hour < 22) return 'dinner'
  return 'snack'
}

function mealTitle(kind: MealKind): string {
  if (kind === 'breakfast') return 'Breakfast'
  if (kind === 'lunch') return 'Lunch'
  if (kind === 'dinner') return 'Dinner'
  return 'Snack'
}

function mealIdea(kind: MealKind): string {
  if (kind === 'breakfast') return 'Eggs or yoghurt with fruit.'
  if (kind === 'lunch') return 'Protein, vegetables, and a grain.'
  if (kind === 'dinner') return 'A filling plate with protein and vegetables.'
  return 'Fruit, nuts, or yoghurt.'
}

function nextEatAfter(session: Omit<EatingSession, 'nextEatAt'>): number {
  if (session.late || session.lastMealAt > session.windowEnd) return session.lastMealAt + FASTING_MS
  return session.windowEnd + FASTING_MS
}

function openNormalSession(meal: MealLog): EatingSession {
  const windowStart = meal.at
  const windowEnd = meal.at + EATING_MS
  const base = {
    firstMealAt: meal.at,
    lastMealAt: meal.at,
    windowStart,
    windowEnd,
    late: false,
    meals: [meal],
  }
  return { ...base, nextEatAt: nextEatAfter(base) }
}

function openLateSession(meal: MealLog): EatingSession {
  const day = defaultWindow(meal.at)
  const base = {
    firstMealAt: meal.at,
    lastMealAt: meal.at,
    windowStart: day.start,
    windowEnd: day.end,
    late: true,
    meals: [meal],
  }
  return { ...base, nextEatAt: nextEatAfter(base) }
}

function openSession(meal: MealLog): EatingSession {
  return isAfterDefaultEnd(meal.at) ? openLateSession(meal) : openNormalSession(meal)
}

export function sessionsFrom(meals: MealLog[]): EatingSession[] {
  const sorted = [...meals].sort((a, b) => a.at - b.at || a.id.localeCompare(b.id))
  const sessions: EatingSession[] = []
  for (const meal of sorted) {
    const current = sessions[sessions.length - 1]
    if (!current || meal.at >= current.nextEatAt) {
      sessions.push(openSession(meal))
      continue
    }
    current.meals.push(meal)
    current.lastMealAt = Math.max(current.lastMealAt, meal.at)
    if (meal.at > current.windowEnd) current.late = true
    current.nextEatAt = nextEatAfter(current)
  }
  return sessions
}

function recommendedMeals(start: number, end: number, logged: MealLog[]): RecommendedMeal[] {
  const slots = [start, start + 4 * 60 * 60 * 1000, end - 30 * 60 * 1000]
  return slots.map((at) => {
    const kind = mealKindFor(at)
    const nearby = logged.some((meal) => Math.abs(meal.at - at) <= 90 * 60 * 1000)
    return {
      at,
      kind,
      title: mealTitle(kind),
      idea: mealIdea(kind),
      logged: nearby,
    }
  })
}

function nextMealOnly(at: number): RecommendedMeal[] {
  const kind = mealKindFor(at)
  return [
    {
      at,
      kind,
      title: 'Next meal',
      idea: mealIdea(kind),
      logged: false,
    },
  ]
}

function latestSession(meals: MealLog[]): EatingSession | null {
  const sessions = sessionsFrom(meals)
  return sessions[sessions.length - 1] ?? null
}

function latePlan(session: EatingSession, now: number): FastPlan {
  const nextEatAt = session.nextEatAt
  if (now < nextEatAt) {
    return {
      phase: 'fasting',
      now,
      windowStart: session.windowStart,
      windowEnd: session.windowEnd,
      stopEatingAt: session.lastMealAt,
      nextEatAt,
      firstMealAt: session.firstMealAt,
      lastMealAt: session.lastMealAt,
      shifted: false,
      lateMeal: true,
      headline: `Eat next at ${formatWhen(nextEatAt, now)}`,
      detail: `Late meal logged at ${formatWhen(session.lastMealAt, now)}, after the eating window. The fast starts from that meal. Next recommended meal is ${formatWhen(nextEatAt, now)}, 16 hours later.`,
      meals: nextMealOnly(nextEatAt),
      sessionMeals: session.meals,
    }
  }
  return {
    phase: 'ready',
    now,
    windowStart: nextEatAt,
    windowEnd: nextEatAt + EATING_MS,
    stopEatingAt: nextEatAt + EATING_MS,
    nextEatAt,
    firstMealAt: session.firstMealAt,
    lastMealAt: session.lastMealAt,
    shifted: false,
    lateMeal: true,
    headline: `Time to eat, from ${formatWhen(nextEatAt, now)}`,
    detail: `The 16-hour fast after the late meal ended at ${formatWhen(nextEatAt, now)}. Log the first meal and the stop time will be 8 hours after that meal.`,
    meals: recommendedMeals(nextEatAt, nextEatAt + EATING_MS, []),
    sessionMeals: [],
  }
}

export function planFast(meals: MealLog[], now = Date.now()): FastPlan {
  const session = latestSession(meals)
  const defaults = defaultWindow(now)

  if (!session) {
    if (now < defaults.start) {
      return {
        phase: 'before-default',
        now,
        windowStart: defaults.start,
        windowEnd: defaults.end,
        stopEatingAt: defaults.end,
        nextEatAt: defaults.start,
        firstMealAt: null,
        lastMealAt: null,
        shifted: false,
        lateMeal: false,
        headline: `Eat from ${formatClock(defaults.start)}`,
        detail: `Default eating window is ${formatClock(defaults.start)} to ${formatClock(defaults.end)}. Log the first meal and the stop time becomes that meal plus 8 hours.`,
        meals: recommendedMeals(defaults.start, defaults.end, []),
        sessionMeals: [],
      }
    }
    if (now <= defaults.end) {
      return {
        phase: 'default-open',
        now,
        windowStart: defaults.start,
        windowEnd: defaults.end,
        stopEatingAt: defaults.end,
        nextEatAt: defaults.start,
        firstMealAt: null,
        lastMealAt: null,
        shifted: false,
        lateMeal: false,
        headline: `Stop eating at ${formatClock(defaults.end)}`,
        detail: `Default window is open until ${formatClock(defaults.end)}. After the first meal, the stop time moves to 8 hours after that meal.`,
        meals: recommendedMeals(defaults.start, defaults.end, []),
        sessionMeals: [],
      }
    }
    const lateNext = now + FASTING_MS
    return {
      phase: 'default-ended',
      now,
      windowStart: defaults.start,
      windowEnd: defaults.end,
      stopEatingAt: defaults.end,
      nextEatAt: lateNext,
      firstMealAt: null,
      lastMealAt: null,
      shifted: false,
      lateMeal: true,
      headline: 'Default window has ended',
      detail: `The usual window was ${formatClock(defaults.start)} to ${formatClock(defaults.end)}. If work means you can only eat now, log the meal. That is a late meal: the fast starts then, and the next recommended meal is 16 hours later.`,
      meals: nextMealOnly(lateNext),
      sessionMeals: [],
    }
  }

  if (session.late || session.lastMealAt > session.windowEnd) {
    return latePlan(session, now)
  }

  const shifted =
    new Date(session.windowStart).getHours() !== 12 || new Date(session.windowStart).getMinutes() !== 0
  const sessionMeals = session.meals
  const recs = recommendedMeals(session.windowStart, session.windowEnd, sessionMeals)

  if (now < session.windowEnd) {
    return {
      phase: 'eating',
      now,
      windowStart: session.windowStart,
      windowEnd: session.windowEnd,
      stopEatingAt: session.windowEnd,
      nextEatAt: session.nextEatAt,
      firstMealAt: session.firstMealAt,
      lastMealAt: session.lastMealAt,
      shifted,
      lateMeal: false,
      headline: `Stop eating at ${formatWhen(session.windowEnd, now)}`,
      detail: `First meal was ${formatWhen(session.firstMealAt, now)}. This eating window runs until ${formatWhen(session.windowEnd, now)}, 8 hours later.${
        shifted ? ' The window moved with the first meal.' : ''
      }`,
      meals: recs,
      sessionMeals,
    }
  }

  if (now < session.nextEatAt) {
    return {
      phase: 'fasting',
      now,
      windowStart: session.windowStart,
      windowEnd: session.windowEnd,
      stopEatingAt: session.windowEnd,
      nextEatAt: session.nextEatAt,
      firstMealAt: session.firstMealAt,
      lastMealAt: session.lastMealAt,
      shifted,
      lateMeal: false,
      headline: `Eat next at ${formatWhen(session.nextEatAt, now)}`,
      detail: `The eating window closed at ${formatWhen(session.windowEnd, now)}. Fast for 16 hours, then eat again at ${formatWhen(session.nextEatAt, now)}.`,
      meals: recs,
      sessionMeals,
    }
  }

  return {
    phase: 'ready',
    now,
    windowStart: session.nextEatAt,
    windowEnd: session.nextEatAt + EATING_MS,
    stopEatingAt: session.nextEatAt + EATING_MS,
    nextEatAt: session.nextEatAt,
    firstMealAt: session.firstMealAt,
    lastMealAt: session.lastMealAt,
    shifted: true,
    lateMeal: false,
    headline: `Time to eat, from ${formatWhen(session.nextEatAt, now)}`,
    detail: `The fast ended at ${formatWhen(session.nextEatAt, now)}. Log the first meal and the stop time will be 8 hours after that meal.`,
    meals: recommendedMeals(session.nextEatAt, session.nextEatAt + EATING_MS, []),
    sessionMeals: [],
  }
}

export function remainingLabel(target: number, now: number): string {
  const delta = Math.max(0, target - now)
  const hours = Math.floor(delta / 3_600_000)
  const minutes = Math.floor((delta % 3_600_000) / 60_000)
  if (hours <= 0) return `${minutes} min`
  return `${hours}h ${minutes}m`
}
