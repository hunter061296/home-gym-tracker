import { useState } from 'react'
import { weeklySets, weekStart } from '../utils/volume'
import { Chip } from './ui'

const GUIDE = 10
const fmt = n => (Number.isInteger(n) ? String(n) : n.toFixed(1))

// Working sets per muscle for a week, as one bar per muscle with its value beside it.
export default function MuscleVolume({ history, program }) {
  const [weeksAgo, setWeeksAgo] = useState(0)
  const rows = weeklySets(history, program, weekStart(weeksAgo))
  const max = Math.max(GUIDE * 1.5, ...rows.map(r => r.sets))
  const guideAt = `${(GUIDE / max) * 100}%`

  return (
    <div>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        {['This week', 'Last week', '2 weeks ago'].map((label, i) => <Chip key={label} active={weeksAgo === i} onClick={() => setWeeksAgo(i)}>{label}</Chip>)}
      </div>
      <div style={{ background: '#1C1C1A', borderRadius: 14, border: '1px solid #2A2A28', padding: 16 }}>
        <p style={{ color: '#F0EEE8', fontSize: 15, fontWeight: 600, margin: '0 0 14px' }}>Sets per muscle</p>
        {rows.map(r => (
          <div key={r.label} style={{ display: 'flex', alignItems: 'center', gap: 10, height: 28 }}>
            <span style={{ width: 84, color: '#B8B6AE', fontSize: 13, flexShrink: 0 }}>{r.label}</span>
            <div style={{ position: 'relative', flex: 1, height: 28 }}>
              <div style={{ position: 'absolute', top: 7, left: 0, height: 14, width: `${(r.sets / max) * 100}%`, background: '#199e70', borderRadius: '0 4px 4px 0' }} />
              <div style={{ position: 'absolute', top: 0, bottom: 0, left: guideAt, borderLeft: '1px solid #6b6a64' }} />
            </div>
            <span style={{ width: 34, color: r.sets ? '#F0EEE8' : '#888780', fontSize: 13, fontWeight: 600, textAlign: 'right', fontVariantNumeric: 'tabular-nums' }}>{fmt(r.sets)}</span>
          </div>
        ))}
        <p style={{ color: '#888780', fontSize: 12, margin: '14px 0 0', lineHeight: 1.5 }}>
          The line marks {GUIDE} sets a week, a common target for building muscle. Fewer still helps. A set counts as 1 for the main muscle and ½ for each helping muscle. Warm-ups don't count.
        </p>
      </div>
    </div>
  )
}
