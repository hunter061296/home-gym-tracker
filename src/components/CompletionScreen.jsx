import { useState, useEffect } from 'react'
import { doneCount, totalSets as countSets, isExerciseComplete, formatSetsSummary, getProgressionPrompt } from '../utils/sets'
import { detectPRs } from '../utils/stats'

export default function CompletionScreen({ session, history, onDone }) {
  const exercises = session.exercises
  const totalSets = session.exerciseStates.reduce((s, e) => s + doneCount(e), 0)
  const completedExs = session.exerciseStates.filter(isExerciseComplete).length
  const prs = detectPRs(history, session.id)

  // Progression prompts for next time
  const [prompts, setPrompts] = useState([])
  useEffect(() => {
    if (session.deload) return // next session's targets don't follow from an easy week
    const nextPrompts = exercises.map(ex => ({
      ...getProgressionPrompt(ex, history),
      exerciseName: ex.name,
    })).filter(p => p.type !== 'none' && p.type !== 'deload_suggested')
    setPrompts(nextPrompts)
  }, [exercises, history])

  return (
    <div style={{ minHeight: '100dvh', background: '#0F0F0E', display: 'flex', flexDirection: 'column' }}>
      {/* Hero */}
      <div style={{ padding: '48px 24px 24px', textAlign: 'center' }}>
        <div className="pop" style={{ fontSize: 64, marginBottom: 12 }}>💪</div>
        <h1 style={{ color: '#F0EEE8', fontSize: 30, fontWeight: 700, marginBottom: 6 }}>{session.deload ? 'Deload session done!' : 'Workout Done!'}</h1>
        <p style={{ color: '#A3A199', fontSize: 15 }}>
          {new Date(session.completedAt).toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
      </div>

      {/* Stats */}
      <div className="rise" style={{ animationDelay: '120ms', padding: '0 16px 20px', maxWidth: 480, margin: '0 auto', width: '100%' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: 10 }}>
          <Stat value={session.duration} unit="min" label="Duration" color="#14b8a6" />
          <Stat value={completedExs} unit={`/${exercises.length}`} label="Exercises" color="#60a5fa" />
          <Stat value={totalSets} unit=" sets" label="Total Sets" color="#a78bfa" />
        </div>
      </div>

      {/* Personal records */}
      {prs.length > 0 && (
        <div className="rise" style={{ animationDelay: '220ms', padding: '0 16px 20px', maxWidth: 480, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', borderRadius: 14, padding: 16 }}>
            <p style={{ color: '#fbbf24', fontSize: 13, fontWeight: 700, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>🏆 {prs.length} New Personal Record{prs.length !== 1 ? 's' : ''}</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {prs.map(pr => (
                <div key={pr.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                  <span style={{ color: '#F0EEE8', fontSize: 14, fontWeight: 500, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{pr.name}</span>
                  <span style={{ color: '#fbbf24', fontSize: 14, fontWeight: 700, flexShrink: 0 }}>
                    {pr.text}
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Next time suggestions */}
      {prompts.length > 0 && (
        <div className="rise" style={{ animationDelay: '220ms', padding: '0 16px 20px', maxWidth: 480, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
          <div style={{ background: 'rgba(15,110,86,0.1)', border: '1px solid rgba(15,110,86,0.3)', borderRadius: 14, padding: 16 }}>
            <p style={{ color: '#34d399', fontSize: 13, fontWeight: 700, margin: '0 0 10px', textTransform: 'uppercase', letterSpacing: '0.08em' }}>📈 Next Workout</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {prompts.slice(0, 4).map((p, i) => (
                <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap: 8 }}>
                  <span style={{ color: '#34d399', fontSize: 14, flexShrink: 0, marginTop: 1 }}>
                    {p.type === 'increase_weight' ? '⚡' : p.type === 'increase_reps' ? '📊' : '💡'}
                  </span>
                  <div>
                    <p style={{ color: '#F0EEE8', fontSize: 14, fontWeight: 500, margin: 0 }}>{p.exerciseName}</p>
                    <p style={{ color: '#A3A199', fontSize: 12, margin: '2px 0 0' }}>{p.message}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Exercise log */}
      <div className="rise" style={{ animationDelay: '300ms', flex: 1, padding: '0 16px 24px', maxWidth: 480, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <p style={{ color: '#A3A199', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>Exercise Log</p>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
          {exercises.map((ex, i) => {
            const s = session.exerciseStates[i]
            if (!s) return null
            const done = doneCount(s)
            const total = countSets(s)
            const complete = total > 0 && done === total
            const summary = formatSetsSummary(s)
            return (
              <div key={ex.id} style={{ background: '#1C1C1A', borderRadius: 10, padding: '10px 14px', display: 'flex', alignItems: 'center', gap: 10, border: '1px solid #2A2A28' }}>
                <div style={{ width: 24, height: 24, borderRadius: '50%', background: complete ? '#22C55E' : '#2A2A28', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                  {complete ? (
                    <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="white" strokeWidth="3" strokeLinecap="round"><polyline points="20,6 9,17 4,12"/></svg>
                  ) : (
                    <span style={{ color: '#A3A199', fontSize: 11 }}>{done}</span>
                  )}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ color: complete ? '#F0EEE8' : '#A3A199', fontSize: 14, fontWeight: 500, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ex.name}</p>
                  {summary && <p style={{ color: '#8A8880', fontSize: 12, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{summary}</p>}
                </div>
                <span style={{ color: complete ? '#22C55E' : '#8A8880', fontSize: 12, flexShrink: 0 }}>{done}/{total}</span>
              </div>
            )
          })}
        </div>
      </div>

      {/* CTA */}
      <div style={{ padding: '0 16px calc(32px + env(safe-area-inset-bottom))', maxWidth: 480, margin: '0 auto', width: '100%', boxSizing: 'border-box' }}>
        <button
          onClick={onDone}
          style={{ width: '100%', padding: '16px 0', borderRadius: 14, background: '#0F6E56', color: '#fff', fontSize: 17, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44 }}
        >
          Back to Home
        </button>
      </div>
    </div>
  )
}

function Stat({ value, unit, label, color }) {
  return (
    <div style={{ background: '#1C1C1A', borderRadius: 12, padding: 14, textAlign: 'center', border: '1px solid #2A2A28' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'center', gap: 2, marginBottom: 4 }}>
        <span style={{ color: '#F0EEE8', fontSize: 26, fontWeight: 700 }}>{value}</span>
        <span style={{ color, fontSize: 13, fontWeight: 600 }}>{unit}</span>
      </div>
      <p style={{ color: '#A3A199', fontSize: 11, margin: 0 }}>{label}</p>
    </div>
  )
}
