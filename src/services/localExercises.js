import HOME_GYM from '../data/exerciseLibrary'
import COMMERCIAL_GYM from '../data/commercialGymExercises'

// Merge both libraries so commercial gym exercises appear in search
const ALL_EXERCISES = [...HOME_GYM, ...COMMERCIAL_GYM]

export const YUHONAS_BASE =
  'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/'

// Muscle/bodypart label used in search UI chips
export const MUSCLE_GROUPS = [
  { label: 'Chest',       muscles: ['chest'] },
  { label: 'Back',        muscles: ['middle back', 'lats', 'lower back', 'traps'] },
  { label: 'Shoulders',   muscles: ['shoulders', 'front deltoids', 'medial deltoids'] },
  { label: 'Biceps',      muscles: ['biceps'] },
  { label: 'Triceps',     muscles: ['triceps'] },
  { label: 'Core',        muscles: ['abdominals'] },
  { label: 'Glutes',      muscles: ['glutes'] },
  { label: 'Hamstrings',  muscles: ['hamstrings'] },
  { label: 'Quads',       muscles: ['quadriceps'] },
  { label: 'Calves',      muscles: ['calves'] },
]

export const EQUIPMENT_GROUPS = [
  { label: 'Dumbbell',    value: 'dumbbell' },
  { label: 'Barbell',     value: 'barbell' },
  { label: 'Bodyweight',  value: 'body weight' },
  { label: 'Bands',       value: 'bands' },
  { label: 'Cable',       value: 'cable' },
  { label: 'Machine',     value: 'machine' },
  { label: 'Kettlebell',  value: 'kettlebell' },
  { label: 'Other',       value: 'other' },
].filter(g => ALL_EXERCISES.some(ex => ex.equipment === g.value)) // hide filters with nothing behind them

function normalize(s) {
  return (s || '').toLowerCase().trim()
}

function matchesMuscle(ex, muscles) {
  return muscles.some(m =>
    ex.primaryMuscles.some(p => normalize(p).includes(normalize(m))) ||
    ex.secondaryMuscles.some(p => normalize(p).includes(normalize(m)))
  )
}

export function searchByName(query, limit = 30) {
  const q = normalize(query)
  if (!q) return []
  return ALL_EXERCISES
    .filter(ex => normalize(ex.name).includes(q))
    .slice(0, limit)
}

export function filterExercises({ query = '', muscleGroup = null, equipment = null } = {}, limit = 40) {
  let results = ALL_EXERCISES
  if (equipment) results = results.filter(ex => normalize(ex.equipment) === normalize(equipment))
  if (muscleGroup) {
    const muscles = MUSCLE_GROUPS.find(g => g.label === muscleGroup)?.muscles || []
    results = results.filter(ex => matchesMuscle(ex, muscles))
  }
  if (query) {
    const q = normalize(query)
    results = results.filter(ex => normalize(ex.name).includes(q))
  }
  return results.slice(0, limit)
}

export function findByName(name) {
  const q = normalize(name)
  return ALL_EXERCISES.find(ex => normalize(ex.name) === q) ||
         ALL_EXERCISES.find(ex => normalize(ex.name).includes(q)) ||
         null
}

// Build two image URLs for CSS 2-frame animation
export function getYuhonaImageUrls(images) {
  if (!images?.length) return null
  return images.map(p => YUHONAS_BASE + p)
}
