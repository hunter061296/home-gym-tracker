import { useState } from 'react'
import { filterExercises, MUSCLE_GROUPS, EQUIPMENT_GROUPS, YUHONAS_BASE } from '../services/localExercises'
import { kneeTag } from '../data/kneeSafety'
import CustomExerciseForm from './CustomExerciseForm'
import { Btn, Chip, inputStyle } from './ui'

const PAGE = 40

// Pick an exercise from the library, or create one.
// `gymFilter` starts with only what the current gym can do.
export default function ExerciseSearchModal({ title = 'Add exercise', sub, actionLabel = 'Add', gym, gymFilter = false, onAdd, onClose, aclMode = true }) {
  const [query, setQuery] = useState('')
  const [muscle, setMuscle] = useState(null)
  const [equip, setEquip] = useState(null)
  const [mine, setMine] = useState(false)
  const [atGym, setAtGym] = useState(gymFilter)
  const [limit, setLimit] = useState(PAGE)
  const [form, setForm] = useState(null) // null | { exercise? }

  // Not memoised: the list also changes when the user edits their own exercises
  const results = filterExercises({ query, muscleGroup: muscle, equipment: equip, customOnly: mine, gymEquipment: atGym && gym ? gym.equipment : null })
  const shown = results.slice(0, limit)
  const change = (setter, value) => { setter(value); setLimit(PAGE) }

  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.8)' }}>
      <div role="dialog" aria-label={title} onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, height: '92dvh', background: '#1C1C1A', borderRadius: '16px 16px 0 0', display: 'flex', flexDirection: 'column', border: '1px solid #2A2A28', boxSizing: 'border-box' }}>
        <div style={{ padding: '16px 16px 0', flexShrink: 0 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
            <div style={{ flex: 1, minWidth: 0 }}>
              <h2 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
              <p style={{ color: '#888780', fontSize: 12, margin: '2px 0 0' }}>{sub ? `${sub} · ` : ''}{results.length} exercises</p>
            </div>
            <Btn style={{ width: 'auto', fontSize: 13 }} onClick={() => setForm({})}>+ Create own</Btn>
            <button onClick={onClose} aria-label="Close" style={{ width: 36, height: 36, borderRadius: '50%', background: '#2A2A28', border: 'none', color: '#888780', fontSize: 20, cursor: 'pointer', flexShrink: 0 }}>×</button>
          </div>

          <input type="search" value={query} onChange={e => change(setQuery, e.target.value)} placeholder="Search exercises..." style={{ ...inputStyle, marginBottom: 10 }} />

          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 8 }}>
            {gym && <Chip active={atGym} onClick={() => change(setAtGym, !atGym)}>{gym.kind === 'home' ? '🏠' : '🏋️'} Only at {gym.name}</Chip>}
            <Chip active={mine} onClick={() => change(setMine, !mine)}>My exercises</Chip>
            {EQUIPMENT_GROUPS.map(g => <Chip key={g.value} active={equip === g.value} onClick={() => change(setEquip, equip === g.value ? null : g.value)}>{g.label}</Chip>)}
          </div>
          <div style={{ display: 'flex', gap: 6, overflowX: 'auto', paddingBottom: 12 }}>
            {MUSCLE_GROUPS.map(g => <Chip key={g.label} active={muscle === g.label} onClick={() => change(setMuscle, muscle === g.label ? null : g.label)}>{g.label}</Chip>)}
          </div>
        </div>

        <div style={{ flex: 1, overflowY: 'auto', padding: '0 16px 32px' }}>
          {aclMode && shown.some(ex => kneeTag(ex) === 'avoid') && (
            <p style={{ background: 'rgba(217,119,6,0.12)', border: '1px solid rgba(217,119,6,0.35)', borderRadius: 10, padding: '10px 14px', margin: '0 0 10px', color: '#fbbf24', fontSize: 13 }}>
              ⚠️ ACL mode is on: squats, lunges and jumps can't be added. Turn it off in Settings.
            </p>
          )}

          {!results.length && (
            <div style={{ textAlign: 'center', paddingTop: 24 }}>
              <p style={{ color: '#888780', fontSize: 14, marginBottom: 14 }}>{mine && !query ? "You haven't created any exercises yet." : 'No matches with these filters.'}</p>
              <Btn kind="primary" onClick={() => setForm({})}>{query.trim() ? `Create "${query.trim()}"` : 'Create your own exercise'}</Btn>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10 }}>
            {shown.map(ex => {
              const knee = aclMode ? kneeTag(ex) : null
              const blocked = knee === 'avoid'
              return (
                <div key={ex.id} style={{ background: '#0F0F0E', borderRadius: 12, overflow: 'hidden', border: '1px solid #2A2A28', display: 'flex', flexDirection: 'column' }}>
                  <div style={{ position: 'relative', height: ex.images?.length ? 120 : 64, background: '#111', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {ex.images?.length ? ex.images.slice(0, 2).map((img, i) => (
                      <img key={img} src={YUHONAS_BASE + img} alt={i ? '' : ex.name} loading="lazy" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', animation: `exImg${i} 1.6s steps(1) infinite` }} />
                    )) : <span style={{ fontSize: 24 }}>{ex.custom ? '⭐' : '🏋️'}</span>}
                    {knee && <span style={{ position: 'absolute', top: 6, right: 6, background: 'rgba(217,119,6,0.9)', borderRadius: 6, padding: '2px 6px', fontSize: 11, color: '#fff' }}>⚠️</span>}
                  </div>
                  <div style={{ padding: '8px 10px 10px', flex: 1, display: 'flex', flexDirection: 'column' }}>
                    <p style={{ color: '#F0EEE8', fontSize: 13, fontWeight: 600, margin: '0 0 2px', lineHeight: 1.3 }}>{ex.name}</p>
                    <p style={{ color: '#888780', fontSize: 11, margin: '0 0 8px', textTransform: 'capitalize', flex: 1 }}>{ex.primaryMuscles?.[0]} · {ex.equipment}</p>
                    <div style={{ display: 'flex', gap: 6 }}>
                      <Btn kind={blocked ? 'secondary' : 'primary'} disabled={blocked} onClick={() => onAdd(ex)} style={{ padding: '8px 0', fontSize: 13, minHeight: 40 }}>{blocked ? 'High knee load' : actionLabel}</Btn>
                      {ex.custom && <Btn onClick={() => setForm({ exercise: ex })} style={{ width: 'auto', padding: '8px 10px', fontSize: 13, minHeight: 40 }}>Edit</Btn>}
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
          {results.length > limit && <Btn style={{ marginTop: 12 }} onClick={() => setLimit(l => l + PAGE)}>Show more</Btn>}
        </div>
      </div>

      {form && (
        <div onClick={e => e.stopPropagation()}>
          <CustomExerciseForm
            exercise={form.exercise}
            initialName={query.trim()}
            onSaved={(saved) => {
              setForm(null)
              setQuery(form.exercise ? query : saved.name)
              if (!form.exercise) { setMuscle(null); setEquip(null); setAtGym(false); setMine(true) }
            }}
            onDeleted={() => setForm(null)}
            onClose={() => setForm(null)}
          />
        </div>
      )}
    </div>
  )
}
