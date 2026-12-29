import { formatClock, planFast, sessionsFrom } from '../src/fasting.ts'
import type { MealLog } from '../src/types.ts'

function at(year: number, month: number, day: number, hour: number, minute: number): number {
  return new Date(year, month - 1, day, hour, minute, 0, 0).getTime()
}

function meal(id: string, time: number, kind: MealLog['kind'] = 'lunch'): MealLog {
  return { id, at: time, kind }
}

function assert(condition: unknown, message: string): void {
  if (!condition) throw new Error(message)
}

const noonish = at(2026, 12, 29, 12, 3)
const first = planFast([meal('a', noonish)], noonish)
assert(first.phase === 'eating', 'first meal should open the eating window')
assert(formatClock(first.stopEatingAt) === '8:03pm', `expected stop 8:03pm, got ${formatClock(first.stopEatingAt)}`)
assert(first.headline.includes('8:03pm'), 'headline should recommend 8:03pm')

const lateStart = at(2026, 12, 29, 21, 15)
const late = planFast([meal('b', lateStart, 'dinner')], lateStart)
assert(late.phase === 'eating', 'late first meal should still open a window')
assert(formatClock(late.windowStart) === '9:15pm', `late window should start 9:15pm, got ${formatClock(late.windowStart)}`)
assert(formatClock(late.stopEatingAt) === '5:15am', `late stop should be 5:15am, got ${formatClock(late.stopEatingAt)}`)
assert(formatClock(late.nextEatAt) === '9:15pm', `next eat after late window should be 9:15pm, got ${formatClock(late.nextEatAt)}`)
assert(late.shifted, 'late first meal should shift the window')

const afterLateWindow = planFast([meal('b', lateStart, 'dinner')], at(2026, 12, 30, 6, 0))
assert(afterLateWindow.phase === 'fasting', 'after 5:15am the late window should be fasting')
assert(formatClock(afterLateWindow.nextEatAt) === '9:15pm', 'next eat should stay 9:15pm the next evening')

const lunch = at(2026, 12, 29, 12, 0)
const lateExtra = at(2026, 12, 29, 21, 15)
const extra = planFast([meal('c', lunch), meal('d', lateExtra, 'dinner')], lateExtra)
assert(extra.lastMealAt === lateExtra, 'late extra meal should be kept')
assert(formatClock(extra.nextEatAt) === '1:15pm', `late extra meal should push next eat to 1:15pm, got ${formatClock(extra.nextEatAt)}`)

const sessions = sessionsFrom([meal('c', lunch), meal('d', lateExtra, 'dinner')])
assert(sessions.length === 1, 'a 9:15pm meal after a noon window is still the same session')

const emptyMorning = planFast([], at(2026, 12, 29, 9, 0))
assert(emptyMorning.phase === 'before-default', 'morning with no meals uses the default window')
assert(formatClock(emptyMorning.nextEatAt) === '12:00pm', 'default next eat is noon')

console.log('fasting checks passed')
