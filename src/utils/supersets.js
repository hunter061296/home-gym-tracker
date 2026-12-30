// A superset is a run of neighbouring exercises where each one but the last has
// `supersetWithNext`. → for every index: null or { members: [i…], label: 'A1' }
export function supersetGroups(exercises) {
  const out = exercises.map(() => null)
  let letter = 0
  for (let i = 0; i < exercises.length; i++) {
    let end = i
    while (exercises[end].supersetWithNext && end < exercises.length - 1) end++
    if (end === i) continue
    const members = Array.from({ length: end - i + 1 }, (_, k) => i + k)
    members.forEach((m, k) => { out[m] = { members, label: `${String.fromCharCode(65 + letter)}${k + 1}` } })
    letter++
    i = end
  }
  return out
}

// Removes exercise i without joining its neighbours into a superset by accident.
export function removeFromList(exercises, i) {
  const next = exercises.filter((_, k) => k !== i)
  if (i > 0 && exercises[i - 1].supersetWithNext && !exercises[i].supersetWithNext) {
    next[i - 1] = { ...next[i - 1], supersetWithNext: false }
  }
  return next
}
