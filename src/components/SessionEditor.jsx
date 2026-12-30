import { useState } from 'react'
import { measureFor, usesBands } from '../services/localExercises'
import { blankSet } from '../utils/session'
import { toDay } from '../utils/deload'
import { fieldsFor, SetField } from './SetFields'
import { Sheet, Btn, FieldLabel, inputStyle } from './ui'

// Correct a finished workout: date, length and sets.
export default function SessionEditor({ session, onSave, onClose }) {
  const [date, setDate] = useState(session.date)
  const [duration, setDuration] = useState(String(session.duration || ''))
  const [states, setStates] = useState(session.exerciseStates)

  const setSets = (i, sets) => setStates(states.map((s, k) => (k === i ? { ...s, sets } : s)))
  const valid = date && date <= toDay() && states.length > 0

  const save = () => onSave({
    ...session,
    date,
    duration: Math.max(1, parseInt(duration, 10) || session.duration || 1),
    exerciseStates: states,
  })

  return (
    <Sheet title="Edit workout" sub={session.routineName} onClose={onClose}>
      <div style={{ display: 'flex', gap: 12 }}>
        <div style={{ flex: 1.4, minWidth: 0 }}>
          <FieldLabel>Date</FieldLabel>
          <input type="date" aria-label="Workout date" max={toDay()} value={date} onChange={e => setDate(e.target.value)} style={{ ...inputStyle, colorScheme: 'dark' }} />
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <FieldLabel>Minutes</FieldLabel>
          <input inputMode="numeric" aria-label="Workout minutes" value={duration} onChange={e => setDuration(e.target.value)} style={inputStyle} />
        </div>
      </div>

      {states.map((st, i) => {
        // Very old workouts only stored ticks and can't be edited set by set
        const sets = Array.isArray(st.sets) ? st.sets : null
        const fields = fieldsFor(measureFor(st), usesBands(st))
        return (
          <div key={`${st.id}-${i}`} style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
              <p style={{ flex: 1, color: '#F0EEE8', fontSize: 15, fontWeight: 600, margin: 0 }}>{st.name}</p>
              {states.length > 1 && <button onClick={() => setStates(states.filter((_, k) => k !== i))} style={link}>Remove</button>}
            </div>
            {sets?.map((s, j) => (
              <div key={j} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                <span style={{ flex: 1, color: '#A3A199', fontSize: 13 }}>{s.warmup ? 'Warm-up' : `Set ${sets.slice(0, j + 1).filter(x => !x.warmup).length}`}</span>
                {fields.map(f => (
                  <label key={f.key} style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <SetField field={f} set={s} label={`${st.name} set ${j + 1} ${f.label}`} onChange={patch => setSets(i, sets.map((x, k) => (k === j ? { ...x, ...patch, done: true } : x)))} />
                    <span style={{ color: '#A3A199', fontSize: 12 }}>{f.label}</span>
                  </label>
                ))}
                <button aria-label={`Delete ${st.name} set ${j + 1}`} onClick={() => setSets(i, sets.filter((_, k) => k !== j))} disabled={sets.length === 1} style={{ ...link, opacity: sets.length === 1 ? 0.3 : 1 }}>×</button>
              </div>
            ))}
            {sets && <button onClick={() => setSets(i, [...sets, { ...blankSet(), ...sets[sets.length - 1], warmup: undefined, done: true }])} style={{ ...link, color: '#34d399' }}>+ Add set</button>}
          </div>
        )
      })}
      <Btn kind="primary" disabled={!valid} style={{ marginTop: 24 }} onClick={save}>Save changes</Btn>
    </Sheet>
  )
}

const link = { background: 'none', border: 'none', color: '#A3A199', fontSize: 14, cursor: 'pointer', minHeight: 36, padding: '0 6px' }
