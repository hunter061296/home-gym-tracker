import { useState } from 'react'
import { DELOAD_STYLES, DELOAD_DAYS, addDays, nextMonday, toDay } from '../utils/deload'
import { Sheet, Btn, Choice, FieldLabel } from './ui'

const fmtDay = (day) => new Date(day + 'T12:00:00').toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'short' })

// Shows where the user is with deloads and what they can do about it.
// `always` also shows the calm state, for Settings.
export function DeloadCard({ status, onPlan, onEnd, onSnooze, always }) {
  const { phase, plan, day, weeks, reason } = status
  if (phase === 'none' && !always) return null

  const amber = phase === 'due'
  const live = phase === 'active' || phase === 'upcoming'
  const tone = amber ? '#fbbf24' : live ? '#60a5fa' : '#F0EEE8'
  const title = {
    active: `Deload week · day ${day} of ${DELOAD_DAYS}`,
    upcoming: `Deload starts ${plan && fmtDay(plan.start)}`,
    due: 'Time for an easier week?',
    none: 'No deload needed yet',
  }[phase]
  const text = {
    active: `${DELOAD_STYLES[plan?.style]?.label}. Stop each set with 3 or 4 reps left in you. Normal training returns ${plan && fmtDay(plan.end)}.`,
    upcoming: 'Your workouts will switch to the easier version automatically.',
    due: `${reason} A deload lets you recover, then carry on from the weights you're at now.`,
    none: weeks ? `${weeks} week${weeks === 1 ? '' : 's'} of training in a row since your last break.` : 'Your training weeks are counted here.',
  }[phase]

  return (
    <div style={{ padding: 16, borderRadius: 14, marginBottom: 16, background: amber ? 'rgba(245,158,11,0.12)' : live ? 'rgba(24,95,165,0.15)' : '#1C1C1A', border: `1px solid ${amber ? 'rgba(245,158,11,0.4)' : live ? 'rgba(24,95,165,0.45)' : '#2A2A28'}` }}>
      <p style={{ color: tone, fontSize: 15, fontWeight: 700, margin: '0 0 4px' }}>{title}</p>
      <p style={{ color: '#B8B6AE', fontSize: 13, margin: '0 0 12px', lineHeight: 1.5 }}>{text}</p>
      <div style={{ display: 'flex', gap: 8 }}>
        {live
          ? <Btn onClick={onEnd}>{phase === 'active' ? 'End deload early' : 'Cancel'}</Btn>
          : <Btn kind={amber ? 'primary' : 'secondary'} onClick={onPlan}>Plan deload week</Btn>}
        {amber && onSnooze && <Btn onClick={onSnooze}>Ask next week</Btn>}
      </div>
    </div>
  )
}

export function DeloadSheet({ defaultStyle, onStart, onClose }) {
  const [style, setStyle] = useState(defaultStyle)
  const [start, setStart] = useState(toDay())
  const monday = nextMonday()

  return (
    <Sheet title="Plan your deload week" sub={`For ${DELOAD_DAYS} days your workouts get easier by themselves. These sessions don't count towards records or progression.`} onClose={onClose}>
      <FieldLabel>How to ease off</FieldLabel>
      {Object.entries(DELOAD_STYLES).map(([id, s]) => (
        <Choice key={id} active={style === id} title={s.label} detail={s.detail} onClick={() => setStyle(id)} />
      ))}
      <FieldLabel>When</FieldLabel>
      <Choice active={start === toDay()} title="Start today" detail={`Until ${fmtDay(addDays(toDay(), DELOAD_DAYS - 1))}`} onClick={() => setStart(toDay())} />
      <Choice active={start === monday} title={`Start ${fmtDay(monday)}`} detail={`Until ${fmtDay(addDays(monday, DELOAD_DAYS - 1))}`} onClick={() => setStart(monday)} />
      <Btn kind="primary" style={{ marginTop: 8 }} onClick={() => onStart({ start, end: addDays(start, DELOAD_DAYS), style })}>
        {start === toDay() ? 'Start deload' : 'Schedule deload'}
      </Btn>
    </Sheet>
  )
}
