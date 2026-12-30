// Open pop-ups, newest last. While any is open the page behind can't scroll, and
// the phone's back button (or Escape) closes the newest one first.
const open = []

export function registerOverlay(close) {
  open.push(close)
  document.documentElement.classList.add('locked')
  return () => {
    open.splice(open.indexOf(close), 1)
    if (!open.length) document.documentElement.classList.remove('locked')
  }
}

export function closeTopOverlay() {
  if (!open.length) return false
  open[open.length - 1]()
  return true
}

window.addEventListener('keydown', e => { if (e.key === 'Escape') closeTopOverlay() })

// Keeps exactly one history entry above the app, so the back button reaches us
// instead of closing it.
export function guardBack() {
  if (!window.history.state?.guard) window.history.pushState({ guard: true }, '')
}
