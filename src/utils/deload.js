import { getIsoWeek, getProgressionPrompt, exerciseKey } from './sets'

const DAY = 86400000
export const DELOAD_DAYS = 7
const EARLY_WEEKS = 3   // stalls can bring a deload forward, but not sooner than this
const EARLY_STALLS = 3

export const DELOAD_STYLES = {
  both:    { label: 'Fewer sets, a little lighter', detail: 'About half the sets with 10% less weight. A good default.', sets: 0.5, weight: 0.9 },
  sets:    { label: 'Fewer sets', detail: 'About half the sets at your normal weight. Keeps you used to heavy loads.', sets: 0.5, weight: 1 },
  lighter: { label: 'Lighter weights', detail: 'All your sets with 20% less weight. Good for sore joints.', sets: 1, weight: 0.8 },
}

export const toDay = (d = new Date()) => d.toLocaleDateString('en-CA')
const fromDay = s => new Date(s + 'T12:00:00')
export const addDays = (day, n) => { const d = fromDay(day); d.setDate(d.getDate() + n); return toDay(d) }

export function nextMonday() {
  const dow = new Date().getDay()
  return addDays(toDay(), ((8 - dow) % 7) || 7)
}

// Weeks in a row with normal training, newest first. A week off or a deload resets it.
export function trainingWeeksInARow(history, lastDeload) {
  const normal = new Set()
  const deloaded = new Set()
  for (const s of history || []) {
    const week = getIsoWeek(fromDay(s.date))
    ;(s.deload ? deloaded : normal).add(week)
  }
  if (lastDeload) deloaded.add(getIsoWeek(fromDay(lastDeload)))

  let count = 0
  for (let i = 0; ; i++) {
    const week = getIsoWeek(new Date(Date.now() - i * 7 * DAY))
    if (deloaded.has(week)) break
    if (normal.has(week)) count++
    else if (i > 0) break // this week may simply not have started yet
  }
  return count
}

// → { phase: 'active' | 'upcoming' | 'due' | 'none', weeks, ... }
export function deloadStatus({ plan, lastDeload, settings, history, program }) {
  const today = toDay()
  if (plan && today < plan.end) {
    if (today < plan.start) return { phase: 'upcoming', plan }
    const day = Math.round((fromDay(today) - fromDay(plan.start)) / DAY) + 1
    return { phase: 'active', plan, day }
  }

  const weeks = trainingWeeksInARow(history, lastDeload)
  if (!settings.remind) return { phase: 'none', weeks }
  if (weeks >= settings.everyWeeks) {
    return { phase: 'due', weeks, reason: `You've trained ${weeks} weeks in a row without an easier week.` }
  }
  if (weeks >= EARLY_WEEKS) {
    const exercises = new Map()
    for (const r of Object.values(program.routines)) for (const e of r.exercises) exercises.set(exerciseKey(e), e)
    const stalled = [...exercises.values()].filter(e => getProgressionPrompt(e, history).type === 'deload_suggested')
    if (stalled.length >= EARLY_STALLS) {
      return { phase: 'due', weeks, reason: `${stalled.length} exercises have stopped improving, including ${stalled[0].name}.` }
    }
  }
  return { phase: 'none', weeks }
}

export const deloadSetCount = (sets, style) => Math.max(1, Math.ceil(sets * DELOAD_STYLES[style].sets))

// Reduced weight, rounded down to a step the user can load.
export function deloadWeight(weight, style, step = 2.5) {
  const w = parseFloat(weight)
  if (!w) return weight ?? ''
  const target = w * DELOAD_STYLES[style].weight
  const rounded = DELOAD_STYLES[style].weight === 1 ? w : Math.floor(target / step + 1e-9) * step
  return String(Math.round((rounded || target) * 10) / 10)
}
