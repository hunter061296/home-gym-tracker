import { exerciseKey } from '../utils/sets'

export const EQUIPMENT = [
  { id: 'dumbbell',   label: 'Dumbbells' },
  { id: 'barbell',    label: 'Barbell & plates' },
  { id: 'bench',      label: 'Bench' },
  { id: 'pullup_bar', label: 'Pull-up bar' },
  { id: 'dip_bars',   label: 'Dip bars' },
  { id: 'bands',      label: 'Resistance bands' },
  { id: 'kettlebell', label: 'Kettlebells' },
  { id: 'cable',      label: 'Cable machine' },
  { id: 'smith',      label: 'Smith machine' },
  { id: 'machine',    label: 'Weight machines' },
  { id: 'ball',       label: 'Exercise ball' },
  { id: 'ab_wheel',   label: 'Ab wheel' },
  { id: 'cardio',     label: 'Cardio machines' },
]
// How an exercise is logged: 'reps' (with kg or a band), 'time' (seconds) or 'cardio'
// (minutes and distance). `lib` is its library entry, if any.
export function measureOf(exercise, lib) {
  const set = exercise.measure || lib?.measure
  if (set) return set
  const name = exerciseKey(exercise)
  return /\b(planks?|side bridge|isometric|wall sit|l sit|dead hang|holds?)\b/.test(name) && !/push ?up/.test(name) ? 'time' : 'reps'
}

export const ALL_EQUIPMENT = EQUIPMENT.map(e => e.id)

// Band strengths, lightest first. Logged in place of a weight in kg.
export const BAND_LEVELS = ['X-Light', 'Light', 'Medium', 'Heavy', 'X-Heavy']

// For exercises that aren't in the library (built-in program names, older entries).
function guessEquipment(name) {
  if (/smith/.test(name)) return 'smith'
  if (/\bbands?\b/.test(name)) return 'bands'
  if (/cable|pushdown|pulldown|face pull|pallof|pull through/.test(name)) return 'cable'
  if (/kettlebell/.test(name)) return 'kettlebell'
  if (/dumbbell|goblet|hammer|shoulder press|skull/.test(name)) return 'dumbbell'
  if (/barbell|deadlift|\brdl\b|bench press|overhead press|good morning/.test(name)) return 'barbell'
  if (/machine|leg press|leg extension|leg curl|pec deck|hack squat/.test(name)) return 'machine'
  return 'body weight'
}

// Everything an exercise needs, as EQUIPMENT ids. `lib` is its library entry, if any.
export function requiredEquipment(exercise, lib) {
  const src = lib || exercise
  if (src.requires) return src.requires
  const name = exerciseKey(src)
  const steps = (lib?.instructions || []).join(' ').toLowerCase()
  const main = /smith/.test(name) ? 'smith' : lib?.equipment || guessEquipment(name)
  const needs = new Set()
  if (main !== 'body weight') needs.add(main)

  const freeWeight = ['dumbbell', 'barbell', 'kettlebell', 'bands', 'body weight', 'smith'].includes(main)
  if (/pull ?ups?\b|chin up|gorilla chin|hanging/.test(name) || (main === 'body weight' && /(pull|chin)[- ]?up bar/.test(steps))) needs.add('pullup_bar')
  if (/\bdips?\b/.test(name) && main !== 'machine') needs.add(/bench/.test(name) ? 'bench' : 'dip_bars')
  if (freeWeight && (/\bbench\b|incline|decline|skull|step up/.test(name) || /\bbench\b/.test(steps)) && !/no hyperextension bench|floor press/.test(name)) needs.add('bench')
  if (/^weighted/.test(name)) needs.add('dumbbell')
  if (/exercise ball/.test(name)) needs.add('ball')
  if (/ab (wheel|roller)/.test(name)) { needs.clear(); needs.add('ab_wheel') }
  if (/off of a dumbbell/.test(name)) needs.add('dumbbell')
  return [...needs]
}
