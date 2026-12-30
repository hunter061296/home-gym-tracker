import HOME_GYM from '../data/exerciseLibrary'
import COMMERCIAL_GYM from '../data/commercialGymExercises'
import BAND_EXERCISES from '../data/bandExercises'
import CARDIO_EXERCISES from '../data/cardioExercises'
import GYM_LIBRARY from '../data/gymLibrary'
import { requiredEquipment, measureOf } from '../data/equipment'
import { exerciseKey } from '../utils/sets'
import { loadCustomExercises, saveCustomExercises } from './storage'

const BUILT_IN = [...COMMERCIAL_GYM, ...BAND_EXERCISES, ...CARDIO_EXERCISES, ...HOME_GYM, ...GYM_LIBRARY]
const BUILT_IN_BY_KEY = new Map()
for (const ex of BUILT_IN) {
  const key = exerciseKey(ex)
  if (!BUILT_IN_BY_KEY.has(key)) BUILT_IN_BY_KEY.set(key, ex)
}

// ── The user's own exercises ─────────────────────────────────────────────────
let custom = loadCustomExercises()

export function saveCustomExercise(ex) {
  custom = [ex, ...custom.filter(c => c.id !== ex.id)]
  saveCustomExercises(custom)
}

export function deleteCustomExercise(id) {
  custom = custom.filter(c => c.id !== id)
  saveCustomExercises(custom)
}

export const allExercises = () => [...custom, ...BUILT_IN_BY_KEY.values()]

// Library entry with exactly this name, or undefined.
export function findInLibrary(exercise) {
  const key = exerciseKey(exercise)
  return custom.find(c => exerciseKey(c) === key) || BUILT_IN_BY_KEY.get(key)
}

export const equipmentFor = (exercise) => requiredEquipment(exercise, findInLibrary(exercise))
export const measureFor = (exercise) => measureOf(exercise, findInLibrary(exercise))
export const usesBands = (exercise) => equipmentFor(exercise).includes('bands')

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
  { label: 'Forearms',    muscles: ['forearms'] },
  { label: 'Hips',        muscles: ['abductors', 'adductors'] },
  { label: 'Neck',        muscles: ['neck'] },
  { label: 'Cardio',      muscles: ['cardio'] },
]

export const EQUIPMENT_GROUPS = [
  { label: 'Dumbbell',    value: 'dumbbell' },
  { label: 'Barbell',     value: 'barbell' },
  { label: 'Bodyweight',  value: 'body weight' },
  { label: 'Bands',       value: 'bands' },
  { label: 'Cable',       value: 'cable' },
  { label: 'Machine',     value: 'machine' },
  { label: 'Kettlebell',  value: 'kettlebell' },
  { label: 'Smith',       value: 'smith' },
  { label: 'Ball',        value: 'ball' },
  { label: 'Cardio',      value: 'cardio' },
]

function normalize(s) {
  return (s || '').toLowerCase().trim()
}

function matchesMuscle(ex, muscles) {
  return muscles.some(m =>
    ex.primaryMuscles.some(p => normalize(p).includes(normalize(m))) ||
    ex.secondaryMuscles.some(p => normalize(p).includes(normalize(m)))
  )
}

// Every typed word must appear in the name. Muscle filters list primary matches first.
export function filterExercises({ query = '', muscleGroup = null, equipment = null, customOnly = false, gymEquipment = null } = {}) {
  let results = customOnly ? custom : allExercises()
  if (equipment) results = results.filter(ex => normalize(ex.equipment) === equipment)
  if (gymEquipment) results = results.filter(ex => requiredEquipment(ex, ex).every(id => gymEquipment.includes(id)))
  if (muscleGroup) {
    const muscles = MUSCLE_GROUPS.find(g => g.label === muscleGroup)?.muscles || []
    const isPrimary = ex => ex.primaryMuscles.some(p => muscles.includes(normalize(p)))
    results = results.filter(ex => matchesMuscle(ex, muscles))
    results = [...results.filter(isPrimary), ...results.filter(ex => !isPrimary(ex))]
  }
  const words = exerciseKey({ name: query }).split(' ').filter(Boolean)
  if (words.length) results = results.filter(ex => words.every(w => exerciseKey(ex).includes(w)))
  return results
}

// Build two image URLs for CSS 2-frame animation
export function getYuhonaImageUrls(images) {
  if (!images?.length) return null
  return images.map(p => YUHONAS_BASE + p)
}
