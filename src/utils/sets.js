// Per-set logging helpers.
// Tolerant of both formats:
//   • new: state.sets = [{ weight, reps, done }]
//   • old: state.completedSets = [bool], state.weight = "12.5kg each"
// so historical workouts logged before per-set tracking still render.

// Get the ISO week string (e.g. "2026-W26") for a given date.
export function getIsoWeek(date = new Date()) {
  const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
  const dayNum = d.getUTCDay() || 7
  d.setUTCDate(d.getUTCDate() + 4 - dayNum)
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  return `${d.getUTCFullYear()}-W${String(weekNo).padStart(2, '0')}`
}

export function getSetEntries(state) {
  if (!state) return []
  if (Array.isArray(state.sets)) return state.sets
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

// Compact label for a single set, e.g. "12.5×10" / "12.5kg" / "10".
export function fmtSetShort(s) {
  if (!s) return '—'
  const w = s.weight !== '' && s.weight != null ? String(s.weight) : ''
  const r = s.reps !== '' && s.reps != null ? String(s.reps) : ''
  if (w && r) return `${w}×${r}`
  if (w) return `${w}kg`
  if (r) return `${r} reps`
  return s.done ? '✓' : '—'
}

// One-line summary of the sets actually performed, e.g. "12.5kg×10, 12.5kg×10, 12.5kg×8".
// Falls back to the old free-text weight string for legacy entries.
export function formatSetsSummary(state) {
  if (state && Array.isArray(state.sets)) {
    const done = state.sets.filter(s => s.done)
    if (!done.length) return ''
    // If no weight/reps were logged (pure checkmarks), show nothing rather than "✓, ✓, ✓".
    const hasNumbers = done.some(s => (s.weight !== '' && s.weight != null) || (s.reps !== '' && s.reps != null))
    if (!hasNumbers) return ''
    return done.map(s => {
      const w = s.weight !== '' && s.weight != null ? `${s.weight}kg` : ''
      const r = s.reps !== '' && s.reps != null ? `${s.reps}` : ''
      if (w && r) return `${w}×${r}`
      if (w) return w
      if (r) return `${r} reps`
      return '✓'
    }).join(', ')
  }
  return state?.weight || ''
}

// Most recent logged performance of an exercise, scanning newest-first history.
// Returns { date, state, sets } or null.
export function getLastPerformance(history, exerciseId) {
  for (const session of history || []) {
    const st = session.exerciseStates?.find(s => s.id === exerciseId)
    if (!st) continue
    const sets = getSetEntries(st)
    const hasData = sets.some(s => s.done || s.weight || s.reps) || st.weight
    if (hasData) return { date: session.date, state: st, sets }
  }
  return null
}

// ────────────────────────────────────────────────────────────────────────────
// Progressive Overload Helpers — 3 strategies: weight_first, reps_first, manual
// ────────────────────────────────────────────────────────────────────────────

function roundToOne(v) { return Math.round(v * 10) / 10 }

function hasWeight(sets) {
  for (const s of sets || []) {
    const w = parseFloat(s.weight)
    if (!isNaN(w) && w > 0) return true
  }
  return false
}

// Parse a reps string like "8-12" → { min: 8, max: 12 }, "10" → { min: 10, max: 10 }, or null.
function parseRepRange(reps) {
  if (!reps) return null
  const m = String(reps).match(/^(\d+)\s*[-–]\s*(\d+)$/)
  if (m) return { min: parseInt(m[1], 10), max: parseInt(m[2], 10) }
  const n = parseInt(reps, 10)
  if (!isNaN(n) && n > 0) return { min: n, max: n }
  return null
}

// ── checkForStall ──────────────────────────────────────────────────────────
// Scan history newest-first to detect consecutive sessions with the same
// effective load (weight for weight_first, reps for reps_first).
export function checkForStall(exercise, history) {
  const po = exercise?.progressiveOverload
  if (!po || !po.enabled) return { stalled: false, consecutiveSessions: 0, suggestion: '' }

  const sessions = []
  for (const session of history || []) {
    const st = session.exerciseStates?.find(s => s.id === exercise.id)
    if (!st) continue
    const entries = getSetEntries(st)
    const doneEntries = entries.filter(e => e.done && e.weight && e.weight !== '')
    if (doneEntries.length === 0) continue
    sessions.push(doneEntries)
    if (sessions.length >= 10) break
  }

  if (sessions.length < 2) return { stalled: false, consecutiveSessions: sessions.length, suggestion: '' }

  // Compute the "effective load" of each session.
  const loads = sessions.map(sets => {
    if (po.type === 'weight_first' || po.type === 'manual') {
      const maxW = Math.max(...sets.map(s => parseFloat(s.weight) || 0))
      return { weight: maxW }
    }
    // reps_first — max reps hit
    const maxR = Math.max(...sets.map(s => parseInt(s.reps, 10) || 0))
    return { reps: maxR }
  })

  // Count consecutive sessions (newest first) at the same load
  const newest = loads[0]
  let count = 0
  for (const l of loads) {
    if (po.type === 'weight_first' || po.type === 'manual') {
      if (Math.abs((l.weight || 0) - (newest.weight || 0)) < 0.01) count++
      else break
    } else {
      if ((l.reps || 0) === (newest.reps || 0)) count++
      else break
    }
  }

  const stalled = count >= 2
  let suggestion = ''
  if (stalled) {
    if (po.type === 'weight_first') {
      const w = roundToOne(newest.weight || 0)
      suggestion = `Stalled at ${w}kg for ${count} sessions. Try increasing reps or take a deload.`
    } else if (po.type === 'reps_first') {
      suggestion = `Stalled at ${newest.reps || 0} reps for ${count} sessions. Time to increase weight!`
    } else {
      const w = roundToOne(newest.weight || 0)
      suggestion = `You've been at ${w}kg for ${count} sessions. Try pushing harder.`
    }
  }

  return { stalled, consecutiveSessions: count, suggestion }
}

// ── getProgressionPrompt ───────────────────────────────────────────────────
// Determine what progression advice to show the user for an exercise.
export function getProgressionPrompt(exercise, history) {
  const po = exercise?.progressiveOverload
  if (!po || !po.enabled) return { type: 'none', message: '', suggestion: '' }

  const lastPerf = getLastPerformance(history, exercise.id)
  if (!lastPerf) return { type: 'none', message: '', suggestion: '' }

  const stallInfo = checkForStall(exercise, history)
  const lastSets = lastPerf.sets || []

  if (po.type === 'weight_first') {
    const curW = Math.max(...lastSets.map(s => parseFloat(s.weight) || 0))
    if (!curW || curW <= 0) return { type: 'none', message: '', suggestion: '' }

    if (stallInfo.stalled) {
      const rMin = po.repRangeMin || 6
      const rMax = po.repRangeMax || 12
      const maxReps = Math.max(...lastSets.map(s => parseInt(s.reps, 10) || 0))
      if (maxReps < rMax) {
        const target = Math.min(maxReps + (po.repIncrement || 1), rMax)
        return {
          type: 'increase_reps',
          message: `Stalled at ${curW}kg. Increase reps to ${target}`,
          suggestion: `Add reps within ${rMin}–${rMax} range before increasing weight again`,
        }
      }
      const nextW = roundToOne(curW + (po.weightIncrement || 2.5))
      return {
        type: 'deload_suggested',
        message: `Stalled at ${curW}kg. Consider a deload week, then increase to ${nextW}kg`,
        suggestion: 'Take 40–60% of working weight and focus on technique',
      }
    }

    const nextW = roundToOne(curW + (po.weightIncrement || 2.5))
    return {
      type: 'increase_weight',
      message: `Ready to increase to ${nextW}kg?`,
      suggestion: `Next target: ${nextW}kg across all sets`,
    }
  }

  if (po.type === 'reps_first') {
    const rMin = po.repRangeMin || 6
    const rMax = po.repRangeMax || 12
    const curW = Math.max(...lastSets.map(s => parseFloat(s.weight) || 0))
    if (!curW || curW <= 0) return { type: 'none', message: '', suggestion: '' }

    const maxReps = Math.max(...lastSets.map(s => parseInt(s.reps, 10) || 0))
    if (maxReps >= rMax) {
      const nextW = roundToOne(curW + (po.weightIncrement || 2.5))
      return {
        type: 'increase_weight',
        message: `Hit ${maxReps} reps! Increase weight to ${nextW}kg, drop reps to ${rMin}`,
        suggestion: `New target: ${nextW}kg × ${rMin}`,
      }
    }

    const target = Math.min(maxReps + (po.repIncrement || 1), rMax)
    return {
      type: 'increase_reps',
      message: `Add ${po.repIncrement || 1} rep to reach ${target}`,
      suggestion: `Target reps within ${rMin}–${rMax}`,
    }
  }

  // manual strategy
  const curW = Math.max(...lastSets.map(s => parseFloat(s.weight) || 0))
  if (stallInfo.stalled) {
    return {
      type: 'stall_warning',
      message: `Been at ${curW}kg for ${stallInfo.consecutiveSessions} sessions. Try increasing?`,
      suggestion: 'Consider adding weight or reps next session',
    }
  }
  return {
    type: 'increase_weight',
    message: 'Ready to push harder? Try increasing weight or reps',
    suggestion: 'Manual progression — you decide the increment',
  }
}

// ── checkDeloadDue ─────────────────────────────────────────────────────────
// Determine if the user is due for a deload week based on consistent training.
export function checkDeloadDue(history, lastDeloadDate) {
  if (!history || history.length < 3) return { due: false, weeksSinceDeload: 0, message: '' }

  const weekSet = new Set()
  for (const session of history) {
    const d = new Date(session.date + 'T12:00:00')
    if (isNaN(d)) continue
    weekSet.add(getIsoWeek(d))
  }

  const totalWeeks = weekSet.size
  let weeksSinceDeload = totalWeeks
  if (lastDeloadDate) {
    const deloadWeek = getIsoWeek(new Date(lastDeloadDate + 'T12:00:00'))
    let count = 0
    for (const w of weekSet) {
      if (w > deloadWeek) count++
    }
    weeksSinceDeload = count || totalWeeks
  }

  if (weeksSinceDeload >= 5) {
    return {
      due: true,
      weeksSinceDeload,
      message: `You've been training consistently for ${weeksSinceDeload} weeks. Consider a deload week to recover and reset. Take 40–60% of your working weight and focus on technique.`,
    }
  }

  return { due: false, weeksSinceDeload, message: '' }
}

// ── computeOverload ────────────────────────────────────────────────────────
// Apply progressive overload to an exercise. Returns { lastIncreasedWeek, stallCount }
// if the week counter was bumped, or null if no change.
// Accepts optional history param to update stallCount.
export function computeOverload(exercise, lastPerf, history) {
  const po = exercise?.progressiveOverload
  if (!po || !po.enabled) return null
  const currentWeek = getIsoWeek()
  if (po.lastIncreasedWeek === currentWeek) {
    if (history && po.type !== 'manual') {
      const stall = checkForStall(exercise, history)
      return { lastIncreasedWeek: po.lastIncreasedWeek, stallCount: stall.consecutiveSessions }
    }
    return null
  }

  if (po.type === 'weight_first' && (!lastPerf || !hasWeight(lastPerf.sets))) return null
  if (po.type === 'reps_first' && !lastPerf) return null

  let stallCount = 0
  if (history && po.type !== 'manual') {
    const stall = checkForStall(exercise, history)
    stallCount = stall.consecutiveSessions
  }

  return { lastIncreasedWeek: currentWeek, stallCount }
}

// ── getOverloadTarget ──────────────────────────────────────────────────────
// Compute the per-set target values for pre-filling session inputs.
// Returns [{ weight: string, reps: string }] or null.
export function getOverloadTarget(exercise, lastPerf) {
  const po = exercise?.progressiveOverload
  if (!po || !po.enabled) return null

  const setCount = exercise.sets || 1
  const result = Array.from({ length: setCount }, (_, i) => ({ weight: '', reps: '' }))

  if (po.type === 'weight_first') {
    if (!lastPerf) return null
    for (let i = 0; i < setCount; i++) {
      const prevSet = lastPerf.sets?.[i]
      const prevW = prevSet ? parseFloat(prevSet.weight) : NaN
      if (isNaN(prevW) || prevW <= 0) return null
      result[i].weight = String(roundToOne(prevW + (po.weightIncrement || 2.5)))
    }
    return result
  }

  if (po.type === 'reps_first') {
    if (!lastPerf) return null
    const rMax = po.repRangeMax || 12
    for (let i = 0; i < setCount; i++) {
      const prevSet = lastPerf.sets?.[i]
      const prevR = prevSet ? parseInt(prevSet.reps, 10) : NaN
      if (isNaN(prevR) || prevR <= 0) return null
      result[i].reps = String(Math.min(prevR + (po.repIncrement || 1), rMax))
      result[i].weight = prevSet?.weight ?? ''
    }
    return result
  }

  // manual — no auto-fill
  return null
}
