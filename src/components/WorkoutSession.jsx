import { useState, useEffect, useRef, useMemo } from 'react'
import ExerciseCard from './ExerciseCard'
import RestTimer from './RestTimer'
import SwapSheet from './SwapSheet'
import ExerciseSearchModal from './ExerciseSearchModal'
import { toProgramExercise, isAvailable } from '../utils/gymPlan'
import { startingState } from '../utils/session'
import { supersetGroups, removeFromList } from '../utils/supersets'
import { typeConfig } from '../data/defaultProgram'
import { loadTimerSettings } from '../services/storage'
import { getDefaultRestTime } from '../data/timerCategories'
import { initAudioContext, playBeep } from '../services/timerAudio'
import { isExerciseComplete, doneCount, getLastPerformance, getProgressionPrompt } from '../utils/sets'

export default function WorkoutSession({ session, history, plateIncrements, aclMode, gym, onRememberSwap, onUpdate, onComplete, onLeave, onDiscard }) {
  const [confirmExit, setConfirmExit] = useState(false)
  const [timerState, setTimerState] = useState(null)
  const [, setRenderTick] = useState(0)
  const [pulseExId, setPulseExId] = useState(null)
  const [elapsed, setElapsed] = useState(0)
  const [swapIdx, setSwapIdx] = useState(null)
  const [adding, setAdding] = useState(false)
  const timerRef = useRef(null)
  const settingsRef = useRef(loadTimerSettings())

  const exercises = session.exercises
  const completedCount = session.exerciseStates.filter(isExerciseComplete).length
  const allDone = completedCount === exercises.length
  const setsDone = session.exerciseStates.reduce((n, s) => n + doneCount(s), 0)
  const progress = completedCount / exercises.length

  // Most recent logged performance per exercise — for the "last time" reference.
  const lastByExercise = useMemo(() => {
    const m = {}
    for (const ex of exercises) m[ex.id] = getLastPerformance(history, ex)
    return m
  }, [history, exercises])

  // Progression prompts per exercise. A deload is for recovery, so none are shown
  const progressionPrompts = useMemo(() => {
    const m = {}
    for (const ex of exercises) m[ex.id] = session.deload ? null : getProgressionPrompt(ex, history)
    return m
  }, [history, exercises])
  const typeLabel = session.routineName || typeConfig(session.type).label
  const typeColor = typeConfig(session.type).color
  const supersets = supersetGroups(exercises)

  // Keep timerRef in sync with state (needed for the stable interval)
  useEffect(() => { timerRef.current = timerState }, [timerState])

  // Request notification permission once
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission()
    }
  }, [])

  // Session elapsed timer — updates every second
  useEffect(() => {
    const id = setInterval(() => {
      setElapsed(Math.floor((Date.now() - session.startTime) / 1000))
    }, 1000)
    return () => clearInterval(id)
  }, [])

  // Intercept Android hardware back button — show exit dialog instead of quitting
  // Use window.history explicitly: the `history` prop (workout log) shadows the global.
  useEffect(() => {
    window.history.pushState({ workoutActive: true }, '')

    const handlePop = () => {
      setConfirmExit(prev => {
        if (prev) {
          // Dialog already open — back button closes it; re-push so next back still works
          window.history.pushState({ workoutActive: true }, '')
          return false
        }
        // Open dialog and push so another back press can dismiss it
        window.history.pushState({ workoutActive: true }, '')
        return true
      })
    }

    window.addEventListener('popstate', handlePop)
    return () => window.removeEventListener('popstate', handlePop)
  }, [])

  // Stable countdown interval — runs for the lifetime of this component
  useEffect(() => {
    const id = setInterval(() => {
      const t = timerRef.current
      if (!t || t.finished) return

      const remaining = t.duration - (Date.now() - t.startTime) / 1000

      if (remaining <= 0) {
        const settings = settingsRef.current
        if (settings.audioBeep) playBeep()
        if (settings.vibration) navigator.vibrate?.([200, 100, 200])
        fireNotification(t)

        setTimerState(s => s ? { ...s, finished: true, sheetOpen: true } : null)

        const exId = t.exerciseId
        setTimeout(() => {
          setTimerState(null)
          setPulseExId(exId)
          setTimeout(() => setPulseExId(null), 3000)
        }, 1500)
      } else {
        setRenderTick(n => n + 1)
      }
    }, 250)
    return () => clearInterval(id)
  }, []) // mount only — reads live values via refs

  const handleSetComplete = (exIdx, { warmup, number, done, total }) => {
    // Init audio context on first user gesture inside workout
    initAudioContext()

    // How many working sets each exercise has done, counting the one just finished
    const doneAt = k => (k === exIdx ? done : doneCount(session.exerciseStates[k]))
    const isFinished = k => (k === exIdx ? done >= total : isExerciseComplete(session.exerciseStates[k]))

    // Superset: go straight to the next exercise that is behind, and rest after the round
    const group = supersets[exIdx]?.members
    if (group && !warmup) {
      const next = group.find(k => k > exIdx && !isFinished(k) && doneAt(k) < done)
      const upNext = next ?? group.find(k => !isFinished(k))
      if (upNext !== undefined && upNext !== exIdx) scrollToExercise(upNext)
      if (next !== undefined) return setTimerState(null)
    }
    if (exercises.every((_, k) => isFinished(k))) return // nothing left to rest for

    const settings = settingsRef.current
    if (!settings.autoStart) return

    const exercise = exercises[exIdx]
    const fullRest = exercise.restSeconds || getDefaultRestTime(exercise.name, settings.restTimes)
    const restDuration = warmup ? Math.min(45, fullRest) : fullRest

    setTimerState({
      startTime: Date.now(),
      duration: restDuration,
      exerciseName: exercise.name,
      exerciseId: exercise.id,
      setNumber: warmup ? 0 : number,
      totalSets: total,
      sheetOpen: true,
      finished: false,
    })
  }

  const scrollToExercise = (i) => document.getElementById(`exercise-${i}`)?.scrollIntoView({ behavior: 'smooth', block: 'start' })

  const adjustTimer = (delta) => {
    setTimerState(s => {
      if (!s) return null
      const elapsed = (Date.now() - s.startTime) / 1000
      const remaining = s.duration - elapsed
      const newRemaining = Math.max(5, remaining + delta)
      // Shift startTime so the new remaining is correct
      return { ...s, startTime: Date.now() - (s.duration - newRemaining) * 1000 }
    })
  }

  const presetTimer = (seconds) => {
    setTimerState(s => s ? { ...s, startTime: Date.now(), duration: seconds } : null)
  }

  // Change exercise i. Completed sets are never thrown away: if there are any, the
  // original stays with just those sets and `replacement` follows it.
  const changeExercise = (i, replacement) => {
    const state = session.exerciseStates[i]
    const doneSets = doneCount(state) ? state.sets.filter(s => s.done) : [] // warm-ups alone aren't worth keeping
    const nextEx = []
    const nextStates = []
    if (doneSets.length) {
      nextEx.push(replacement ? { ...exercises[i], supersetWithNext: !!supersets[i] } : exercises[i])
      nextStates.push({ ...state, sets: doneSets })
    }
    if (replacement) {
      const sets = Math.max(1, exercises[i].sets - doneCount(state))
      const ex = { ...replacement, sets }
      nextEx.push(ex)
      nextStates.push(startingState(ex, history, session.deload && { style: session.deload }))
    }
    if (!nextEx.length) {
      return onUpdate({ ...session, exercises: removeFromList(exercises, i), exerciseStates: session.exerciseStates.filter((_, k) => k !== i) })
    }
    const splice = (list, items) => [...list.slice(0, i), ...items, ...list.slice(i + 1)]
    onUpdate({ ...session, exercises: splice(exercises, nextEx), exerciseStates: splice(session.exerciseStates, nextStates) })
  }

  const swapExercise = (lib) => {
    const current = exercises[swapIdx]
    const original = current.swappedFrom || current.name
    // Only a gap in the gym's equipment is permanent; a busy machine is just for today
    if (!isAvailable({ name: original }, gym)) onRememberSwap(gym.id, original, lib.name)
    changeExercise(swapIdx, toProgramExercise(lib, current))
    setSwapIdx(null)
  }

  const addExercise = (lib) => {
    const ex = toProgramExercise(lib)
    onUpdate({
      ...session,
      exercises: [...exercises, ex],
      exerciseStates: [...session.exerciseStates, startingState(ex, history, session.deload && { style: session.deload })],
    })
    setAdding(false)
  }

  const skipTimer = () => setTimerState(null)
  const toggleSheet = (open) => setTimerState(s => s ? { ...s, sheetOpen: open } : null)

  const updateState = (id, newState) => {
    onUpdate({
      ...session,
      exerciseStates: session.exerciseStates.map(s => s.id === id ? newState : s),
    })
  }

  return (
    <div style={{ minHeight: '100dvh', background: '#0F0F0E' }}>
      {/* Sticky header */}
      <div style={{ position: 'sticky', top: 0, zIndex: 40, background: '#0F0F0E', borderBottom: timerState?.sheetOpen ? 'none' : '1px solid #2A2A28' }}>
        <div style={{ padding: '14px 16px 10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
            <button
              onClick={() => setConfirmExit(true)}
              style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#888780', background: 'none', border: 'none', cursor: 'pointer', padding: '4px 8px 4px 0', fontSize: 14, minHeight: 44 }}
            >
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round"><polyline points="15,18 9,12 15,6"/></svg>
              Exit
            </button>
            <div style={{ textAlign: 'center' }}>
              <h2 style={{ color: '#F0EEE8', fontSize: 16, fontWeight: 700, margin: 0 }}>{typeLabel}</h2>
              <p style={{ color: session.deload ? '#60a5fa' : '#888780', fontSize: 12, margin: 0 }}>{session.deload ? 'Deload · ' : ''}{session.gymName || session.date}</p>
              <p style={{ color: '#60a5fa', fontSize: 13, fontWeight: 600, margin: '2px 0 0' }}>
                ⏱ {formatElapsed(elapsed)}
              </p>
            </div>
            <div style={{ background: typeColor, color: '#fff', fontSize: 13, fontWeight: 700, padding: '4px 12px', borderRadius: 20 }}>
              {completedCount}/{exercises.length}
            </div>
          </div>
          {/* Progress bar */}
          <div style={{ height: 5, background: '#2A2A28', borderRadius: 5, overflow: 'hidden' }}>
            <div style={{ height: '100%', borderRadius: 5, background: progress === 1 ? '#22C55E' : typeColor, width: `${progress * 100}%`, transition: 'width 500ms ease-out' }} />
          </div>
        </div>

        {/* Mini timer bar — lives below progress bar */}
        {timerState && !timerState.sheetOpen && (
          <RestTimer
            timerState={timerState}
            onSkip={skipTimer}
            onAdjust={adjustTimer}
            onPreset={presetTimer}
            onToggleSheet={toggleSheet}
          />
        )}
      </div>

      {/* Exercise cards */}
      <div style={{ padding: '16px 16px 32px', maxWidth: 480, margin: '0 auto' }}>
        {exercises.map((exercise, i) => (
          <div key={exercise.id} id={`exercise-${i}`} style={{ scrollMarginTop: 110 }}>
          <ExerciseCard
            exercise={exercise}
            state={session.exerciseStates[i]}
            lastPerformance={lastByExercise[exercise.id]}
            plateIncrements={plateIncrements}
            onUpdateState={s => updateState(exercise.id, s)}
            aclMode={aclMode}
            isPulsing={pulseExId === exercise.id}
            onSetComplete={(info) => handleSetComplete(i, info)}
            supersetLabel={supersets[i]?.label}
            progressionPrompt={progressionPrompts[exercise.id]}
            onSwap={() => setSwapIdx(i)}
            onSkip={exercises.length > 1 ? () => changeExercise(i, null) : null}
          />
          </div>
        ))}

        <button onClick={() => setAdding(true)} style={{ width: '100%', padding: '12px 0', marginBottom: 16, borderRadius: 12, background: 'transparent', border: '1px dashed #3a3a38', color: '#34d399', fontSize: 14, fontWeight: 600, cursor: 'pointer', minHeight: 44 }}>+ Add exercise</button>

        {allDone ? (
          <button
            onClick={() => onComplete(session)}
            style={{ width: '100%', padding: '18px 0', borderRadius: 14, background: '#22C55E', color: '#fff', fontSize: 18, fontWeight: 700, border: 'none', cursor: 'pointer', marginBottom: 32 }}
          >
            🎉 Complete Workout
          </button>
        ) : (
          <div style={{ textAlign: 'center', paddingBottom: 32 }}>
            <p style={{ color: '#888780', fontSize: 14, margin: '0 0 12px' }}>
              {exercises.length - completedCount} exercise{exercises.length - completedCount !== 1 ? 's' : ''} remaining
            </p>
            {setsDone > 0 && (
              <button
                onClick={() => onComplete(session)}
                style={{ width: '100%', padding: '14px 0', borderRadius: 14, background: 'transparent', color: '#F0EEE8', fontSize: 15, fontWeight: 600, border: '1px solid #3a3a38', cursor: 'pointer', minHeight: 44 }}
              >
                Finish now · keep {setsDone} set{setsDone !== 1 ? 's' : ''}
              </button>
            )}
          </div>
        )}
      </div>

      {/* Rest timer full sheet */}
      {timerState?.sheetOpen && (
        <RestTimer
          timerState={timerState}
          onSkip={skipTimer}
          onAdjust={adjustTimer}
          onPreset={presetTimer}
          onToggleSheet={toggleSheet}
        />
      )}

      {swapIdx !== null && (
        <SwapSheet exercise={exercises[swapIdx]} exercises={exercises} gym={gym} aclMode={aclMode} onPick={swapExercise} onClose={() => setSwapIdx(null)} />
      )}
      {adding && <ExerciseSearchModal sub="To this workout" gym={gym} gymFilter aclMode={aclMode} onAdd={addExercise} onClose={() => setAdding(false)} />}

      {/* Exit confirm */}
      {confirmExit && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 70, display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'rgba(0,0,0,0.75)', padding: '0 24px' }}>
          <div style={{ width: '100%', maxWidth: 360, background: '#1C1C1A', borderRadius: 16, padding: 24, border: '1px solid #2A2A28' }}>
            <h3 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>Leave workout?</h3>
            <p style={{ color: '#888780', fontSize: 14, marginBottom: 20 }}>Your sets are saved. You can resume from Home.</p>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              <DialogBtn onClick={() => setConfirmExit(false)} background="#0F6E56">Keep going</DialogBtn>
              <DialogBtn onClick={onLeave}>Leave and resume later</DialogBtn>
              {setsDone > 0 && <DialogBtn onClick={() => onComplete(session)}>Finish now</DialogBtn>}
              <DialogBtn onClick={onDiscard} background="transparent" color="#f87171">Discard workout</DialogBtn>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

function DialogBtn({ onClick, background = '#2A2A28', color = '#F0EEE8', children }) {
  return (
    <button onClick={onClick} style={{ width: '100%', padding: '12px 0', borderRadius: 10, background, color, fontSize: 15, fontWeight: 600, border: 'none', cursor: 'pointer', minHeight: 44 }}>
      {children}
    </button>
  )
}

function fireNotification(t) {
  if (!('Notification' in window) || Notification.permission !== 'granted') return
  const payload = {
    body: `${t.exerciseName} — time for set ${t.setNumber + 1}`,
    icon: '/icon-192.png',
    badge: '/icon-192.png',
    silent: false,
    vibrate: [200, 100, 200],
    tag: 'rest-timer',
    renotify: true,
  }
  // Service-worker path — survives screen lock on Android
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.ready
      .then(reg => reg.showNotification('Rest complete 💪', payload))
      .catch(() => new Notification('Rest complete 💪', payload))
  } else {
    try { new Notification('Rest complete 💪', payload) } catch (_) {}
  }
}

function formatElapsed(seconds) {
  const h = Math.floor(seconds / 3600)
  const m = Math.floor((seconds % 3600) / 60)
  const s = seconds % 60
  if (h > 0) return `${h}:${String(m).padStart(2, '0')}:${String(s).padStart(2, '0')}`
  return `${m}:${String(s).padStart(2, '0')}`
}
