import { useState } from 'react'
import { alternativesFor } from '../utils/gymPlan'
import { exerciseKey } from '../utils/sets'
import ExerciseSearchModal from './ExerciseSearchModal'
import { Sheet, Btn } from './ui'

export default function SwapSheet({ exercise, exercises, gym, aclMode, onPick, onClose }) {
  const [browse, setBrowse] = useState(false)
  if (browse) {
    return <ExerciseSearchModal title={`Swap ${exercise.name}`} actionLabel="Use this" gym={gym} gymFilter aclMode={aclMode} onAdd={onPick} onClose={onClose} />
  }
  const options = alternativesFor(exercise, gym, { aclMode, exclude: new Set(exercises.map(exerciseKey)) }).slice(0, 6)

  return (
    <Sheet title={`Swap ${exercise.name}`} sub={options.length ? `Similar exercises at ${gym.name}, closest first.` : `Nothing similar at ${gym.name}.`} onClose={onClose}>
      {options.map(o => (
        <button key={o.id} onClick={() => onPick(o)} style={{ width: '100%', textAlign: 'left', padding: '12px 14px', marginBottom: 8, borderRadius: 12, background: '#0F0F0E', border: '1px solid #2A2A28', cursor: 'pointer' }}>
          <span style={{ display: 'block', color: '#F0EEE8', fontSize: 15, fontWeight: 600 }}>{o.name}</span>
          <span style={{ display: 'block', color: '#A3A199', fontSize: 13, marginTop: 2, textTransform: 'capitalize' }}>{o.primaryMuscles[0]} · {o.equipment}</span>
        </button>
      ))}
      <Btn onClick={() => setBrowse(true)}>Browse all exercises</Btn>
    </Sheet>
  )
}
