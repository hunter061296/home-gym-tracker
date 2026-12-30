import { useState } from 'react'
import ExerciseMedia from './ExerciseMedia'
import { Sheet } from './ui'

export default function ExerciseModal({ exercise, onClose }) {
  const [showHowTo, setShowHowTo] = useState(true)
  const instructions = exercise.instructions || []
  const muscles = [exercise.target, (exercise.secondaryMuscles || []).slice(0, 2).join(', ')].filter(Boolean).join(' · ')

  return (
    <Sheet title={exercise.name} onClose={onClose} sub={<>
      <span style={{ color: '#34d399', fontSize: 14, fontWeight: 600 }}>{exercise.sets} set{exercise.sets === 1 ? '' : 's'} × {exercise.reps}</span>
      {muscles && <span style={{ display: 'block', textTransform: 'capitalize' }}>{muscles}</span>}
    </>}>
        <div style={{ margin: '0 -16px' }}><ExerciseMedia exercise={exercise} height={220} /></div>

        {/* YouTube link */}
        <a
          href={`https://www.youtube.com/results?search_query=${encodeURIComponent(exercise.name + ' exercise form')}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 0', color: '#A3A199', fontSize: 12, textDecoration: 'none', borderBottom: '1px solid #2A2A28' }}
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="#DC2626"><path d="M23.5 6.2a3 3 0 0 0-2.1-2.1C19.5 3.5 12 3.5 12 3.5s-7.5 0-9.4.6A3 3 0 0 0 .5 6.2C0 8.1 0 12 0 12s0 3.9.5 5.8a3 3 0 0 0 2.1 2.1c1.9.6 9.4.6 9.4.6s7.5 0 9.4-.6a3 3 0 0 0 2.1-2.1C24 15.9 24 12 24 12s0-3.9-.5-5.8z"/><polygon fill="white" points="9.75,15.02 15.5,12 9.75,8.98"/></svg>
          Watch on YouTube
        </a>

        {/* Tip */}
        {(exercise.tip || exercise.notes) && <div style={{ margin: '14px 0 10px', padding: '10px 12px', borderRadius: 8, background: 'rgba(15,110,86,0.12)', borderLeft: '3px solid #0F6E56' }}>
          <p style={{ color: '#F0EEE8', fontSize: 13, margin: 0 }}>{exercise.tip}</p>
          {exercise.notes && <p style={{ color: '#A3A199', fontSize: 12, margin: '4px 0 0' }}>Note: {exercise.notes}</p>}
        </div>}

        {/* How-to */}
        <div style={{ padding: '4px 0 0' }}>
          {instructions.length > 0 ? (
            <>
              <button
                onClick={() => setShowHowTo(!showHowTo)}
                style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#34d399', fontSize: 13, fontWeight: 600, background: 'none', border: 'none', cursor: 'pointer', padding: '10px 0', minHeight: 44 }}
              >
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="10"/><line x1="12" y1="16" x2="12" y2="12"/><line x1="12" y1="8" x2="12.01" y2="8"/></svg>
                How To
                <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" style={{ transform: showHowTo ? 'rotate(180deg)' : 'none', transition: 'transform 200ms' }}><polyline points="6,9 12,15 18,9"/></svg>
              </button>
              {showHowTo && (
                <ol className="reveal" style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  {instructions.map((step, i) => (
                    <li key={i} style={{ display: 'flex', gap: 10 }}>
                      <span style={{ flexShrink: 0, width: 22, height: 22, borderRadius: '50%', background: '#0F6E56', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 11, fontWeight: 700, color: '#fff' }}>{i + 1}</span>
                      <p style={{ color: '#A3A199', fontSize: 13, lineHeight: 1.5, margin: 0 }}>{step}</p>
                    </li>
                  ))}
                </ol>
              )}
            </>
          ) : (
            <p style={{ color: '#8A8880', fontSize: 13, paddingTop: 8 }}>No instructions available.</p>
          )}
        </div>
    </Sheet>
  )
}
