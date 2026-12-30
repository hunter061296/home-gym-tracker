// Adapts a routine to the equipment at the gym the user picked.
import { allExercises, equipmentFor, findInLibrary, measureFor } from '../services/localExercises'
import { DEFAULT_OVERLOAD } from '../data/defaultProgram'
import { kneeTag } from '../data/kneeSafety'
import { exerciseKey } from './sets'

// Movement patterns, first match wins, with replacements in order of preference.
// The first one the gym has equipment for is used.
const PATTERNS = [
  ['cardio', /treadmill|bike|cycling|elliptical|rowing machine|stair climber|outdoor|jump rope/, [
    'Treadmill Incline Walk', 'Stationary Bike', 'Elliptical', 'Rowing Machine', 'Outdoor Walk', 'Outdoor Cycling', 'Outdoor Run', 'Jump Rope']],
  ['hold', /plank|side bridge|isometric/, ['Plank', 'Side Bridge', 'Dead Bug']],
  ['rear_delt', /face pull|rear delt|reverse (pec|machine)|back fly|pull apart/, [
    'Face Pulls', 'Reverse Pec Deck', 'Band Face Pull', 'Band Pull Apart', 'Back Flyes - With Bands']],
  ['lateral_raise', /lateral raise|side lateral/, [
    'Cable Lateral Raise', 'Side Lateral Raise', 'Lateral Raise - With Bands']],
  ['triceps', /tricep|pushdown|skull|close grip bench/, [
    'Triceps Pushdown', 'Machine Triceps Extension', 'Band Triceps Pushdown', 'Speed Band Overhead Triceps', 'Push-Ups - Close Triceps Position', 'Body Tricep Press']],
  ['vertical_push', /shoulder press|overhead press|military|arnold|handstand/, [
    'Dumbbell Shoulder Press', 'Leverage Shoulder Press', 'Smith Machine Overhead Shoulder Press', 'Overhead Press', 'Shoulder Press - With Bands', 'Handstand Push-Ups']],
  ['vertical_pull', /pull ?ups?\b|chin up|pulldown/, [
    'Weighted Pull-Ups', 'Pullups', 'Wide-Grip Lat Pulldown', 'Chin-Up', 'Band Lat Pulldown', 'Band-Assisted Pull-Up']],
  ['leg_curl', /leg curl|ham raise/, [
    'Seated Leg Curl', 'Lying Leg Curls', 'Band Leg Curl', 'Floor Glute-Ham Raise']],
  ['row', /(?<!upright )\brows?\b/, [
    'Seated Cable Row', 'Chest-Supported Row', 'Bent Over Two-Dumbbell Row', 'Smith Machine Bent Over Row', 'Barbell Bent-Over Row', 'Band Seated Row']],
  ['hammer_curl', /hammer/, [
    'Hammer Curls', 'Cable Hammer Curls - Rope Attachment', 'Band Hammer Curl', 'Band Biceps Curl']],
  ['biceps', /curl/, [
    'Cable Curl', 'Dumbbell Bicep Curl', 'Hammer Curls', 'Machine Bicep Curl', 'Band Biceps Curl', 'Band Hammer Curl', 'Chin-Up']],
  ['hinge', /romanian|\brdl\b|deadlift|good morning/, [
    'Barbell Romanian Deadlift', 'Stiff-Legged Dumbbell Deadlift', 'Smith Machine Stiff-Legged Deadlift', 'Band Romanian Deadlift', 'Band Good Morning']],
  ['hip_thrust', /hip thrust|bridge|pull through|hip lift/, [
    'Barbell Hip Thrust (or Smith Machine)', 'Smith Machine Hip Raise', 'Cable Pull-Through or Good Morning', 'Band Hip Thrust', 'Single Leg Glute Bridge', 'Butt Lift (Bridge)']],
  ['knee_extension', /leg extension/, [
    'Leg Extension (machine)', 'Leg Extensions', 'Band Leg Extension', 'Band Leg Press']],
  ['calf', /calf|calves/, [
    'Smith Machine Calf Raise', 'Standing Calf Raises', 'Seated Calf Raise', 'Standing Dumbbell Calf Raise', 'Calf Raises - With Bands']],
  ['squat', /squat|leg press|lunge|step up/, [
    'Leg Press', 'Hack Squat', 'Goblet Squat', 'Smith Machine Squat', 'Squats - With Bands', 'Band Leg Press', 'Bodyweight Squat']],
  ['hanging_core', /hanging|knee raise|leg raise/, [
    'Hanging Leg Raise', 'Reverse Crunch', 'Bent-Knee Hip Raise']],
  ['incline_push', /incline.*(press|bench)/, [
    'Incline Dumbbell Press', 'Smith Machine Incline Bench Press', 'Leverage Incline Chest Press', 'Band Incline Press', 'Pushups']],
  ['push', /\bdips?\b|press|push ?ups?\b|bench/, [
    'Dumbbell Bench Press', 'Machine Bench Press', 'Smith Machine Bench Press', 'Barbell Bench Press', 'Band Chest Press', 'Pushups', 'Push-Up Wide']],
  ['chest_fly', /fly|flye|pec deck|cross ?over|butterfly/, [
    'Pec Deck', 'Dumbbell Flyes', 'Cable Crossover', 'Cross Over - With Bands', 'Band Chest Press']],
]

const WEIGHTS = ['dumbbell', 'barbell', 'cable', 'machine', 'smith', 'kettlebell']

const patternOf = (exercise) => PATTERNS.find(([, re]) => re.test(exerciseKey(exercise)))
const muscleOf = (exercise) => (exercise.primaryMuscles?.[0] || findInLibrary(exercise)?.primaryMuscles?.[0] || exercise.target || '').toLowerCase()

export const isAvailable = (exercise, gym) => equipmentFor(exercise).every(id => gym.equipment.includes(id))

// Replacements the gym can do, best first. `exclude` holds exercise keys already in use.
export function alternativesFor(exercise, gym, { aclMode, exclude = new Set() } = {}) {
  const pattern = patternOf(exercise)
  const muscle = muscleOf(exercise)
  const preferred = (pattern?.[2] || []).map(name => findInLibrary({ name })).filter(Boolean)
  const sameMuscle = allExercises().filter(e => e.primaryMuscles[0] === muscle)
  const samePattern = sameMuscle.filter(e => pattern && patternOf(e) === pattern)

  const seen = new Set([exerciseKey(exercise), ...exclude])
  const matches = [...preferred, ...samePattern, ...sameMuscle].filter(e => {
    const key = exerciseKey(e)
    if (seen.has(key) || !isAvailable(e, gym) || (aclMode && kneeTag(e) === 'avoid')) return false
    seen.add(key)
    return true
  })
  // Bands are the fallback wherever there are weights or machines
  if (!gym.equipment.some(id => WEIGHTS.includes(id))) return matches
  const isBand = e => e.equipment === 'bands'
  return [...matches.filter(e => !isBand(e)), ...matches.filter(isBand)]
}

// Turns a library entry into a program exercise, keeping the plan of the one it replaces.
const DEFAULTS = {
  reps: { sets: 3, reps: '10–12' },
  time: { sets: 3, reps: '30–45 sec' },
  cardio: { sets: 1, reps: '20 min' },
}

export function toProgramExercise(lib, base) {
  const measure = measureFor(lib)
  const sameMeasure = base && measureFor(base) === measure
  return {
    id: `${base ? base.id : 'custom'}-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: lib.name,
    sets: base?.sets ?? DEFAULTS[measure].sets,
    reps: sameMeasure ? base.reps : DEFAULTS[measure].reps,
    ...(lib.measure && { measure: lib.measure }),
    ...(base?.supersetWithNext && { supersetWithNext: true }),
    restSeconds: base?.restSeconds,
    tip: '',
    notes: '',
    target: lib.primaryMuscles?.[0] || '',
    secondaryMuscles: lib.secondaryMuscles || [],
    instructions: lib.instructions || [],
    yImages: lib.images || [],
    progressiveOverload: { ...(base?.progressiveOverload || DEFAULT_OVERLOAD) },
    ...(base && { swappedFrom: base.swappedFrom || base.name }),
  }
}

// The routine as it will be done at this gym. Exercises with no possible replacement
// stay in the list, marked `unavailable`.
export function adaptToGym(exercises, gym, aclMode) {
  const used = new Set(exercises.filter(e => isAvailable(e, gym)).map(exerciseKey))
  return exercises.map(e => {
    if (isAvailable(e, gym)) return e
    const chosen = gym.swaps?.[exerciseKey(e)]
    const saved = chosen && findInLibrary({ name: chosen })
    const lib = saved && isAvailable(saved, gym) && !used.has(exerciseKey(saved))
      ? saved
      : alternativesFor(e, gym, { aclMode, exclude: used })[0]
    if (!lib) return { ...e, unavailable: true }
    used.add(exerciseKey(lib))
    return { ...toProgramExercise(lib, e), id: `${e.id}@${gym.id}` }
  })
}
