export const PLATES = [25, 20, 15, 10, 5, 2.5, 1.25]

// Plates for each side of the bar, heaviest first, getting as close as possible
// without going over. → { perSide: [25, 5], total }
export function platesFor(target, bar, available = PLATES) {
  let left = (target - bar) / 2
  const perSide = []
  for (const p of [...available].sort((a, b) => b - a)) {
    while (left >= p - 1e-9) { perSide.push(p); left -= p }
  }
  return { perSide, total: bar + 2 * perSide.reduce((a, b) => a + b, 0) }
}
