import { DEFAULT_PROGRAM } from '../data/defaultProgram'
import { MUSCLE_GROUPS, findInLibrary } from '../services/localExercises'
import { doneCount, exerciseKey } from './sets'
import { addDays, toDay } from './deload'

const groupOf = (muscle) => MUSCLE_GROUPS.find(g => g.muscles.includes((muscle || '').toLowerCase()))?.label

// Monday of the week `weeksAgo` weeks back.
export function weekStart(weeksAgo = 0) {
  const dow = new Date().getDay()
  return addDays(toDay(), -((dow + 6) % 7) - weeksAgo * 7)
}

// Completed working sets per muscle group for one week. A set counts 1 for the main
// muscle and 0.5 for each helping muscle. → [{ label, sets }] with most sets first
export function weeklySets(history, program, start) {
  const known = new Map()
  for (const p of [DEFAULT_PROGRAM, program]) {
    for (const r of Object.values(p.routines)) for (const e of r.exercises) known.set(exerciseKey(e), e)
  }
  const end = addDays(start, 7)
  const totals = new Map(MUSCLE_GROUPS.filter(g => g.label !== 'Cardio' && g.label !== 'Neck').map(g => [g.label, 0]))

  for (const session of history) {
    if (session.date < start || session.date >= end) continue
    for (const state of session.exerciseStates || []) {
      const sets = doneCount(state)
      const lib = findInLibrary(state)
      const planned = known.get(exerciseKey(state))
      const main = groupOf(lib?.primaryMuscles?.[0]) || groupOf(planned?.target)
      const helpers = new Set((lib?.secondaryMuscles || planned?.secondaryMuscles || []).map(groupOf))
      helpers.delete(main)
      if (totals.has(main)) totals.set(main, totals.get(main) + sets)
      for (const h of helpers) if (totals.has(h)) totals.set(h, totals.get(h) + sets / 2)
    }
  }
  return [...totals].map(([label, sets]) => ({ label, sets })).sort((a, b) => b.sets - a.sets)
}
