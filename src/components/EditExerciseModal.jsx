import { useState } from 'react'
import { DEFAULT_OVERLOAD } from '../data/defaultProgram'
import { repsToProgress } from '../utils/sets'
import { measureFor } from '../services/localExercises'

export default function EditExerciseModal({ exercise, onSave, onClose }) {
  const measure = measureFor(exercise)
  const [sets, setSets] = useState(String(exercise.sets))
  const [reps, setReps] = useState(exercise.reps)
  const [tip, setTip] = useState(exercise.tip)
  const [notes, setNotes] = useState(exercise.notes || '')
  const [restSeconds, setRestSeconds] = useState(exercise.restSeconds ? String(exercise.restSeconds) : '')

  // Parse rep range from exercise reps (e.g. "8-12" → 8/12, "10" → 10/10)
  const parsedRange = (() => {
    const r = String(exercise.reps || '').match(/^(\d+)\s*[-–]\s*(\d+)$/)
    if (r) return { min: parseInt(r[1], 10), max: parseInt(r[2], 10) }
    const n = parseInt(exercise.reps, 10)
    if (!isNaN(n) && n > 0) return { min: n, max: n }
    return null
  })()

  // Progressive overload state
  const overload = exercise.progressiveOverload || DEFAULT_OVERLOAD
  const [poEnabled, setPoEnabled] = useState(overload.enabled)
  const [poStrategy, setPoStrategy] = useState(overload.type)
  const [poWeightIncrement, setPoWeightIncrement] = useState(String(overload.weightIncrement ?? 2.5))
  const [poRepIncrement, setPoRepIncrement] = useState(String(overload.repIncrement ?? 1))
  const [poRepRangeMin, setPoRepRangeMin] = useState(String(overload.repRangeMin ?? parsedRange?.min ?? 6))
  const [poRepRangeMax, setPoRepRangeMax] = useState(String(overload.repRangeMax ?? parsedRange?.max ?? 12))

  const handleSave = () => {
    const parsedSets = parseInt(sets, 10)
    if (isNaN(parsedSets) || parsedSets < 1 || parsedSets > 6) return
    const parsedRest = restSeconds ? parseInt(restSeconds, 10) : undefined
    const parsedWeightInc = parseFloat(poWeightIncrement)
    const parsedRepsInc = parseInt(poRepIncrement, 10)
    const parsedRMin = parseInt(poRepRangeMin, 10)
    const parsedRMax = parseInt(poRepRangeMax, 10)
    onSave({
      ...exercise,
      sets: parsedSets,
      reps,
      tip,
      notes,
      restSeconds: parsedRest || undefined,
      progressiveOverload: {
        enabled: poEnabled,
        type: poStrategy,
        lastIncreasedWeek: overload.lastIncreasedWeek,
        stallCount: overload.stallCount || 0,
        weightIncrement: isNaN(parsedWeightInc) || parsedWeightInc <= 0 ? DEFAULT_OVERLOAD.weightIncrement : parsedWeightInc,
        repIncrement: isNaN(parsedRepsInc) || parsedRepsInc < 1 ? DEFAULT_OVERLOAD.repIncrement : parsedRepsInc,
        repRangeMin: isNaN(parsedRMin) || parsedRMin < 1 ? DEFAULT_OVERLOAD.repRangeMin : parsedRMin,
        repRangeMax: isNaN(parsedRMax) || parsedRMax < 1 ? DEFAULT_OVERLOAD.repRangeMax : parsedRMax,
      },
    })
    onClose()
  }

  return (
    <div
      style={{ position: 'fixed', inset: 0, zIndex: 60, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.75)' }}
      onClick={onClose}
    >
      <div
        style={{ width: '100%', maxWidth: 480, background: '#1C1C1A', borderRadius: '16px 16px 0 0', padding: '20px 20px 40px', border: '1px solid #2A2A28', maxHeight: '90vh', overflowY: 'auto' }}
        onClick={e => e.stopPropagation()}
      >
        {/* Handle */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 16 }}>
          <div style={{ width: 36, height: 4, borderRadius: 4, background: '#2A2A28' }} />
        </div>

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 20 }}>
          <h2 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, margin: 0 }}>Edit Exercise</h2>
          <button onClick={onClose} style={{ width: 36, height: 36, borderRadius: '50%', background: '#2A2A28', border: 'none', color: '#888780', fontSize: 20, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>×</button>
        </div>

        <p style={{ color: '#888780', fontSize: 14, marginBottom: 20 }}>{exercise.name}</p>

        <Field label="Sets (1–6)">
          <input
            type="number"
            min={1}
            max={6}
            value={sets}
            onChange={e => setSets(e.target.value)}
            style={inputStyle}
          />
        </Field>

        <Field label={measure === 'time' ? 'Seconds to hold' : measure === 'cardio' ? 'Target' : 'Reps / Range'}>
          <input
            type="text"
            value={reps}
            onChange={e => setReps(e.target.value)}
            placeholder={measure === 'time' ? 'e.g. 30–45 sec' : measure === 'cardio' ? 'e.g. 20 min' : 'e.g. 8–12 or 20'}
            style={inputStyle}
          />
        </Field>

        <Field label="Progressive Overload Tip">
          <textarea
            value={tip}
            onChange={e => setTip(e.target.value)}
            rows={3}
            style={{ ...inputStyle, resize: 'none', lineHeight: 1.5 }}
          />
        </Field>

        <Field label="Rest Duration (seconds)" hint="Leave blank to use category default">
          <input
            type="number"
            min={15}
            max={300}
            value={restSeconds}
            onChange={e => setRestSeconds(e.target.value)}
            placeholder="e.g. 90 (blank = auto)"
            style={inputStyle}
          />
        </Field>

        <Field label="Personal Notes">
          <textarea
            value={notes}
            onChange={e => setNotes(e.target.value)}
            rows={2}
            placeholder="e.g. use 10kg, feel it in left shoulder"
            style={{ ...inputStyle, resize: 'none', lineHeight: 1.5 }}
          />
        </Field>

        {/* ── Progressive Overload Section ── */}
        {measure !== 'cardio' && <div style={{ marginBottom: 16, padding: '14px 14px 10px', borderRadius: 12, background: '#0F0F0E', border: poEnabled ? '1px solid #0F6E56' : '1px solid #2A2A28' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: poEnabled ? 12 : 0 }}>
            <label style={{ color: '#F0EEE8', fontSize: 14, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 8 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke={poEnabled ? '#34d399' : '#888780'} strokeWidth="2" strokeLinecap="round">
                <polyline points="22,7 13.5,15.5 8.5,10.5"/>
                <polyline points="18,7 13.5,11.5 8.5,6.5"/>
              </svg>
              Progressive Overload
            </label>
            <button
              onClick={() => setPoEnabled(!poEnabled)}
              style={{
                width: 44, height: 24, borderRadius: 12, border: 'none', cursor: 'pointer', position: 'relative',
                background: poEnabled ? '#0F6E56' : '#2A2A28', transition: 'background 200ms', flexShrink: 0,
              }}
              aria-label={poEnabled ? 'Disable progressive overload' : 'Enable progressive overload'}
            >
              <div style={{
                width: 20, height: 20, borderRadius: '50%', background: '#fff',
                position: 'absolute', top: 2, left: poEnabled ? 22 : 2,
                transition: 'left 200ms', boxShadow: '0 1px 3px rgba(0,0,0,0.3)',
              }} />
            </button>
          </div>

          {poEnabled && measure === 'time' && <p style={{ color: '#888780', fontSize: 13, margin: '0 0 6px', lineHeight: 1.4 }}>Adds 5 seconds once every set reaches the target.</p>}
          {poEnabled && measure === 'reps' && (
            <div>
              {/* Overload strategy: weight_first / reps_first / manual */}
              <div style={{ display: 'flex', gap: 6, marginBottom: 12 }}>
                <StrategyBtn
                  label="⚖️ Weight First"
                  active={poStrategy === 'weight_first'}
                  onClick={() => setPoStrategy('weight_first')}
                />
                <StrategyBtn
                  label="🔁 Reps First"
                  active={poStrategy === 'reps_first'}
                  onClick={() => setPoStrategy('reps_first')}
                />
                <StrategyBtn
                  label="✋ Manual"
                  active={poStrategy === 'manual'}
                  onClick={() => setPoStrategy('manual')}
                />
              </div>

              {poStrategy === 'weight_first' && (
                <Field label="Weight Increase (kg)">
                  <input
                    type="number"
                    min={0.5}
                    max={50}
                    step={0.5}
                    value={poWeightIncrement}
                    onChange={e => setPoWeightIncrement(e.target.value)}
                    style={inputStyle}
                    placeholder="e.g. 2.5"
                  />
                </Field>
              )}

              {poStrategy === 'reps_first' && (
                <>
                  <Field label="Rep Range (Min)" hint="Floor of rep target">
                    <input
                      type="number"
                      min={1}
                      max={30}
                      step={1}
                      value={poRepRangeMin}
                      onChange={e => setPoRepRangeMin(e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. 6"
                    />
                  </Field>
                  <Field label="Rep Range (Max)" hint="Ceiling of rep target">
                    <input
                      type="number"
                      min={1}
                      max={50}
                      step={1}
                      value={poRepRangeMax}
                      onChange={e => setPoRepRangeMax(e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. 10"
                    />
                  </Field>
                  <Field label="Rep Increase">
                    <input
                      type="number"
                      min={1}
                      max={10}
                      step={1}
                      value={poRepIncrement}
                      onChange={e => setPoRepIncrement(e.target.value)}
                      style={inputStyle}
                      placeholder="e.g. 1"
                    />
                  </Field>
                </>
              )}

              {poStrategy === 'manual' && (
                <p style={{ color: '#888780', fontSize: 13, margin: '0 0 6px', lineHeight: 1.4 }}>
                  You handle progression manually — no automatic suggestions.
                </p>
              )}

              {poStrategy !== 'manual' && (
                <p style={{ color: '#555452', fontSize: 12, margin: '0 0 6px', lineHeight: 1.4 }}>
                  {poStrategy === 'weight_first'
                    ? `Adds ${poWeightIncrement || '2.5'}kg once every set reaches ${repsToProgress({ reps, progressiveOverload: { type: 'weight_first' } })} reps. Otherwise the weight stays the same.`
                    : `Adds ${poRepIncrement || '1'} rep at a time. Once every set reaches ${poRepRangeMax || '12'}, the weight goes up and reps drop to ${poRepRangeMin || '6'}.`
                  }
                </p>
              )}
            </div>
          )}
        </div>}

        <button
          onClick={handleSave}
          style={{ width: '100%', padding: '14px 0', borderRadius: 12, background: '#0F6E56', color: '#fff', fontSize: 16, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44, marginTop: 4 }}
        >
          Save Changes
        </button>
      </div>
    </div>
  )
}

function StrategyBtn({ label, active, onClick }) {
  return (
    <button
      onClick={onClick}
      style={{
        flex: 1, padding: '8px 0', borderRadius: 8,
        border: `1px solid ${active ? '#0F6E56' : '#2A2A28'}`,
        background: active ? 'rgba(15,110,86,0.2)' : 'transparent',
        color: active ? '#34d399' : '#888780',
        fontSize: 12, fontWeight: 600, cursor: 'pointer', minHeight: 38, lineHeight: 1.2,
      }}
    >
      {label}
    </button>
  )
}

function Field({ label, hint, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 6 }}>
        <label style={{ color: '#888780', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em' }}>{label}</label>
        {hint && <span style={{ color: '#555452', fontSize: 11 }}>{hint}</span>}
      </div>
      {children}
    </div>
  )
}

const inputStyle = {
  width: '100%',
  padding: '10px 14px',
  borderRadius: 10,
  background: '#0F0F0E',
  border: '1px solid #2A2A28',
  color: '#F0EEE8',
  fontSize: 15,
  outline: 'none',
  boxSizing: 'border-box',
}
