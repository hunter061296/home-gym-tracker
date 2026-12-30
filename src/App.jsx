import { useState, useEffect, useLayoutEffect, useRef } from 'react'
import { loadProgram, saveProgram, loadHistory, saveHistory, resetToDefault, loadAclMode, saveAclMode, loadPlateIncrements, savePlateIncrements, loadDeloadDate, saveDeloadDate, loadDeloadPlan, saveDeloadPlan, loadDeloadSettings, saveDeloadSettings, loadGyms, saveGyms, loadActiveSession, saveActiveSession } from './services/storage'
import { getLastPerformance, exerciseKey } from './utils/sets'
import { deloadStatus, toDay } from './utils/deload'
import { planWorkout, startingState, blankSet } from './utils/session'
import { DeloadSheet } from './components/Deload'
// SCHEDULE removed — schedule now lives in program.schedule
import HomeScreen from './components/HomeScreen'
import WorkoutSession from './components/WorkoutSession'
import CompletionScreen from './components/CompletionScreen'
import HistoryTab from './components/HistoryTab'
import ExerciseEditor from './components/ExerciseEditor'
import SettingsTab from './components/SettingsTab'
import { closeTopOverlay, guardBack } from './utils/overlays'
import { ToastContainer } from './components/Toast'

export default function App() {
  const [tab, setTab] = useState('home')
  const [view, setView] = useState('tabs') // 'tabs' | 'workout' | 'complete'
  const [session, setSession] = useState(loadActiveSession) // workout in progress, if any
  const [completedSession, setCompletedSession] = useState(null)
  const [history, setHistory] = useState(loadHistory)
  const [program, setProgram] = useState(loadProgram)
  const [toasts, setToasts] = useState([])
  const [aclMode, setAclMode] = useState(loadAclMode)
  const [plateIncrements, setPlateIncrements] = useState(loadPlateIncrements)

  const [gymState, setGymState] = useState(loadGyms)
  const [deloadPlan, setDeloadPlan] = useState(loadDeloadPlan)
  const [deloadSettings, setDeloadSettings] = useState(loadDeloadSettings)
  const [planningDeload, setPlanningDeload] = useState(false)

  // ── Gyms ──
  const { gyms } = gymState
  const gym = gyms.find(g => g.id === gymState.activeId) || gyms[0]
  const updateGyms = (next) => { setGymState(next); saveGyms(next) }
  const saveGym = (g) => updateGyms({
    ...gymState,
    gyms: gyms.some(x => x.id === g.id) ? gyms.map(x => (x.id === g.id ? g : x)) : [...gyms, g],
  })
  const deleteGym = (id) => updateGyms({ ...gymState, gyms: gyms.filter(g => g.id !== id) })
  // Remember a replacement, so this gym uses it next time too
  const rememberSwap = (gymId, original, replacement) => {
    const g = gyms.find(x => x.id === gymId)
    if (g) saveGym({ ...g, swaps: { ...g.swaps, [exerciseKey({ name: original })]: replacement } })
  }

  // ── Deload ──
  const planStarted = deloadPlan && deloadPlan.start <= toDay()
  const deload = deloadStatus({
    plan: deloadPlan,
    lastDeload: planStarted ? deloadPlan.start : loadDeloadDate(),
    settings: deloadSettings,
    history,
    program,
  })
  const activeDeload = deload.phase === 'active' ? deloadPlan : null
  const updateDeloadPlan = (p) => { setDeloadPlan(p); saveDeloadPlan(p) }
  const startDeload = (plan) => {
    if (planStarted) saveDeloadDate(deloadPlan.start) // keep the previous one on record
    updateDeloadPlan(plan)
    setPlanningDeload(false)
    pushToast(plan.start === toDay() ? 'Deload week started' : 'Deload week scheduled')
  }
  const endDeload = () => {
    // Cancelled before it did anything, or cut short from today
    updateDeloadPlan(deloadPlan.start >= toDay() ? null : { ...deloadPlan, end: toDay() })
    pushToast('Back to normal training')
  }
  const updateDeloadSettings = (s) => { setDeloadSettings(s); saveDeloadSettings(s) }

  const todaysPlan = (routine) => planWorkout(routine, { gym, aclMode, deload: activeDeload })

  const updateAclMode = (v) => { setAclMode(v); saveAclMode(v) }
  const updatePlateIncrements = (v) => { setPlateIncrements(v); savePlateIncrements(v) }

  const toastId = useRef(0)
  const pushToast = (msg, type = 'info') => {
    const id = ++toastId.current
    setToasts(ts => [...ts, { id, msg, type }])
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), 3000)
  }

  // Double-tap back to exit (tabs view only — workout handles its own back button)
  const backWarnedRef = useRef(false)
  const backTimerRef = useRef(null)
  useEffect(() => {
    if (view !== 'tabs') return
    // Push one state so the first back press fires popstate instead of closing
    guardBack()

    const handlePop = () => {
      if (closeTopOverlay()) return guardBack()
      if (!backWarnedRef.current) {
        // First press — show toast, mark warned; do NOT push again so second press closes
        backWarnedRef.current = true
        pushToast('Press back again to exit')
        // Re-arm after 2s if user doesn't press again
        backTimerRef.current = setTimeout(() => {
          backWarnedRef.current = false
          guardBack()
        }, 2000)
      }
      // Second press within 2s: warned is true, we do nothing → browser closes PWA
    }

    window.addEventListener('popstate', handlePop)
    return () => {
      window.removeEventListener('popstate', handlePop)
      clearTimeout(backTimerRef.current)
      backWarnedRef.current = false
    }
  }, [view])

  // Each screen opens at its top, before it is painted
  useLayoutEffect(() => { window.scrollTo(0, 0) }, [tab, view])

  // Tapping the tab you're on goes back to its top
  const openTab = (t) => (t === tab ? window.scrollTo({ top: 0, behavior: 'smooth' }) : setTab(t))

  const updateProgram = (p) => {
    setProgram(p)
    saveProgram(p)
  }

  const updateSession = (s) => {
    const next = s && { ...s, lastActivityAt: Date.now() }
    setSession(next)
    saveActiveSession(next)
  }

  const startWorkout = (routineId) => {
    const routine = program.routines[routineId]
    if (!routine) return

    const exercises = todaysPlan(routine)
    const newSession = {
      routineId,
      routineName: routine.name,
      type: routine.type,
      startTime: Date.now(),
      date: new Date().toLocaleDateString('en-CA'),
      // Snapshot, so editing the program can't disturb a workout in progress
      exercises,
      exerciseStates: exercises.map(e => startingState(e, history, activeDeload)),
      gymId: gym.id,
      gymName: gym.name,
      ...(activeDeload && { deload: activeDeload.style }),
    }
    updateSession(newSession)
    setView('workout')
  }

  const finishWorkout = ({ exercises, lastActivityAt, ...sess }) => {
    // Finished long after the last set (e.g. resumed next day): don't count the gap
    const now = Date.now()
    const end = now - lastActivityAt > 30 * 60000 ? lastActivityAt : now
    const record = {
      ...sess,
      id: now,
      completedAt: end,
      duration: Math.max(1, Math.round((end - sess.startTime) / 60000)),
    }
    const newHistory = [record, ...history]
    setHistory(newHistory)
    saveHistory(newHistory)
    updateSession(null)

    setCompletedSession({ ...record, exercises })
    setView('complete')
  }

  const discardWorkout = () => {
    updateSession(null)
    setView('tabs')
  }

  const updateHistory = (h) => { setHistory(h); saveHistory(h) }

  // History is newest first, so an edited date can move a workout
  const saveSession = (edited) => {
    const next = history.map(h => (h.id === edited.id ? edited : h))
    updateHistory(next.sort((a, b) => b.date.localeCompare(a.date) || b.id - a.id))
    pushToast('Workout updated')
  }

  const logWorkout = (routineId) => {
    const routine = program.routines[routineId]
    if (!routine) return
    const now = Date.now()

    const exerciseStates = todaysPlan(routine).map(e => {
      if (activeDeload) {
        const state = startingState(e, history, activeDeload)
        return { ...state, sets: state.sets.map(s => ({ ...s, done: true })) }
      }
      const last = getLastPerformance(history, e)
      return {
        id: e.id,
        name: e.name,
        sets: Array.from({ length: e.sets }, (_, i) => ({
          ...blankSet(),
          ...last?.sets?.[i],
          done: true,
        })),
      }
    })

    const record = {
      id: now,
      routineId,
      routineName: routine.name,
      type: routine.type,
      date: new Date().toLocaleDateString('en-CA'),
      startTime: now - 60 * 60 * 1000,
      completedAt: now,
      duration: 60,
      loggedManually: true,
      gymId: gym.id,
      gymName: gym.name,
      ...(activeDeload && { deload: activeDeload.style }),
      exerciseStates,
    }
    const next = [record, ...history]
    setHistory(next)
    saveHistory(next)
    pushToast(`${routine.name} logged ✓`)
  }

  const doneComplete = () => {
    setView('tabs')
    setCompletedSession(null)
    setTab('home')
  }

  // Full-screen views
  if (view === 'workout' && session) {
    return (
      <>
        <ToastContainer toasts={toasts} />
        <WorkoutSession
          session={session}
          history={history}
          plateIncrements={plateIncrements}
          aclMode={aclMode}
          gym={gyms.find(g => g.id === session.gymId) || gym}
          onRememberSwap={rememberSwap}
          onUpdate={updateSession}
          onComplete={finishWorkout}
          onLeave={() => setView('tabs')}
          onDiscard={discardWorkout}
        />
      </>
    )
  }

  if (view === 'complete' && completedSession) {
    return <CompletionScreen session={completedSession} history={history} onDone={doneComplete} />
  }

  const todayRoutineId = program.schedule[new Date().getDay()]

  return (
    <div style={{ minHeight: '100dvh', background: '#0F0F0E', display: 'flex', flexDirection: 'column', fontFamily: 'system-ui, -apple-system, sans-serif' }}>
      <ToastContainer toasts={toasts} />

      <div key={tab} className="screen" style={{ flex: 1, padding: 'env(safe-area-inset-top) 0 calc(80px + env(safe-area-inset-bottom))' }}>
        {tab === 'home' && <HomeScreen activeSession={session} onResume={() => setView('workout')} onDiscard={discardWorkout} onStartWorkout={startWorkout} onLogWorkout={logWorkout} history={history} program={program} gym={gym} gyms={gyms} onPickGym={(id) => updateGyms({ ...gymState, activeId: id })} onEditGyms={() => setTab('settings')} todaysPlan={todaysPlan} deload={deload} onPlanDeload={() => setPlanningDeload(true)} onEndDeload={endDeload} />}
        {tab === 'history' && <HistoryTab history={history} program={program} onClear={() => updateHistory([])} onSaveSession={saveSession} onDeleteSession={(id) => { updateHistory(history.filter(h => h.id !== id)); pushToast('Workout deleted') }} />}
        {tab === 'program' && <ExerciseEditor program={program} onUpdateProgram={updateProgram} onAddToast={pushToast} aclMode={aclMode} gym={gym} />}
        {tab === 'settings' && <SettingsTab gyms={gyms} activeGymId={gym.id} onSaveGym={saveGym} onDeleteGym={deleteGym} deload={deload} deloadSettings={deloadSettings} onDeloadSettings={updateDeloadSettings} onPlanDeload={() => setPlanningDeload(true)} onEndDeload={endDeload} onResetProgram={() => { updateProgram(resetToDefault()); pushToast('Program reset to defaults') }} aclMode={aclMode} onAclModeChange={updateAclMode} plateIncrements={plateIncrements} onPlateIncrementsChange={updatePlateIncrements} onToast={pushToast} />}
      </div>

      {planningDeload && <DeloadSheet defaultStyle={deloadSettings.style} onStart={startDeload} onClose={() => setPlanningDeload(false)} />}

      {/* Bottom nav */}
      <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, paddingBottom: 'env(safe-area-inset-bottom)', background: '#1C1C1A', borderTop: '1px solid #2A2A28', display: 'flex', zIndex: 50 }}>
        <NavBtn active={tab === 'home'} onClick={() => openTab('home')} label="Home" icon={<HomeIcon />} />
        <NavBtn active={tab === 'history'} onClick={() => openTab('history')} label="History" icon={<HistoryIcon />} />
        <WorkoutNavBtn todayRoutineId={todayRoutineId} onStart={() => (session ? setView('workout') : startWorkout(todayRoutineId))} resuming={!!session} />
        <NavBtn active={tab === 'program'} onClick={() => openTab('program')} label="Program" icon={<ProgramIcon />} />
        <NavBtn active={tab === 'settings'} onClick={() => openTab('settings')} label="Settings" icon={<SettingsIcon />} />
      </nav>
    </div>
  )
}

function NavBtn({ active, onClick, label, icon }) {
  return (
    <button
      onClick={onClick}
      aria-current={active ? 'page' : undefined}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, background: 'none', border: 'none', cursor: 'pointer', color: active ? '#34d399' : '#A3A199', fontSize: 10, fontWeight: 500, minHeight: 64 }}
    >
      {icon}
      {label}
    </button>
  )
}

function WorkoutNavBtn({ todayRoutineId, onStart, resuming }) {
  const isRestDay = todayRoutineId === 'rest' && !resuming
  return (
    <button
      onClick={isRestDay ? undefined : onStart}
      style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 3, background: 'none', border: 'none', cursor: isRestDay ? 'default' : 'pointer', minHeight: 64 }}
    >
      <div style={{ width: 42, height: 42, borderRadius: '50%', background: isRestDay ? '#2A2A28' : '#0F6E56', display: 'flex', alignItems: 'center', justifyContent: 'center', marginTop: -14 }}>
        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={isRestDay ? '#8A8880' : '#fff'} strokeWidth="2.5" strokeLinecap="round">
          <polygon points="5,3 19,12 5,21"/>
        </svg>
      </div>
      <span style={{ fontSize: 10, fontWeight: 500, color: isRestDay ? '#8A8880' : '#34d399', marginTop: -2 }}>
        {resuming ? 'Resume' : isRestDay ? 'Rest' : 'Workout'}
      </span>
    </button>
  )
}

function HomeIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/><polyline points="9,22 9,12 15,12 15,22"/></svg>
}
function HistoryIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="10"/><polyline points="12,6 12,12 16,14"/></svg>
}
function ProgramIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></svg>
}
function SettingsIcon() {
  return <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></svg>
}
