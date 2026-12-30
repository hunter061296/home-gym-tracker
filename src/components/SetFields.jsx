import { useEffect, useState } from 'react'
import { BAND_LEVELS } from '../data/equipment'

// The columns used to log each kind of exercise.
export const FIELDS = {
  weight: [{ key: 'weight', label: 'kg', width: 68, mode: 'decimal' }, { key: 'reps', label: 'reps', width: 56, mode: 'numeric' }],
  bands: [{ key: 'weight', label: 'band', width: 80, bands: true }, { key: 'reps', label: 'reps', width: 56, mode: 'numeric' }],
  time: [{ key: 'secs', label: 'seconds', width: 68, mode: 'numeric' }],
  cardio: [{ key: 'mins', label: 'min', width: 62, mode: 'decimal' }, { key: 'km', label: 'km', width: 62, mode: 'decimal' }],
}
export const fieldsFor = (measure, bands) => FIELDS[measure === 'reps' ? (bands ? 'bands' : 'weight') : measure]

const box = {
  padding: '9px 4px', borderRadius: 8, background: '#0F0F0E', border: '1px solid #2A2A28', color: '#F0EEE8',
  fontSize: 14, textAlign: 'center', outline: 'none', boxSizing: 'border-box', flexShrink: 0,
}

export function SetField({ field, set, prev, label, onChange, onFocus }) {
  const value = set[field.key] ?? ''
  if (field.bands) {
    return (
      <select aria-label={label} value={value} onChange={e => onChange({ [field.key]: e.target.value })} style={{ ...box, width: field.width, fontSize: 13, padding: '9px 2px' }}>
        <option value="">–</option>
        {value && !BAND_LEVELS.includes(value) && <option value={value}>{value}</option>}
        {BAND_LEVELS.map(b => <option key={b} value={b}>{b}</option>)}
      </select>
    )
  }
  return (
    <input
      aria-label={label}
      inputMode={field.mode}
      value={value}
      onChange={e => onChange({ [field.key]: e.target.value })}
      onFocus={onFocus}
      placeholder={prev?.[field.key] ? String(prev[field.key]) : '–'}
      style={{ ...box, width: field.width }}
    />
  )
}

// Counts a hold up from zero; stopping it logs the seconds.
export function HoldButton({ onStop }) {
  const [startedAt, setStartedAt] = useState(null)
  const [, tick] = useState(0)
  useEffect(() => {
    if (!startedAt) return
    const id = setInterval(() => tick(n => n + 1), 250)
    return () => clearInterval(id)
  }, [startedAt])

  const secs = startedAt ? Math.round((Date.now() - startedAt) / 1000) : 0
  return (
    <button
      onClick={() => { if (startedAt) { setStartedAt(null); onStop(Math.max(1, secs)) } else setStartedAt(Date.now()) }}
      style={{ ...box, minWidth: 74, padding: '9px 8px', cursor: 'pointer', fontWeight: 600, ...(startedAt && { background: '#0F6E56', borderColor: '#0F6E56' }) }}
    >
      {startedAt ? `■ ${secs}s` : '▶ Start'}
    </button>
  )
}
