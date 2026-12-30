import { DEFAULT_PROGRAM, DEFAULT_OVERLOAD } from '../data/defaultProgram'
import { ALL_EQUIPMENT } from '../data/equipment'
import { PLATES } from '../utils/plates'

function readJson(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const writeJson = (key, value) => localStorage.setItem(key, JSON.stringify(value))

// Migrate old progressiveOverload config ({ type: 'weight'|'reps', incrementWeight, ... })
// to the new 3-strategy format (type: 'weight_first'|'reps_first'|'manual').
function migrateOverloadConfig(po) {
  if (!po) return { ...DEFAULT_OVERLOAD }

  // Already new format — ensure all fields exist
  if (po.type !== 'weight' && po.type !== 'reps') {
    return {
      ...DEFAULT_OVERLOAD,
      ...po,
      stallCount: po.stallCount ?? 0,
      repRangeMin: po.repRangeMin ?? 6,
      repRangeMax: po.repRangeMax ?? 12,
    }
  }

  // Old format migration
  return {
    enabled: po.enabled ?? false,
    type: po.type === 'weight' ? 'weight_first' : 'reps_first',
    lastIncreasedWeek: po.lastIncreasedWeek ?? null,
    stallCount: 0,
    weightIncrement: po.incrementWeight ?? DEFAULT_OVERLOAD.weightIncrement,
    repIncrement: po.incrementReps ?? DEFAULT_OVERLOAD.repIncrement,
    repRangeMin: po.repRangeMin ?? 6,
    repRangeMax: po.repRangeMax ?? 12,
  }
}

export const DEFAULT_TIMER_SETTINGS = {
  autoStart: true,
  vibration: true,
  audioBeep: true,
  restTimes: { compound: 90, isolation: 60, rehab: 45, core: 45 },
}

export function loadTimerSettings() {
  try {
    const s = localStorage.getItem('timer_settings')
    if (s) {
      const parsed = JSON.parse(s)
      return { ...DEFAULT_TIMER_SETTINGS, ...parsed, restTimes: { ...DEFAULT_TIMER_SETTINGS.restTimes, ...parsed.restTimes } }
    }
  } catch {}
  return { ...DEFAULT_TIMER_SETTINGS, restTimes: { ...DEFAULT_TIMER_SETTINGS.restTimes } }
}

export function saveTimerSettings(s) {
  localStorage.setItem('timer_settings', JSON.stringify(s))
}

export function loadAclMode() {
  try {
    const v = localStorage.getItem('acl_mode')
    if (v !== null) return JSON.parse(v)
  } catch {}
  return true
}

export function saveAclMode(v) {
  localStorage.setItem('acl_mode', JSON.stringify(v))
}

// Fields we always sync from DEFAULT_PROGRAM for built-in exercises so they stay current.
const SYNC_FIELDS = ['instructions', 'target', 'secondaryMuscles', 'yImages', 'svgKey']

// Ensure every exercise has a progressiveOverload field, migrating old formats.
function ensureOverloadField(exercises) {
  return exercises.map(ex => {
    if (!ex.progressiveOverload) {
      return { ...ex, progressiveOverload: { ...DEFAULT_OVERLOAD } }
    }
    const migrated = migrateOverloadConfig(ex.progressiveOverload)
    return { ...ex, progressiveOverload: migrated }
  })
}

function buildDefaultById() {
  const map = {}
  for (const routine of Object.values(DEFAULT_PROGRAM.routines)) {
    for (const ex of routine.exercises) map[ex.id] = ex
  }
  return map
}

function syncExercises(exercises, defaultById) {
  return exercises.map(ex => {
    const def = defaultById[ex.id]
    if (!def) return ex
    const synced = { ...ex }
    for (const field of SYNC_FIELDS) {
      if (def[field] !== undefined) synced[field] = def[field]
      else delete synced[field]
    }
    return synced
  })
}

// One-time update for programs saved before Upper B had a chest press. It runs once, so
// removing the exercise afterwards sticks.
function addChestPress(routines) {
  if (localStorage.getItem('chest_press_added')) return routines
  localStorage.setItem('chest_press_added', 'true')
  const upperB = routines['upper-b']
  if (!upperB?.exercises.length || upperB.exercises.some(e => e.target === 'chest')) return routines
  const press = DEFAULT_PROGRAM.routines['upper-b'].exercises.find(e => e.target === 'chest')
  const exercises = [...upperB.exercises]
  const dips = exercises.findIndex(e => e.id === 'ub3')
  const at = dips < 0 ? exercises.length : dips
  if (exercises[at - 1]?.supersetWithNext) exercises.push(press)
  else exercises.splice(at, 0, press)
  return { ...routines, 'upper-b': { ...upperB, exercises } }
}

export function loadProgram() {
  try {
    const raw = localStorage.getItem('workout_program')
    if (!raw) {
      localStorage.setItem('chest_press_added', 'true')
      return JSON.parse(JSON.stringify(DEFAULT_PROGRAM))
    }

    const saved = JSON.parse(raw)
    const defaultById = buildDefaultById()

    // ── Migrate old flat format (has upper/lower arrays) ──────────────────────
    if (Array.isArray(saved.upper) || Array.isArray(saved.lower)) {
      const result = JSON.parse(JSON.stringify(DEFAULT_PROGRAM))
      if (Array.isArray(saved.upper))
        result.routines['upper-a'].exercises = ensureOverloadField(syncExercises(saved.upper, defaultById))
      if (Array.isArray(saved.lower))
        result.routines['lower-a'].exercises = ensureOverloadField(syncExercises(saved.lower, defaultById))
      return result
    }

    // ── New format: sync built-in exercise fields in all routines ─────────────
    const syncedRoutines = {}
    for (const [id, routine] of Object.entries(saved.routines || {})) {
      syncedRoutines[id] = { ...routine, exercises: ensureOverloadField(syncExercises(routine.exercises || [], defaultById)) }
    }

    const program = {
      routines: addChestPress(syncedRoutines),
      schedule: saved.schedule || JSON.parse(JSON.stringify(DEFAULT_PROGRAM.schedule)),
    }
    if (program.routines !== syncedRoutines) saveProgram(program)
    return program
  } catch {
    return JSON.parse(JSON.stringify(DEFAULT_PROGRAM))
  }
}

export function saveProgram(p) {
  localStorage.setItem('workout_program', JSON.stringify(p))
}

export function loadHistory() {
  try { return JSON.parse(localStorage.getItem('workout_history') || '[]') } catch { return [] }
}

export function saveHistory(h) {
  localStorage.setItem('workout_history', JSON.stringify(h))
}

// ── Workout in progress: saved after every change so a refresh can't lose it ──
export function loadActiveSession() {
  try {
    const s = JSON.parse(localStorage.getItem('active_session'))
    return Array.isArray(s?.exercises) && Array.isArray(s?.exerciseStates) ? s : null
  } catch { return null }
}

export function saveActiveSession(s) {
  if (s) localStorage.setItem('active_session', JSON.stringify(s))
  else localStorage.removeItem('active_session')
}

export function loadDeloadDate() {
  return localStorage.getItem('last_deload_date')
}

export function saveDeloadDate(d) {
  localStorage.setItem('last_deload_date', d)
}

export function resetToDefault() {
  localStorage.removeItem('workout_program')
  return JSON.parse(JSON.stringify(DEFAULT_PROGRAM))
}

// ── Customizable weight quick-pick increments ────────────────────────────────
export const DEFAULT_PLATE_INCREMENTS = [2.5, 5, 7.5, 10, 12.5, 15]

export function loadPlateIncrements() {
  try {
    const s = localStorage.getItem('plate_increments')
    if (s) {
      const arr = JSON.parse(s)
      if (Array.isArray(arr)) return arr.filter(n => typeof n === 'number' && n > 0).sort((a, b) => a - b)
    }
  } catch {}
  return [...DEFAULT_PLATE_INCREMENTS]
}

export function savePlateIncrements(arr) {
  localStorage.setItem('plate_increments', JSON.stringify(arr))
}

// ── Bodyweight log: [{ date: 'YYYY-MM-DD', weight: number }] ──────────────────
export function loadBodyweight() {
  try { return JSON.parse(localStorage.getItem('bodyweight_log') || '[]') } catch { return [] }
}

export function saveBodyweight(arr) {
  localStorage.setItem('bodyweight_log', JSON.stringify(arr))
}

// ── Deload banner acknowledgment ─────────────────────────────────────────────
const DELOAD_ACK_KEY = 'deload_banner_acknowledged'
export function loadDeloadAcknowledged() {
  try { return localStorage.getItem(DELOAD_ACK_KEY) } catch { return null }
}
export function saveDeloadAcknowledged(dateStr) {
  localStorage.setItem(DELOAD_ACK_KEY, dateStr)
}

// ── Deload: plan = { start, end, style } with 'YYYY-MM-DD' dates (end is exclusive) ──
export const loadDeloadPlan = () => readJson('deload_plan', null)
export const saveDeloadPlan = (p) => writeJson('deload_plan', p)
export const DEFAULT_DELOAD_SETTINGS = { everyWeeks: 6, style: 'both', remind: true }
export const loadDeloadSettings = () => ({ ...DEFAULT_DELOAD_SETTINGS, ...readJson('deload_settings', {}) })
export const saveDeloadSettings = (s) => writeJson('deload_settings', s)

// ── Gyms: swaps maps an exercise to the replacement the user chose for that gym ──
export const DEFAULT_GYMS = {
  activeId: 'commercial',
  gyms: [
    { id: 'commercial', name: 'Commercial gym', kind: 'commercial', equipment: ALL_EQUIPMENT, swaps: {} },
    { id: 'home', name: 'Home', kind: 'home', equipment: ['bands', 'pullup_bar'], swaps: {} },
  ],
}
export function loadGyms() {
  const g = readJson('gyms', null)
  if (!g?.gyms?.length) return DEFAULT_GYMS
  // Cardio machines were added later: a fully equipped gym should have them too
  const before = ALL_EQUIPMENT.filter(id => id !== 'cardio')
  return { ...g, gyms: g.gyms.map(x => (!x.hasCardioOption && before.every(id => x.equipment.includes(id)) ? { ...x, hasCardioOption: true, equipment: ALL_EQUIPMENT } : x)) }
}
export const saveGyms = (g) => writeJson('gyms', { ...g, gyms: g.gyms.map(x => ({ ...x, hasCardioOption: true })) })

// ── Plate calculator ─────────────────────────────────────────────────────────
export const loadPlateSettings = () => ({ bar: 20, plates: PLATES, ...readJson('plate_calculator', {}) })
export const savePlateSettings = (s) => writeJson('plate_calculator', s)

// ── The user's own exercises ─────────────────────────────────────────────────
export const loadCustomExercises = () => readJson('custom_exercises', [])
export const saveCustomExercises = (list) => writeJson('custom_exercises', list)

// ── Export / Import (full backup) ────────────────────────────────────────────
const EXPORT_KEYS = {
  program: 'workout_program',
  history: 'workout_history',
  timerSettings: 'timer_settings',
  aclMode: 'acl_mode',
  deloadDate: 'last_deload_date',
  bodyweight: 'bodyweight_log',
  plateIncrements: 'plate_increments',
  deloadPlan: 'deload_plan',
  deloadSettings: 'deload_settings',
  gyms: 'gyms',
  customExercises: 'custom_exercises',
  plateCalculator: 'plate_calculator',
}

export function exportAllData() {
  const data = { app: 'home-gym-tracker', version: 1, exportedAt: new Date().toISOString() }
  for (const [key, lsKey] of Object.entries(EXPORT_KEYS)) {
    const raw = localStorage.getItem(lsKey)
    if (raw == null) { data[key] = null; continue }
    try { data[key] = JSON.parse(raw) } catch { data[key] = raw }
  }
  return data
}

export function importAllData(data) {
  if (!data || typeof data !== 'object') throw new Error('Invalid file')
  const known = Object.keys(EXPORT_KEYS).some(k => k in data)
  if (!known) throw new Error('Unrecognized backup file')
  for (const [key, lsKey] of Object.entries(EXPORT_KEYS)) {
    if (!(key in data) || data[key] == null) continue
    const v = data[key]
    localStorage.setItem(lsKey, typeof v === 'string' ? v : JSON.stringify(v))
  }
}
