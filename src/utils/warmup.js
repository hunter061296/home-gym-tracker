// Ramp-up sets before the first working set: more reps light, fewer reps heavier.
const round = (w, step = 2.5) => Math.round(w / step) * step

export function warmupSets(workingWeight, { barbell = false, bar = 20 } = {}) {
  const w = parseFloat(workingWeight) || 0
  if (w <= 0) return [{ weight: '', reps: '10', warmup: true, done: false }]
  const plan = w < 20 ? [[0.5, 10]] : w < 60 ? [[0.5, 8], [0.75, 4]] : [[0.4, 8], [0.6, 5], [0.8, 3]]
  const sets = plan.map(([share, reps]) => ({ weight: round(w * share), reps }))
  if (barbell) {
    for (const s of sets) s.weight = Math.max(bar, s.weight)
    if (sets[0].weight - bar >= 10) sets.unshift({ weight: bar, reps: 10 })
  }
  const seen = new Set()
  return sets
    .filter(s => s.weight > 0 && s.weight < w && !seen.has(s.weight) && seen.add(s.weight))
    .map(s => ({ weight: String(s.weight), reps: String(s.reps), warmup: true, done: false }))
}
