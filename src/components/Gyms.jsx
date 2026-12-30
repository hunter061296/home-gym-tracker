import { useState } from 'react'
import { EQUIPMENT, ALL_EQUIPMENT } from '../data/equipment'
import { Sheet, Btn, Chip, FieldLabel, inputStyle } from './ui'

const HOME_KIT = ['bands', 'pullup_bar']

export function GymPicker({ gyms, activeId, onPick, onEdit }) {
  return (
    <div style={{ display: 'flex', gap: 8, overflowX: 'auto', alignItems: 'center', marginBottom: 20 }}>
      {gyms.map(g => (
        <Chip key={g.id} active={g.id === activeId} onClick={() => onPick(g.id)}>
          {g.kind === 'home' ? '🏠' : '🏋️'} {g.name}
        </Chip>
      ))}
      <button onClick={onEdit} style={{ flexShrink: 0, background: 'none', border: 'none', color: '#888780', fontSize: 13, cursor: 'pointer', minHeight: 36, padding: '0 6px' }}>Edit gyms</button>
    </div>
  )
}

// Settings section: list of gyms, each opening the editor.
export function GymList({ gyms, activeId, onSave, onDelete }) {
  const [editing, setEditing] = useState(null) // gym object | null

  const addGym = () => setEditing({ id: `gym-${Date.now()}`, name: '', kind: 'commercial', equipment: ALL_EQUIPMENT, swaps: {}, isNew: true })

  return (
    <>
      {gyms.map(g => (
        <button key={g.id} onClick={() => setEditing(g)} style={{ width: '100%', display: 'flex', alignItems: 'center', gap: 12, textAlign: 'left', padding: '12px 14px', marginBottom: 8, borderRadius: 12, background: '#1C1C1A', border: `1px solid ${g.id === activeId ? '#0F6E56' : '#2A2A28'}`, cursor: 'pointer' }}>
          <span style={{ fontSize: 20 }}>{g.kind === 'home' ? '🏠' : '🏋️'}</span>
          <span style={{ flex: 1, minWidth: 0 }}>
            <span style={{ display: 'block', color: '#F0EEE8', fontSize: 15, fontWeight: 600 }}>{g.name}</span>
            <span style={{ display: 'block', color: '#888780', fontSize: 13, marginTop: 2 }}>{describe(g.equipment)}</span>
          </span>
          <span style={{ color: '#888780', fontSize: 13 }}>Edit</span>
        </button>
      ))}
      <Btn onClick={addGym}>+ Add a gym</Btn>
      {editing && (
        <GymEditor
          gym={editing}
          canDelete={!editing.isNew && gyms.length > 1}
          onSave={({ isNew, ...g }) => { onSave(g); setEditing(null) }}
          onDelete={() => { onDelete(editing.id); setEditing(null) }}
          onClose={() => setEditing(null)}
        />
      )}
    </>
  )
}

function describe(equipment) {
  if (equipment.length === ALL_EQUIPMENT.length) return 'All equipment'
  if (!equipment.length) return 'Bodyweight only'
  const names = EQUIPMENT.filter(e => equipment.includes(e.id)).map(e => e.label)
  return names.length > 3 ? `${names.slice(0, 3).join(', ')} + ${names.length - 3} more` : names.join(', ')
}

function GymEditor({ gym, canDelete, onSave, onDelete, onClose }) {
  const [name, setName] = useState(gym.name)
  const [kind, setKind] = useState(gym.kind)
  const [equipment, setEquipment] = useState(gym.equipment)
  const [confirmDelete, setConfirmDelete] = useState(false)

  const pickKind = (k) => {
    setKind(k)
    if (gym.isNew) setEquipment(k === 'home' ? HOME_KIT : ALL_EQUIPMENT)
  }
  const toggle = (id) => setEquipment(list => (list.includes(id) ? list.filter(x => x !== id) : [...list, id]))

  return (
    <Sheet title={gym.isNew ? 'Add a gym' : 'Edit gym'} sub="Workouts swap anything this gym can't do for the closest match it can." onClose={onClose}>
      <FieldLabel>Name</FieldLabel>
      <input value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Hotel gym" aria-label="Gym name" style={inputStyle} />
      <FieldLabel>Type</FieldLabel>
      <div style={{ display: 'flex', gap: 8 }}>
        <Chip active={kind === 'commercial'} onClick={() => pickKind('commercial')}>🏋️ Commercial</Chip>
        <Chip active={kind === 'home'} onClick={() => pickKind('home')}>🏠 Home</Chip>
      </div>
      <FieldLabel>Equipment</FieldLabel>
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
        {EQUIPMENT.map(e => <Chip key={e.id} active={equipment.includes(e.id)} onClick={() => toggle(e.id)}>{e.label}</Chip>)}
      </div>
      <Btn kind="primary" disabled={!name.trim()} style={{ marginTop: 24 }} onClick={() => onSave({ ...gym, name: name.trim(), kind, equipment })}>Save gym</Btn>
      {canDelete && (
        <Btn kind="danger" style={{ marginTop: 8 }} onClick={() => (confirmDelete ? onDelete() : setConfirmDelete(true))}>
          {confirmDelete ? 'Tap again to delete' : 'Delete gym'}
        </Btn>
      )}
    </Sheet>
  )
}
