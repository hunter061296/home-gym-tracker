// Strength stats derived from per-set history. See [[project-home-gym-set-logging]].
import { getSetEntries, exerciseKey, findExerciseState, fmtSet } from './sets'

// Epley estimated 1-rep max for a single set.
export function e1rm(weight, reps) {
  const w = parseFloat(weight)
  if (!w || w <= 0) return 0
  const r = parseFloat(reps)
  const reps2 = r > 0 ? r : 1
  return w * (1 + reps2 / 30)
}

// Best done set in a state by estimated 1RM → { weight, reps, e1rm } or null.
export function bestSet(state) {
  let best = null
  for (const s of getSetEntries(state)) {
    if (!s.done) continue
    const est = e1rm(s.weight, s.reps)
    if (est <= 0) continue
    if (!best || est > best.e1rm) {
      best = { weight: parseFloat(s.weight), reps: parseFloat(s.reps) || null, e1rm: est }
    }
  }
  return best
}

// What counts as "better" for an exercise, in order of preference. Band work has no
// single number to compare, so it has no metric.
const METRICS = [
  { id: 'e1rm', label: 'Estimated 1RM', unit: 'kg', of: s => e1rm(s.weight, s.reps) },
  { id: 'secs', label: 'Longest hold', unit: 's', of: s => parseFloat(s.secs) || 0 },
  { id: 'km', label: 'Distance', unit: ' km', of: s => parseFloat(s.km) || 0 },
  { id: 'mins', label: 'Time', unit: ' min', of: s => parseFloat(s.mins) || 0 },
  { id: 'reps', label: 'Most reps', unit: ' reps', of: s => (s.weight ? 0 : parseFloat(s.reps) || 0) },
]

function bestFor(metric, state) {
  let best = null
  for (const s of getSetEntries(state)) {
    const value = s.done ? metric.of(s) : 0
    if (value > (best?.value || 0)) best = { value, set: s }
  }
  return best
}

const metricFor = (states) => METRICS.find(m => states.some(st => bestFor(m, st)))

// Heaviest weight lifted (any reps) among done sets.
export function topWeight(state) {
  let max = 0
  for (const s of getSetEntries(state)) {
    if (!s.done) continue
    const w = parseFloat(s.weight)
    if (w > max) max = w
  }
  return max
}

// Total volume = Σ(weight × reps) over done sets.
export function volume(state) {
  let v = 0
  for (const s of getSetEntries(state)) {
    if (!s.done) continue
    const w = parseFloat(s.weight)
    const r = parseFloat(s.reps)
    if (w > 0 && r > 0) v += w * r
  }
  return v
}

// Chronological (oldest→newest) series of an exercise across history.
export function exerciseSeries(history, exercise) {
  const points = []
  for (const session of history || []) {
    if (session.deload) continue // lighter on purpose, would look like a dip
    const st = findExerciseState(session, exercise)
    if (!st) continue
    const bs = bestSet(st)
    const tw = topWeight(st)
    points.push({
      date: session.date,
      sessionId: session.id,
      e1rm: bs?.e1rm || 0,
      topWeight: tw,
      volume: volume(st),
      best: bs,
      summary: st,
    })
  }
  return points.reverse() // history is newest-first
}

// The number to chart for a series → { label, unit, values } or null.
export function progressMetric(series) {
  const metric = metricFor(series.map(p => p.summary))
  if (!metric) return null
  const values = series.map(p => bestFor(metric, p.summary)?.value).filter(Boolean)
  return { label: metric.label, unit: metric.unit, values }
}

// Exercises that appear anywhere in history, newest-first, one entry per exercise.
export function exercisesInHistory(history) {
  const seen = new Map()
  for (const session of history || []) {
    for (const st of session.exerciseStates || []) {
      const key = exerciseKey(st)
      if (!seen.has(key)) seen.set(key, { key, id: st.id, name: st.name, lastDate: session.date })
    }
  }
  return [...seen.values()]
}

// Personal records set in a session vs all prior history (only counts beating an
// existing best — the first time you log weights just sets the baseline).
export function detectPRs(history, sessionId) {
  const current = (history || []).find(s => s.id === sessionId)
  if (!current || current.deload) return []
  const prior = (history || []).filter(s => s.id !== sessionId)
  const prs = []
  for (const st of current.exerciseStates || []) {
    const metric = metricFor([st])
    if (!metric) continue
    const best = bestFor(metric, st)
    let priorBest = 0
    for (const ps of prior) {
      const pst = findExerciseState(ps, st)
      const value = pst && bestFor(metric, pst)?.value
      if (value > priorBest) priorBest = value
    }
    if (priorBest > 0 && best.value > priorBest + 0.01) {
      prs.push({ id: st.id, name: st.name, text: fmtSet(best.set) })
    }
  }
  return prs
}
