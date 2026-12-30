import { useState } from 'react'
import { loadPlateSettings, savePlateSettings } from '../services/storage'
import { PLATES, platesFor } from '../utils/plates'
import { Sheet, Chip, FieldLabel, inputStyle } from './ui'

const HEIGHT = { 25: 92, 20: 84, 15: 74, 10: 62, 5: 50, 2.5: 40, 1.25: 32 }
const kg = n => String(Math.round(n * 100) / 100)

// Which plates go on each side of the bar.
export default function PlateSheet({ weight, onClose }) {
  const [target, setTarget] = useState(String(weight || ''))
  const [settings, setSettings] = useState(loadPlateSettings)
  const update = (patch) => { const next = { ...settings, ...patch }; setSettings(next); savePlateSettings(next) }

  const goal = parseFloat(target) || 0
  const { bar, plates } = settings
  const { perSide, total } = platesFor(goal, bar, plates)
  const text = !goal ? 'Enter the total weight.'
    : goal < bar ? `The bar alone weighs ${kg(bar)}kg.`
    : perSide.length ? `Each side: ${perSide.map(kg).join(' + ')}` : 'Just the bar.'

  return (
    <Sheet title="Plate calculator" onClose={onClose}>
      <FieldLabel>Total weight (kg)</FieldLabel>
      <input inputMode="decimal" aria-label="Total weight" value={target} onChange={e => setTarget(e.target.value)} style={{ ...inputStyle, fontSize: 22, fontWeight: 700 }} />

      <div aria-hidden style={{ display: 'flex', alignItems: 'center', height: 104, margin: '16px 0 8px' }}>
        <div style={{ width: 36, height: 8, background: '#A3A199', borderRadius: 2 }} />
        <div style={{ width: 8, height: 24, background: '#A3A199', borderRadius: 2, marginRight: 3 }} />
        {goal >= bar && perSide.map((p, i) => (
          <div key={i} style={{ width: 30, height: HEIGHT[p] || 40, marginRight: 3, borderRadius: 5, background: '#0F6E56', color: '#fff', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{p}</div>
        ))}
        <div style={{ flex: 1, height: 8, background: '#555452', borderRadius: 2 }} />
      </div>
      <p style={{ color: '#F0EEE8', fontSize: 16, fontWeight: 600, margin: 0 }}>{text}</p>
      {goal > bar && Math.abs(total - goal) > 0.01 && (
        <p style={{ color: '#fbbf24', fontSize: 13, margin: '6px 0 0' }}>{kg(goal)}kg isn't possible with these plates. This makes {kg(total)}kg.</p>
      )}

      <FieldLabel>Bar</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {[20, 15, 10, 7.5].map(b => <Chip key={b} active={bar === b} onClick={() => update({ bar: b })}>{b}kg</Chip>)}
      </div>
      <FieldLabel>Plates your gym has</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {PLATES.map(p => (
          <Chip key={p} active={plates.includes(p)} onClick={() => update({ plates: plates.includes(p) ? plates.filter(x => x !== p) : [...plates, p] })}>{p}</Chip>
        ))}
      </div>
    </Sheet>
  )
}
