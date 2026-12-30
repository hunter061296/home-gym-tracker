// Builds the exercises and starting sets for a workout.
import { getLastPerformance, getOverloadTarget, parseRepRange } from './sets'
import { deloadSetCount, deloadWeight } from './deload'
import { adaptToGym } from './gymPlan'

// The routine as it should be done today: right equipment, fewer sets on a deload.
export function planWorkout(routine, { gym, aclMode, deload }) {
  const exercises = adaptToGym(routine.exercises, gym, aclMode)
  return deload ? exercises.map(e => ({ ...e, sets: deloadSetCount(e.sets, deload.style) })) : exercises
}

// Empty values for one set, and how to repeat a previous one.
export const blankSet = () => ({ weight: '', reps: '', done: false })
const repeatHold = (prev) => (prev?.secs ? { secs: prev.secs } : {})

export function startingState(exercise, history, deload) {
  const last = getLastPerformance(history, exercise)
  const targets = deload ? null : getOverloadTarget(exercise, last)
  const lastDone = last?.sets.filter(s => s.done) || []

  const sets = Array.from({ length: exercise.sets }, (_, i) => {
    if (deload) {
      const prev = lastDone[i] || lastDone[lastDone.length - 1]
      return {
        weight: prev ? deloadWeight(prev.weight, deload.style, exercise.progressiveOverload?.weightIncrement) : '',
        reps: prev?.reps ? String(Math.min(parseInt(prev.reps, 10), parseRepRange(exercise.reps)?.min || Infinity)) : '',
        ...repeatHold(prev),
        done: false,
      }
    }
    return { ...blankSet(), ...targets?.[i] }
  })
  return { id: exercise.id, name: exercise.name, sets }
}
