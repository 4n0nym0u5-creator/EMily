import { formatClock, formatWhen, planFast, sessionsFrom } from '../src/fasting.ts'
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
assert(late.phase === 'fasting', 'a 9:15pm meal after the day window should start the fast')
assert(late.lateMeal, '9:15pm should be treated as a late meal')
assert(formatClock(late.nextEatAt) === '1:15pm', `next meal after 9:15pm should be 1:15pm, got ${formatClock(late.nextEatAt)}`)
assert(formatWhen(late.nextEatAt, lateStart) === '1:15pm tomorrow', `next meal should be shown as 1:15pm tomorrow, got ${formatWhen(late.nextEatAt, lateStart)}`)
assert(late.headline.includes('1:15pm tomorrow'), `headline should show the next meal clearly, got ${late.headline}`)
assert(!late.headline.includes('5:15am'), 'late meal must not recommend eating until 5:15am')
assert(!late.detail.includes('5:15am'), 'late meal detail must not mention 5:15am')
assert(formatClock(late.stopEatingAt) !== '5:15am', 'stop time must not become 5:15am')
assert(late.meals.every((item) => formatClock(item.at) !== '5:15am'), 'recommended meals must not include 5:15am')

const afterLateMorning = planFast([meal('b', lateStart, 'dinner')], at(2026, 12, 30, 6, 0))
assert(afterLateMorning.phase === 'fasting', 'the morning after a 9:15pm late meal should still be fasting')
assert(formatWhen(afterLateMorning.nextEatAt, at(2026, 12, 30, 6, 0)) === '1:15pm', 'next eat the next morning should be 1:15pm')

const lunch = at(2026, 12, 29, 12, 0)
const lateExtra = at(2026, 12, 29, 21, 15)
const extra = planFast([meal('c', lunch), meal('d', lateExtra, 'dinner')], lateExtra)
assert(extra.lastMealAt === lateExtra, 'late extra meal should be kept')
assert(extra.phase === 'fasting', 'a meal after the stop time should start the fast')
assert(formatClock(extra.nextEatAt) === '1:15pm', `late extra meal should push next eat to 1:15pm, got ${formatClock(extra.nextEatAt)}`)
assert(extra.headline.includes('1:15pm'), 'late extra meal headline should show 1:15pm')

const sessions = sessionsFrom([meal('c', lunch), meal('d', lateExtra, 'dinner')])
assert(sessions.length === 1, 'a 9:15pm meal after a noon window is still the same session')
assert(sessions[0]?.late === true, 'that session should be marked late')

const emptyMorning = planFast([], at(2026, 12, 29, 9, 0))
assert(emptyMorning.phase === 'before-default', 'morning with no meals uses the default window')
assert(formatClock(emptyMorning.nextEatAt) === '12:00pm', 'default next eat is noon')

const emptyEvening = planFast([], at(2026, 12, 29, 21, 15))
assert(emptyEvening.phase === 'default-ended', 'after 8pm with no meals the default window has ended')
assert(formatWhen(emptyEvening.nextEatAt, at(2026, 12, 29, 21, 15)) === '1:15pm tomorrow', 'logging at 9:15pm should point to 1:15pm tomorrow')
assert(!emptyEvening.detail.includes('5:15am'), 'empty evening copy must not open a window until 5:15am')

console.log('fasting checks passed')
