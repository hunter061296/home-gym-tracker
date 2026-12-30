// Per-set logging helpers.
// Tolerant of both formats:
//   • new: state.sets = [{ weight, reps, done }]
//   • old: state.completedSets = [bool], state.weight = "12.5kg each"
// so historical workouts logged before per-set tracking still render.

import { BAND_LEVELS } from '../data/equipment'

// Get the ISO week string (e.g. "2026-W26") for a given date.
export function getIsoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`
}

// Working sets only: warm-ups never count towards records, progression or totals.
export function getSetEntries(state) {
  if (!state) return []
  if (Array.isArray(state.sets)) return state.sets.filter(s => !s.warmup)
  if (Array.isArray(state.completedSets)) {
    return state.completedSets.map(done => ({ weight: '', reps: '', done: !!done }))
  }
  return []
}

export function doneCount(state) {
  return getSetEntries(state).filter(s => s.done).length
}

export function totalSets(state) {
  return getSetEntries(state).length
}

export function isExerciseComplete(state) {
  const sets = getSetEntries(state)
  return sets.length > 0 && sets.every(s => s.done)
}

// "12.5" → "12.5kg"; band levels such as "Medium" stay as they are.
const fmtWeight = w => (isNaN(parseFloat(w)) ? String(w) : `${w}kg`)

const has = v => v !== '' && v != null

// Label for one set: "12.5kg×10", "Medium×12", "10 reps", "45s", "20 min · 3 km".
// `short` drops the kg unit, for tight columns.
export function fmtSet(s, short = false) {
  if (!s) return '—'
  if (has(s.secs)) return `${s.secs}s`
  if (has(s.mins) || has(s.km)) return [has(s.mins) && `${s.mins} min`, has(s.km) && `${s.km} km`].filter(Boolean).join(' · ')
  if (has(s.weight) && has(s.reps)) return `${short ? s.weight : fmtWeight(s.weight)}×${s.reps}`
  if (has(s.weight)) return fmtWeight(s.weight)
  if (has(s.reps)) return `${s.reps} reps`
  return s.done ? '✓' : '—'
}

// One-line summary of the sets actually performed, e.g. "12.5kg×10, 12.5kg×8".
// Falls back to the old free-text weight string for legacy entries, and to nothing
// when sets were only ticked off.
export function formatSetsSummary(state) {
  if (!Array.isArray(state?.sets)) return state?.weight || ''
  const done = getSetEntries(state).filter(s => s.done)
  return done.some(s => fmtSet(s) !== '✓') ? done.map(s => fmtSet(s)).join(', ') : ''
}

// Permanent identity of an exercise, shared by every routine that uses it.
// Names can't be edited, while ids differ per routine slot and have been reused.
export function exerciseKey(ex) {
  const name = (ex?.name || '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()
  return name || ex?.id || ''
}

// The logged state for an exercise within one session, or undefined.
export function findExerciseState(session, exercise) {
  const states = session?.exerciseStates || []
  const key = exerciseKey(exercise)
  const matches = states.filter(s => (s.name ? exerciseKey(s) === key : s.id === exercise.id))
  return matches.find(s => s.id === exercise.id) || matches[0]
}

// Most recent logged performance of an exercise, scanning newest-first history.
// Only completed sets count: unfinished ones are blanked but keep their position.
// Returns { date, state, sets } or null.
export function getLastPerformance(history, exercise) {
  for (const session of history || []) {
    if (session.deload) continue // lighter on purpose
    const st = findExerciseState(session, exercise)
    if (!st) continue
    const sets = getSetEntries(st)
    if (!sets.some(s => s.done) && !st.weight) continue
    return {
      date: session.date,
      state: st,
      sets: sets.map(s => (s.done ? s : { weight: '', reps: '', done: false })),
    }
  }
  return null
}

// ────────────────────────────────────────────────────────────────────────────
// Progressive Overload Helpers — 3 strategies: weight_first, reps_first, manual
// ────────────────────────────────────────────────────────────────────────────

function roundToOne(v) { return Math.round(v * 10) / 10 }

// Parse a reps string like "8-12" → { min: 8, max: 12 }, "10" → { min: 10, max: 10 }, or null.
export function parseRepRange(reps) {
  if (!reps) return null
  const m = String(reps).match(/^(\d+)\s*[-–]\s*(\d+)/)
  if (m) return { min: parseInt(m[1], 10), max: parseInt(m[2], 10) }
  const n = parseInt(reps, 10)
  if (!isNaN(n) && n > 0) return { min: n, max: n }
  return null
}

const STALL_SESSIONS = 3

const setWeight = s => parseFloat(s?.weight) || 0
const setReps = s => parseInt(s?.reps, 10) || 0
const maxWeight = sets => Math.max(0, ...sets.map(setWeight))

// How many sessions in a row (newest first) topped out at the same weight.
function sessionsAtSameWeight(exercise, history) {
  let weight = null
  let count = 0
  for (const session of history || []) {
    if (session.deload) continue // lighter on purpose
    const st = findExerciseState(session, exercise)
    if (!st) continue
    const w = maxWeight(getSetEntries(st).filter(s => s.done))
    if (!w) continue
    if (weight === null) weight = w
    if (Math.abs(w - weight) > 0.01) break
    count++
  }
  return count
}

// Reps every set must reach before weight goes up. Weight-first uses the bottom of
// the exercise's own range ("8–10" → 8); reps-first uses the top of its rep range.
export function repsToProgress(exercise) {
  const po = exercise.progressiveOverload || {}
  if (po.type === 'reps_first') return po.repRangeMax || 12
  return parseRepRange(exercise.reps)?.min || po.repRangeMin || 6
}

// True only when every planned set was completed with weight and enough reps.
function earnedIncrease(exercise, sets) {
  const done = sets.filter(s => s.done && setWeight(s) > 0)
  const goal = repsToProgress(exercise)
  return done.length >= (exercise.sets || 1) && done.every(s => setReps(s) >= goal)
}

const NO_PROMPT = { type: 'none', message: '' }

// Top of the exercise's rep range, used when there is no kg weight to add.
function topReps(exercise, timed) {
  const po = exercise.progressiveOverload || {}
  if (timed) return parseRepRange(exercise.reps)?.max || 45
  return (po.type !== 'reps_first' && parseRepRange(exercise.reps)?.max) || po.repRangeMax || 12
}

const repsDone = sets => sets.filter(s => s.done && setReps(s) > 0)
const hitTop = (exercise, sets, timed) => {
  const done = repsDone(sets)
  return done.length >= (exercise.sets || 1) && done.every(s => setReps(s) >= topReps(exercise, timed))
}

// Timed holds progress like bodyweight reps, 5 seconds at a time.
const HOLD_STEP = 5
const isTimed = sets => sets.some(s => s.secs)
const secsAsReps = sets => sets.map(s => ({ ...s, reps: s.secs }))

// Bands, bodyweight and holds: add reps or seconds first, then make it harder.
function unweightedPrompt(exercise, rawSets) {
  const timed = isTimed(rawSets)
  const sets = timed ? secsAsReps(rawSets) : rawSets
  const done = repsDone(sets)
  const po = exercise.progressiveOverload
  if (!done.length || po.type === 'manual') return NO_PROMPT
  const top = topReps(exercise, timed)
  const goal = timed ? `${top} seconds` : `${top} reps`
  if (!hitTop(exercise, sets, timed)) {
    return {
      type: 'increase_reps',
      message: timed ? `Hold longer until every set reaches ${goal}` : `Add reps until every set reaches ${top}`,
      badge: timed ? `+${HOLD_STEP}s` : `+${po.repIncrement || 1} rep`,
    }
  }
  const level = BAND_LEVELS.indexOf(done[done.length - 1].weight)
  // On assisted pull-ups the band helps, so progress means a lighter one
  const next = BAND_LEVELS[level + (/assisted/i.test(exercise.name) ? -1 : 1)]
  return {
    type: 'make_harder',
    message: level >= 0 && next
      ? `Every set hit ${goal}. Try the ${next.toLowerCase()} band`
      : timed
        ? `Every set hit ${goal}. Try a tougher version`
        : `Every set hit ${goal}. Make it harder: lower for 3 seconds, pause at the hardest point, or try a tougher version`,
  }
}

// ── getProgressionPrompt ───────────────────────────────────────────────────
// Determine what progression advice to show the user for an exercise.
// Types: none, increase_weight, increase_reps, make_harder, hold, deload_suggested, stall_warning
export function getProgressionPrompt(exercise, history) {
  const po = exercise?.progressiveOverload
  if (!po?.enabled) return NO_PROMPT

  const lastPerf = getLastPerformance(history, exercise)
  if (!lastPerf) return NO_PROMPT
  const curW = maxWeight(lastPerf.sets)
  if (!curW) return unweightedPrompt(exercise, lastPerf.sets)

  const nextW = roundToOne(curW + (po.weightIncrement || 2.5))
  const goal = repsToProgress(exercise)
  const atWeight = sessionsAtSameWeight(exercise, history)

  if (po.type === 'manual') {
    return atWeight >= STALL_SESSIONS
      ? { type: 'stall_warning', message: `${curW}kg for ${atWeight} sessions. Try adding weight or reps?` }
      : NO_PROMPT
  }

  if (earnedIncrease(exercise, lastPerf.sets)) {
    return {
      type: 'increase_weight',
      badge: `+${po.weightIncrement || 2.5}kg`,
      message: po.type === 'reps_first'
        ? `Every set hit ${goal} reps. Go up to ${nextW}kg and drop to ${po.repRangeMin || 6} reps`
        : `Every set hit ${goal}+ reps. Go up to ${nextW}kg`,
    }
  }

  if (po.type === 'reps_first') {
    return { type: 'increase_reps', badge: `+${po.repIncrement || 1} rep`, message: `Stay at ${curW}kg and add reps until every set reaches ${goal}` }
  }

  if (atWeight >= STALL_SESSIONS) {
    return {
      type: 'deload_suggested',
      message: `${curW}kg for ${atWeight} sessions without ${goal} reps on every set. Consider dropping about 10% and building back up`,
    }
  }
  return { type: 'hold', message: `Stay at ${curW}kg until every set reaches ${goal} reps` }
}

// ── getOverloadTarget ──────────────────────────────────────────────────────
// Per-set values for pre-filling a session, following the same rule as the prompt.
// Returns [{ weight: string, reps: string }] or null.
export function getOverloadTarget(exercise, lastPerf) {
  const po = exercise?.progressiveOverload
  if (!po?.enabled || po.type === 'manual' || !lastPerf) return null

  const doneSets = lastPerf.sets.filter(s => s.done && setWeight(s) > 0)
  if (!doneSets.length) {
    // Bands, bodyweight and holds: keep the band and aim for a little more
    const timed = isTimed(lastPerf.sets)
    const sets = timed ? secsAsReps(lastPerf.sets) : lastPerf.sets
    const done = repsDone(sets)
    if (!done.length || hitTop(exercise, sets, timed)) return null
    const step = timed ? HOLD_STEP : po.repIncrement || 1
    return Array.from({ length: exercise.sets || 1 }, (_, i) => {
      const prev = setReps(sets[i]) ? sets[i] : done[done.length - 1]
      const next = String(Math.max(setReps(prev), Math.min(setReps(prev) + step, topReps(exercise, timed))))
      return timed ? { secs: next } : { weight: prev.weight ?? '', reps: next }
    })
  }

  const increase = earnedIncrease(exercise, lastPerf.sets)
  const step = increase ? (po.weightIncrement || 2.5) : 0

  return Array.from({ length: exercise.sets || 1 }, (_, i) => {
    const own = lastPerf.sets[i]
    const prev = own?.done && setWeight(own) > 0 ? own : doneSets[doneSets.length - 1]
    const weight = String(roundToOne(setWeight(prev) + step))
    if (po.type !== 'reps_first') return { weight, reps: '' }
    if (increase) return { weight, reps: String(po.repRangeMin || 6) }
    const reps = setReps(prev)
    return { weight, reps: reps ? String(Math.min(reps + (po.repIncrement || 1), repsToProgress(exercise))) : '' }
  })
}
