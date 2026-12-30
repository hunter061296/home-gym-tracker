import { useState } from 'react'
import { doneCount, totalSets as countSets, isExerciseComplete, formatSetsSummary } from '../utils/sets'
import ProgressView from './ProgressView'
import MuscleVolume from './MuscleVolume'
import SessionEditor from './SessionEditor'
import { typeConfig } from '../data/defaultProgram'
import { Btn, ConfirmDialog } from './ui'

export default function HistoryTab({ history, program, onClear, onSaveSession, onDeleteSession }) {
  const [expanded, setExpanded] = useState([]) // ids; others stay open so the list doesn't jump
  const [confirmClear, setConfirmClear] = useState(false)
  const [mode, setMode] = useState('sessions') // 'sessions' | 'progress' | 'muscles'
  const [editing, setEditing] = useState(null)
  const [confirmDelete, setConfirmDelete] = useState(null) // session id

  if (!history.length) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh', padding: '0 24px', textAlign: 'center' }}>
        <div style={{ fontSize: 48, marginBottom: 12 }}>📋</div>
        <h2 style={{ color: '#F0EEE8', fontSize: 20, fontWeight: 700, marginBottom: 6 }}>No workouts yet</h2>
        <p style={{ color: '#A3A199', fontSize: 14 }}>Complete your first workout to see it here.</p>
      </div>
    )
  }

  return (
    <div style={{ padding: '24px 16px', maxWidth: 480, margin: '0 auto' }}>
      {editing && <SessionEditor session={editing} onClose={() => setEditing(null)} onSave={(s) => { onSaveSession(s); setEditing(null) }} />}
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: 20 }}>
        <div>
          <h1 style={{ color: '#F0EEE8', fontSize: 24, fontWeight: 700, marginBottom: 2 }}>History</h1>
          <p style={{ color: '#A3A199', fontSize: 14, margin: 0 }}>{history.length} workout{history.length !== 1 ? 's' : ''} logged</p>
        </div>
        {mode === 'sessions' && (
          <button
            onClick={() => setConfirmClear(true)}
            style={{ color: '#f87171', fontSize: 13, background: 'none', border: 'none', cursor: 'pointer', padding: '8px 0', minHeight: 44 }}
          >
            Clear all
          </button>
        )}
      </div>

      {/* Sessions / Progress toggle */}
      <div style={{ display: 'flex', gap: 4, background: '#1C1C1A', borderRadius: 12, padding: 4, marginBottom: 16, border: '1px solid #2A2A28' }}>
        {['sessions', 'progress', 'muscles'].map(m => (
          <button
            key={m}
            onClick={() => setMode(m)}
            style={{ flex: 1, padding: '9px 0', borderRadius: 9, border: 'none', cursor: 'pointer', fontSize: 13, fontWeight: 600, minHeight: 40, textTransform: 'capitalize', background: mode === m ? '#0F6E56' : 'transparent', color: mode === m ? '#fff' : '#A3A199' }}
          >
            {m[0].toUpperCase() + m.slice(1)}
          </button>
        ))}
      </div>

      {mode === 'progress' && <div className="screen"><ProgressView history={history} /></div>}

      {mode === 'muscles' && <div className="screen"><MuscleVolume history={history} program={program} /></div>}

      {mode === 'sessions' && (
      <div className="screen" style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
        {history.map(session => {
          const totalSets = session.exerciseStates.reduce((s, e) => s + doneCount(e), 0)
          const completedExs = session.exerciseStates.filter(isExerciseComplete).length
          const exerciseCount = session.exerciseStates.length
          const isOpen = expanded.includes(session.id)
          const tc = typeConfig(session.type)
          const displayName = session.routineName || tc.label

          return (
            <div key={session.id} style={{ background: '#1C1C1A', borderRadius: 14, overflow: 'hidden', border: '1px solid #2A2A28' }}>
              <button
                onClick={() => { setExpanded(isOpen ? expanded.filter(id => id !== session.id) : [...expanded, session.id]); setConfirmDelete(null) }}
                style={{ width: '100%', padding: '14px 16px', display: 'flex', alignItems: 'center', gap: 12, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left', minHeight: 44 }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, background: tc.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, color: tc.text, fontSize: 15, flexShrink: 0 }}>
                  {tc.label[0]}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 2 }}>
                    <p style={{ color: '#F0EEE8', fontSize: 14, fontWeight: 600, margin: 0 }}>
                      {displayName}
                    </p>
                    <span style={{ fontSize: 11, padding: '2px 8px', borderRadius: 20, background: tc.bg, color: tc.text }}>
                      {completedExs === exerciseCount ? 'Full' : `${completedExs}/${exerciseCount}`}
                    </span>
                  </div>
                  <p style={{ color: '#A3A199', fontSize: 12, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {fmtDate(session.date)} · {session.duration}min · {totalSets} sets{session.deload ? ' · Deload' : ''}{session.gymName ? ` · ${session.gymName}` : ''}
                  </p>
                </div>
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A3A199" strokeWidth="2.5" strokeLinecap="round" style={{ flexShrink: 0, transform: isOpen ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}>
                  <polyline points="6,9 12,15 18,9"/>
                </svg>
              </button>

              {isOpen && (
                <div className="reveal" style={{ borderTop: '1px solid #2A2A28', padding: '12px 16px 14px', display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {session.exerciseStates.map((s, i) => {
                    const done = doneCount(s)
                    const total = countSets(s)
                    const summary = formatSetsSummary(s)
                    return (
                      <div key={s.id || i} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                        <div style={{ width: 20, height: 20, borderRadius: '50%', background: done === total ? '#22C55E' : '#2A2A28', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                          {done === total ? (
                            <svg width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>
                          ) : (
                            <span style={{ color: '#A3A199', fontSize: 10 }}>{done}</span>
                          )}
                        </div>
                        <p style={{ flex: 1, color: '#A3A199', fontSize: 13, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                          {s.name || `Exercise ${i + 1}`}
                        </p>
                        <div style={{ textAlign: 'right', flexShrink: 0 }}>
                          <p style={{ color: '#A3A199', fontSize: 12, margin: 0 }}>{done}/{total}</p>
                          {summary && <p style={{ color: '#8A8880', fontSize: 11, margin: 0, maxWidth: 110, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summary}</p>}
                        </div>
                      </div>
                    )
                  })}
                  <div style={{ display: 'flex', gap: 8, marginTop: 6 }}>
                    <Btn onClick={() => setEditing(session)} style={{ fontSize: 13 }}>Edit</Btn>
                    <Btn kind="danger" style={{ fontSize: 13 }} onClick={() => (confirmDelete === session.id ? onDeleteSession(session.id) : setConfirmDelete(session.id))}>
                      {confirmDelete === session.id ? 'Tap again to delete' : 'Delete'}
                    </Btn>
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
      )}

      {/* Confirm clear */}
      {confirmClear && (
        <ConfirmDialog
          title="Clear history?"
          body={`This can't be undone. All ${history.length} workouts will be deleted.`}
          confirmLabel="Clear"
          onConfirm={() => { onClear(); setConfirmClear(false) }}
          onClose={() => setConfirmClear(false)}
        />
      )}
    </div>
  )
}

function fmtDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const diff = Math.round((new Date() - d) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}
