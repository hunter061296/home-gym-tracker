import { useState, useEffect } from 'react'
import { DAY_NAMES, TYPE_CONFIG } from '../data/defaultProgram'
import { loadBodyweight, loadDeloadDate, saveDeloadDate, loadDeloadAcknowledged, saveDeloadAcknowledged } from '../services/storage'
import MiniChart from './MiniChart'
import { checkDeloadDue, doneCount } from '../utils/sets'

function greeting() {
  const h = new Date().getHours()
  if (h < 12) return 'Good morning'
  if (h < 17) return 'Good afternoon'
  return 'Good evening'
}

const REST_TIPS = [
  'Go for a 20–30 min walk — active recovery beats total rest.',
  'Run through a mobility routine: hip circles, thoracic rotations, ankle work.',
  'Contrast shower: 2 min hot → 30 sec cold × 3 rounds.',
  'Foam roll quads, hamstrings, glutes for 10 minutes.',
  'Hit your protein target today — recovery happens at the table.',
]

export default function HomeScreen({ activeSession, onResume, onDiscard, onStartWorkout, onLogWorkout, history, program }) {
  const [confirmLog, setConfirmLog] = useState(null) // routineId | null
  const [showLogPicker, setShowLogPicker] = useState(false)
  const [confirmDiscard, setConfirmDiscard] = useState(false)
  const [showBwLog, setShowBwLog] = useState(false)
  const now = new Date()
  const dow = now.getDay()
  const routineId = program.schedule[dow]
  const isRest = routineId === 'rest'
  const routine = isRest ? null : program.routines[routineId]
  const type = routine?.type || 'rest'
  const cfg = { ...TYPE_CONFIG[type] }
  if (routine) cfg.label = routine.name
  const exercises = routine?.exercises || []
  const totalSets = exercises.reduce((a, e) => a + e.sets, 0)
  const streak = calcStreak(history)
  const lastW = history[0]
  const restTip = REST_TIPS[dow % REST_TIPS.length]
  const bodyweight = loadBodyweight()
  const bwCurrent = bodyweight[bodyweight.length - 1]
  const bwPrev = bodyweight[bodyweight.length - 2]
  const bwDelta = bwCurrent && bwPrev ? bwCurrent.weight - bwPrev.weight : null

  // Deload banner state
  const [deloadInfo, setDeloadInfo] = useState({ due: false, weeksSinceDeload: 0, message: '' })
  const [deloadDismissed, setDeloadDismissed] = useState(false)
  useEffect(() => {
    const ack = loadDeloadAcknowledged()
    if (ack) {
      const ackDate = new Date(ack + 'T12:00:00')
      const twoWeeks = 14 * 86400000
      if (Date.now() - ackDate < twoWeeks) {
        setDeloadDismissed(true)
        return
      }
    }
    setDeloadInfo(checkDeloadDue(history, loadDeloadDate()))
  }, [history])

  const handleDeloadDismiss = () => {
    setDeloadDismissed(true)
    saveDeloadAcknowledged(new Date().toISOString().slice(0, 10))
  }

  const handleLog = (t) => {
    onLogWorkout(t)
    setConfirmLog(null)
  }

  return (
    <div style={{ padding: '24px 16px 16px', maxWidth: 480, margin: '0 auto' }}>
      {/* Header */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: '#888780', fontSize: 14, marginBottom: 2 }}>
          {now.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' })}
        </p>
        <h1 style={{ color: '#F0EEE8', fontSize: 24, fontWeight: 700, marginBottom: 2 }}>{greeting()}</h1>
        <p style={{ color: '#555452', fontSize: 13 }}>15kg dumbbells · bench · bands</p>
      </div>

      {/* Deload banner */}
        {deloadInfo.due && !deloadDismissed && (
          <div style={{ padding: '12px 16px', borderRadius: 12, background: 'rgba(245,158,11,0.12)', border: '1px solid rgba(245,158,11,0.4)', marginBottom: 16, display: 'flex', alignItems: 'flex-start', gap: 10 }}>
            <span style={{ fontSize: 20, flexShrink: 0, lineHeight: 1 }}>🔄</span>
            <div style={{ flex: 1 }}>
              <p style={{ color: '#fbbf24', fontSize: 13, fontWeight: 700, margin: '0 0 4px' }}>Deload Suggested</p>
              <p style={{ color: '#F0EEE8', fontSize: 13, margin: '0 0 6px', lineHeight: 1.4 }}>{deloadInfo.message}</p>
              <button
                onClick={handleDeloadDismiss}
                style={{ background: 'rgba(245,158,11,0.2)', color: '#fbbf24', fontSize: 12, fontWeight: 600, padding: '6px 14px', borderRadius: 8, border: '1px solid rgba(245,158,11,0.3)', cursor: 'pointer', minHeight: 32 }}
              >
                Dismiss for 2 weeks
              </button>
            </div>
          </div>
        )}

      {/* Workout in progress */}
      {activeSession && (
        <div style={{ borderRadius: 14, border: '1px solid #0F6E56', background: 'rgba(15,110,86,0.15)', padding: 20, marginBottom: 20 }}>
          <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>In progress</p>
          <h2 style={{ color: '#34d399', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>{activeSession.routineName}</h2>
          <p style={{ color: '#888780', fontSize: 13, marginBottom: 16 }}>
            Started {fmtDate(activeSession.date).toLowerCase()} · sets done: {activeSession.exerciseStates.reduce((n, s) => n + doneCount(s), 0)}
          </p>
          <button onClick={onResume} style={{ width: '100%', padding: '16px 0', borderRadius: 12, background: '#0F6E56', color: '#fff', fontSize: 17, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44, marginBottom: 8 }}>
            Resume workout
          </button>
          {confirmDiscard ? (
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setConfirmDiscard(false)} style={{ flex: 1, borderRadius: 10, background: '#2A2A28', color: '#F0EEE8', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Keep it</button>
              <button onClick={() => { setConfirmDiscard(false); onDiscard() }} style={{ flex: 1, borderRadius: 10, background: '#DC2626', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Yes, discard</button>
            </div>
          ) : (
            <button onClick={() => setConfirmDiscard(true)} style={{ width: '100%', background: 'none', color: '#888780', fontSize: 13, border: 'none', cursor: 'pointer', minHeight: 44 }}>Discard</button>
          )}
        </div>
      )}

      {/* Today's card, hidden while a workout is in progress */}
      {!activeSession && (
      <div style={{ borderRadius: 14, border: `1px solid ${cfg.border}`, background: cfg.bg, padding: 20, marginBottom: 20 }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 12 }}>
          <div>
            <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 4 }}>Today</p>
            <h2 style={{ color: cfg.text, fontSize: 22, fontWeight: 700 }}>{cfg.label}</h2>
          </div>
          {type !== 'rest' && (
            <div style={{ textAlign: 'right' }}>
              <p style={{ color: '#888780', fontSize: 11, marginBottom: 2 }}>Exercises</p>
              <p style={{ color: '#F0EEE8', fontSize: 22, fontWeight: 700 }}>{exercises.length}</p>
            </div>
          )}
        </div>

        {!isRest ? (
          <>
            <p style={{ color: '#888780', fontSize: 13, marginBottom: 16 }}>
              {exercises.length} exercises · {totalSets} total sets
            </p>
            <button
              onClick={() => onStartWorkout(routineId)}
              style={{ width: '100%', padding: '16px 0', borderRadius: 12, background: cfg.color, color: '#fff', fontSize: 17, fontWeight: 700, border: 'none', cursor: 'pointer', minHeight: 44, marginBottom: 10 }}
            >
              Start Workout
            </button>
            {confirmLog === routineId ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setConfirmLog(null)} style={{ flex: 1, padding: '10px 0', borderRadius: 10, background: '#2A2A28', color: '#888780', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Cancel</button>
                <button onClick={() => handleLog(routineId)} style={{ flex: 2, padding: '10px 0', borderRadius: 10, background: '#0F6E56', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Yes, log as done</button>
              </div>
            ) : (
              <button onClick={() => setConfirmLog(routineId)} style={{ width: '100%', padding: '10px 0', borderRadius: 10, background: 'transparent', color: '#555452', fontSize: 13, border: '1px solid #2A2A28', cursor: 'pointer', minHeight: 36 }}>
                Already did it? Log as done
              </button>
            )}
          </>
        ) : (
          <>
            <p style={{ color: '#888780', fontSize: 14, marginBottom: 8 }}>Recovery day.</p>
            <p style={{ color: '#888780', fontSize: 13, lineHeight: 1.5, marginBottom: 16 }}>💡 {restTip}</p>
            {confirmLog ? (
              <div style={{ display: 'flex', gap: 8 }}>
                <button onClick={() => setConfirmLog(null)} style={{ flex: 1, padding: '10px 0', borderRadius: 10, background: '#2A2A28', color: '#888780', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Cancel</button>
                <button onClick={() => handleLog(confirmLog)} style={{ flex: 2, padding: '10px 0', borderRadius: 10, background: '#0F6E56', color: '#fff', fontSize: 14, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>Log {program.routines[confirmLog]?.name}</button>
              </div>
            ) : showLogPicker ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {Object.values(program.routines).map(r => (
                  <button key={r.id} onClick={() => { setShowLogPicker(false); setConfirmLog(r.id) }}
                    style={{ padding: '10px 14px', borderRadius: 10, background: r.type === 'upper' ? 'rgba(24,95,165,0.15)' : 'rgba(15,110,86,0.15)', color: r.type === 'upper' ? '#60a5fa' : '#34d399', fontSize: 13, fontWeight: 600, border: `1px solid ${r.type === 'upper' ? 'rgba(24,95,165,0.35)' : 'rgba(15,110,86,0.35)'}`, cursor: 'pointer', minHeight: 44, textAlign: 'left' }}>
                    {r.name}
                  </button>
                ))}
                <button onClick={() => setShowLogPicker(false)} style={{ padding: '8px 0', borderRadius: 10, background: 'transparent', color: '#555452', fontSize: 13, border: 'none', cursor: 'pointer' }}>Cancel</button>
              </div>
            ) : (
              <button onClick={() => setShowLogPicker(true)} style={{ width: '100%', padding: '10px 0', borderRadius: 10, background: 'transparent', color: '#555452', fontSize: 13, border: '1px solid #2A2A28', cursor: 'pointer', minHeight: 36 }}>
                Log a workout anyway
              </button>
            )}
          </>
        )}
      </div>
      )}

      {/* Weekly strip */}
      <div style={{ marginBottom: 24 }}>
        <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>This Week</p>
        <div style={{ display: 'flex', gap: 6 }}>
          {[1, 2, 3, 4, 5, 6, 0].map(d => {
            const rId = program.schedule[d]
            const r = program.routines[rId]
            const t = r?.type || 'rest'
            const isToday = d === dow
            const dot = t === 'upper' ? '#185FA5' : t === 'lower' ? '#0F6E56' : '#2A2A28'
            return (
              <div
                key={d}
                style={{
                  flex: 1, borderRadius: 10, padding: '8px 0',
                  background: isToday ? '#2A2A28' : '#1C1C1A',
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 6,
                  border: isToday ? '1px solid #3a3a38' : '1px solid transparent',
                }}
              >
                <span style={{ fontSize: 11, fontWeight: 500, color: isToday ? '#F0EEE8' : '#888780' }}>
                  {DAY_NAMES[d]}
                </span>
                <div style={{ width: 8, height: 8, borderRadius: '50%', background: dot }} />
                {isToday && <div style={{ width: 4, height: 4, borderRadius: '50%', background: '#F0EEE8' }} />}
              </div>
            )
          })}
        </div>
        <div style={{ display: 'flex', gap: 14, marginTop: 8 }}>
          <Dot color="#185FA5" label="Upper" />
          <Dot color="#0F6E56" label="Lower" />
          <Dot color="#2A2A28" label="Rest" />
        </div>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12, marginBottom: bwCurrent ? 12 : 24 }}>
        <StatCard label="Streak" value={`${streak}w`} sub="consecutive weeks" />
        <StatCard
          label="Last Workout"
          value={lastW ? fmtDate(lastW.date) : '—'}
          sub={lastW ? cap(lastW.type) + ' Day' : 'none yet'}
        />
      </div>

      {/* Bodyweight */}
      {bwCurrent && (
        <div style={{ background: '#1C1C1A', borderRadius: 12, border: '1px solid #2A2A28', marginBottom: 24, overflow: 'hidden' }}>
          <div style={{ padding: 16, display: 'flex', alignItems: 'center', gap: 16 }}>
            <div style={{ flexShrink: 0 }}>
              <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>Bodyweight</p>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                <span style={{ color: '#F0EEE8', fontSize: 24, fontWeight: 700 }}>{bwCurrent.weight}</span>
                <span style={{ color: '#888780', fontSize: 13, fontWeight: 600 }}>kg</span>
              </div>
              {bwDelta !== null && bwDelta !== 0 && (
                <p style={{ color: bwDelta < 0 ? '#34d399' : '#fbbf24', fontSize: 12, margin: '2px 0 0' }}>
                  {bwDelta < 0 ? '▼' : '▲'} {Math.abs(bwDelta).toFixed(1)}kg
                </p>
              )}
              {(bwDelta === null || bwDelta === 0) && (
                <p style={{ color: '#555452', fontSize: 12, margin: '2px 0 0' }}>{fmtDate(bwCurrent.date)}</p>
              )}
            </div>
            {bodyweight.length >= 2 && (
              <div style={{ flex: 1, minWidth: 0 }}>
                <MiniChart values={bodyweight.map(b => b.weight)} color="#185FA5" height={56} />
              </div>
            )}
          </div>

          {bodyweight.length >= 2 && (
            <>
              <button
                onClick={() => setShowBwLog(v => !v)}
                style={{ width: '100%', padding: '10px 16px', background: 'transparent', border: 'none', borderTop: '1px solid #2A2A28', color: '#888780', fontSize: 13, fontWeight: 500, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6, minHeight: 40 }}
              >
                {showBwLog ? 'Hide log' : `View log (${bodyweight.length})`}
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" style={{ transform: showBwLog ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}><polyline points="6,9 12,15 18,9"/></svg>
              </button>

              {showBwLog && (
                <div style={{ borderTop: '1px solid #2A2A28' }}>
                  {bodyweight.slice().reverse().map((b, i, arr) => {
                    const prev = arr[i + 1] // chronologically earlier entry
                    const d = prev ? b.weight - prev.weight : null
                    return (
                      <div key={b.date} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px 16px', borderTop: i === 0 ? 'none' : '1px solid #232321' }}>
                        <span style={{ color: '#888780', fontSize: 13 }}>{fmtFullDate(b.date)}</span>
                        <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                          {d !== null && d !== 0 && (
                            <span style={{ color: d < 0 ? '#34d399' : '#fbbf24', fontSize: 12 }}>
                              {d < 0 ? '▼' : '▲'} {Math.abs(d).toFixed(1)}
                            </span>
                          )}
                          <span style={{ color: '#F0EEE8', fontSize: 14, fontWeight: 600, minWidth: 52, textAlign: 'right' }}>{b.weight} kg</span>
                        </div>
                      </div>
                    )
                  })}
                </div>
              )}
            </>
          )}
        </div>
      )}

      {/* Today's exercise list preview */}
      {type !== 'rest' && (
        <div>
          <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: 10 }}>
            Today's Exercises
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {exercises.map((ex, i) => (
              <div key={ex.id} style={{ display: 'flex', alignItems: 'center', gap: 12, background: '#1C1C1A', borderRadius: 10, padding: '10px 14px', border: '1px solid #2A2A28' }}>
                <span style={{ color: '#555452', fontSize: 13, width: 18 }}>{i + 1}</span>
                <p style={{ flex: 1, color: '#F0EEE8', fontSize: 14, fontWeight: 500, margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{ex.name}</p>
                <span style={{ color: '#888780', fontSize: 12, flexShrink: 0 }}>{ex.sets}×{ex.reps}</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}

function Dot({ color, label }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
      <div style={{ width: 8, height: 8, borderRadius: '50%', background: color }} />
      <span style={{ color: '#555452', fontSize: 12 }}>{label}</span>
    </div>
  )
}

function StatCard({ label, value, sub }) {
  return (
    <div style={{ background: '#1C1C1A', borderRadius: 12, padding: 16, border: '1px solid #2A2A28' }}>
      <p style={{ color: '#888780', fontSize: 11, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 4 }}>{label}</p>
      <p style={{ color: '#F0EEE8', fontSize: 24, fontWeight: 700, marginBottom: 2 }}>{value}</p>
      <p style={{ color: '#555452', fontSize: 12 }}>{sub}</p>
    </div>
  )
}

function calcStreak(history) {
  if (!history.length) return 0
  // Count consecutive weeks with 4+ workouts
  const byWeek = {}
  history.forEach(h => {
    const d = new Date(h.date + 'T12:00:00')
    const week = getWeekKey(d)
    byWeek[week] = (byWeek[week] || 0) + 1
  })
  let streak = 0
  const now = new Date()
  for (let w = 0; w < 52; w++) {
    const d = new Date(now)
    d.setDate(d.getDate() - w * 7)
    const key = getWeekKey(d)
    if ((byWeek[key] || 0) >= 4) streak++
    else if (w > 0) break
  }
  return streak
}

function getWeekKey(d) {
  const jan1 = new Date(d.getFullYear(), 0, 1)
  const week = Math.ceil(((d - jan1) / 86400000 + jan1.getDay() + 1) / 7)
  return `${d.getFullYear()}-W${week}`
}

function fmtDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const diff = Math.round((new Date() - d) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })
}

function fmtFullDate(dateStr) {
  const d = new Date(dateStr + 'T12:00:00')
  const diff = Math.round((new Date() - d) / 86400000)
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' })
}

function cap(s) { return s ? s[0].toUpperCase() + s.slice(1) : '' }
