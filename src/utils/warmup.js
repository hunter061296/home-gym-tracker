// Ramp-up sets before the first working set, as [share of the working weight, reps]:
// more reps light, fewer reps heavier.
const PLANS = {
  1: [[0.6, 8]],
  2: [[0.5, 8], [0.75, 4]],
  3: [[0.4, 8], [0.6, 5], [0.8, 3]],
}
const round = (w, step = 2.5) => Math.max(step, Math.round(w / step) * step)

// Always returns `count` sets. Weights are left blank until there is a working weight.
export function warmupSets(workingWeight, count, { barbell = false, bar = 20 } = {}) {
  const w = parseFloat(workingWeight) || 0
  return (PLANS[count] || []).map(([share, reps]) => {
    const weight = Math.min(w, Math.max(barbell ? bar : 0, round(w * share)))
    return { weight: w > 0 ? String(weight) : '', reps: String(reps), warmup: true, done: false }
  })
}
