import { useState } from 'react'
import { EQUIPMENT } from '../data/equipment'
import { MUSCLE_GROUPS, findInLibrary, saveCustomExercise, deleteCustomExercise } from '../services/localExercises'
import { Sheet, Btn, Chip, FieldLabel, inputStyle } from './ui'

// Create or edit one of the user's own exercises. The name is fixed once created
// because workout history is matched by it.
export default function CustomExerciseForm({ exercise, initialName = '', onSaved, onDeleted, onClose }) {
  const [name, setName] = useState(exercise?.name || initialName)
  const [muscle, setMuscle] = useState(exercise?.primaryMuscles[0] || '')
  const [requires, setRequires] = useState(exercise?.requires || [])
  const [measure, setMeasure] = useState(exercise?.measure || 'reps')
  const [howTo, setHowTo] = useState((exercise?.instructions || []).join('\n'))
  const [confirmDelete, setConfirmDelete] = useState(false)

  const taken = !exercise && name.trim() && findInLibrary({ name })
  const valid = name.trim() && muscle && !taken
  const toggle = (id) => setRequires(list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]))

  const save = () => {
    const main = requires.find(id => !['bench', 'pullup_bar', 'dip_bars', 'ab_wheel'].includes(id))
    const saved = {
      id: exercise?.id || `own-${Date.now()}`,
      name: name.trim(),
      equipment: main || 'body weight',
      requires,
      measure,
      primaryMuscles: [muscle],
      secondaryMuscles: [],
      instructions: howTo.split('\n').map(l => l.trim()).filter(Boolean),
      images: [],
      custom: true,
    }
    saveCustomExercise(saved)
    onSaved(saved)
  }

  return (
    <Sheet title={exercise ? 'Edit your exercise' : 'Create your own exercise'} onClose={onClose}>
      <FieldLabel>Name</FieldLabel>
      <input value={name} disabled={!!exercise} onChange={e => setName(e.target.value)} placeholder="e.g. Landmine Press" aria-label="Exercise name" style={{ ...inputStyle, opacity: exercise ? 0.6 : 1 }} />
      {exercise && <p style={{ color: '#888780', fontSize: 12, margin: '6px 0 0' }}>The name can't change, because your history is linked to it.</p>}
      {taken && <p style={{ color: '#fbbf24', fontSize: 13, margin: '6px 0 0' }}>"{taken.name}" is already in the library.</p>}
      <FieldLabel>Main muscle</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {MUSCLE_GROUPS.map(g => <Chip key={g.label} active={g.muscles.includes(muscle)} onClick={() => setMuscle(g.muscles[0])}>{g.label}</Chip>)}
      </div>
      <FieldLabel>What to log</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {[['reps', 'Weight and reps'], ['time', 'Seconds held'], ['cardio', 'Minutes and distance']].map(([id, label]) => <Chip key={id} active={measure === id} onClick={() => setMeasure(id)}>{label}</Chip>)}
      </div>
      <FieldLabel>Equipment needed (none = bodyweight)</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {EQUIPMENT.map(e => <Chip key={e.id} active={requires.includes(e.id)} onClick={() => toggle(e.id)}>{e.label}</Chip>)}
      </div>
      <FieldLabel>How to do it (optional, one step per line)</FieldLabel>
      <textarea value={howTo} onChange={e => setHowTo(e.target.value)} rows={4} aria-label="How to do it" placeholder={'Seat at 4, handles at chest height\nPress and hold for 1 second'} style={{ ...inputStyle, resize: 'none', lineHeight: 1.5 }} />
      <Btn kind="primary" disabled={!valid} style={{ marginTop: 20 }} onClick={save}>{exercise ? 'Save changes' : 'Create exercise'}</Btn>
      {exercise && (
        <Btn kind="danger" style={{ marginTop: 8 }} onClick={() => {
          if (!confirmDelete) return setConfirmDelete(true)
          deleteCustomExercise(exercise.id)
          onDeleted()
        }}>
          {confirmDelete ? 'Tap again to delete. Routines and history keep it' : 'Delete exercise'}
        </Btn>
      )}
    </Sheet>
  )
}
