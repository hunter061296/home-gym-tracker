import { useEffect, useState } from 'react'
import { Sheet } from './ui'

// The rest countdown: a sheet, or a slim bar at the bottom of the screen when minimised.
// It ticks by itself, so the workout behind it doesn't redraw several times a second.

const CIRCLE_R = 74
const CIRC = 2 * Math.PI * CIRCLE_R

function fmtTime(seconds) {
  const s = Math.max(0, Math.ceil(seconds))
  return `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`
}

function timerColor(remaining) {
  if (remaining <= 5) return '#DC2626'
  if (remaining <= 20) return '#D97706'
  return '#22C55E'
}

export default function RestTimer({ timerState, onSkip, onAdjust, onPreset, onToggleSheet }) {
  const [, tick] = useState(0)
  useEffect(() => {
    const id = setInterval(() => tick(n => n + 1), 250)
    return () => clearInterval(id)
  }, [])

  const remaining = Math.max(0, timerState.duration - (Date.now() - timerState.startTime) / 1000)
  const progress = timerState.duration > 0 ? remaining / timerState.duration : 0
  const color = timerColor(remaining)
  const ringOffset = CIRC * (1 - Math.min(1, Math.max(0, progress)))

  // ── Mini bar (sheet minimised) ──────────────────────────────────────────────
  if (!timerState.sheetOpen) {
    return (
      <div className="sheet" style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 45, background: '#1C1C1A', borderTop: '1px solid #2A2A28', paddingBottom: 'env(safe-area-inset-bottom)' }}>
        <div style={{ height: 3, background: '#2A2A28', overflow: 'hidden' }}>
          <div style={{ height: '100%', background: color, transform: `scaleX(${progress})`, transformOrigin: 'left', transition: 'transform 0.25s linear, background-color 0.5s' }} />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', maxWidth: 480, margin: '0 auto', padding: '4px 8px 4px 16px' }}>
          <button onClick={() => onToggleSheet(true)} aria-label="Open rest timer" style={{ flex: 1, display: 'flex', alignItems: 'center', gap: 10, minHeight: 48, background: 'none', border: 'none', cursor: 'pointer', textAlign: 'left' }}>
            <span style={{ color: '#A3A199', fontSize: 14 }}>Rest</span>
            <span style={{ color, fontSize: 20, fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmtTime(remaining)}</span>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#A3A199" strokeWidth="2.5" strokeLinecap="round"><polyline points="18,15 12,9 6,15" /></svg>
          </button>
          <button onClick={onSkip} style={{ minHeight: 48, padding: '0 14px', background: 'none', border: 'none', color: '#f87171', fontSize: 14, fontWeight: 600, cursor: 'pointer' }}>Skip</button>
        </div>
      </div>
    )
  }

  // ── Full bottom sheet ───────────────────────────────────────────────────────
  return (
    <Sheet label="Rest timer" dim={0.4} onClose={() => onToggleSheet(false)}>
        {timerState.finished ? (
          <div style={{ textAlign: 'center', padding: '24px 0 32px' }}>
            <p className="pop" style={{ color: '#22C55E', fontSize: 30, fontWeight: 700 }}>Time's up! 💪</p>
          </div>
        ) : (
          <>
            <p style={{ color: '#A3A199', fontSize: 13, textAlign: 'center', margin: '0 0 2px' }}>Rest</p>
            <p style={{ color: '#8A8880', fontSize: 13, textAlign: 'center', margin: '0 0 20px' }}>
              {timerState.exerciseName}, {timerState.setNumber ? `set ${timerState.setNumber} of ${timerState.totalSets}` : 'warm-up'}
            </p>

            {/* Ring + countdown */}
            <div style={{ position: 'relative', width: 160, height: 160, margin: '0 auto 24px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <svg
                width="160" height="160" viewBox="0 0 160 160"
                style={{ position: 'absolute', inset: 0, transform: 'rotate(-90deg)' }}
              >
                <circle cx="80" cy="80" r={CIRCLE_R} fill="none" stroke="#2A2A28" strokeWidth="7" />
                <circle
                  cx="80" cy="80" r={CIRCLE_R}
                  fill="none"
                  stroke={color}
                  strokeWidth="7"
                  strokeLinecap="round"
                  strokeDasharray={CIRC}
                  strokeDashoffset={ringOffset}
                  style={{ transition: 'stroke-dashoffset 0.25s linear, stroke 0.5s' }}
                />
              </svg>
              <span style={{ color: '#F0EEE8', fontSize: 44, fontWeight: 700, fontVariantNumeric: 'tabular-nums', letterSpacing: '-1px', zIndex: 1 }}>
                {fmtTime(remaining)}
              </span>
            </div>

            {/* Adjust + skip */}
            <div style={{ display: 'flex', gap: 10, marginBottom: 14 }}>
              <button onClick={() => onAdjust(-15)} style={adjBtn}>−15s</button>
              <button
                onClick={onSkip}
                style={{ ...adjBtn, flex: 2, background: 'rgba(220,38,38,0.1)', color: '#f87171', border: '1px solid rgba(220,38,38,0.25)' }}
              >
                Skip
              </button>
              <button onClick={() => onAdjust(+15)} style={adjBtn}>+15s</button>
            </div>

            {/* Presets */}
            <div style={{ display: 'flex', gap: 8, justifyContent: 'center' }}>
              {[45, 60, 90, 120].map(s => (
                <button
                  key={s}
                  onClick={() => onPreset(s)}
                  style={{
                    padding: '6px 16px', borderRadius: 20, border: 'none', cursor: 'pointer',
                    minHeight: 36, fontSize: 13, fontWeight: 600,
                    background: Math.round(timerState.duration) === s ? '#0F6E56' : '#2A2A28',
                    color: Math.round(timerState.duration) === s ? '#fff' : '#A3A199',
                  }}
                >
                  {s}s
                </button>
              ))}
            </div>
          </>
        )}
    </Sheet>
  )
}

const adjBtn = {
  flex: 1, padding: '12px 0', borderRadius: 12,
  background: '#2A2A28', color: '#F0EEE8',
  border: 'none', cursor: 'pointer', fontSize: 15, fontWeight: 700, minHeight: 48,
}
