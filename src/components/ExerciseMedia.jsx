import { useState } from 'react'
import { EXERCISE_SVGS } from './ExerciseSVGs'
import { getGifUrl, getYuhonaImages } from '../data/exerciseImages'

// Demonstration of an exercise: local GIF > two-frame photos > drawing > placeholder.
export default function ExerciseMedia({ exercise, height }) {
  const gif = getGifUrl(exercise)
  const urls = gif ? [gif] : (getYuhonaImages(exercise) || []).slice(0, 2)
  const Drawing = !urls.length && exercise.svgKey ? EXERCISE_SVGS[exercise.svgKey] : null

  return (
    <div style={{ height, background: '#111', overflow: 'hidden', position: 'relative' }}>
      {urls.length ? <Frames key={urls[0]} urls={urls} name={exercise.name} />
        : Drawing ? <div style={{ height: '100%', padding: 8 }}><Drawing /></div>
        : <Placeholder />}
    </div>
  )
}

function Frames({ urls, name }) {
  const [loaded, setLoaded] = useState([])
  const [failed, setFailed] = useState(false)
  if (failed) return <Placeholder name={name} />

  // Flip between the photos only once both are here, otherwise it blinks to black
  const flipping = urls.length > 1 && urls.every(u => loaded.includes(u))
  return (
    <>
      {!loaded.includes(urls[0]) && <div className="skeleton" />}
      {urls.map((url, i) => (
        <img
          key={url}
          src={url}
          alt={i ? '' : name}
          loading="lazy"
          decoding="async"
          onLoad={() => setLoaded(l => [...l, url])}
          onError={() => { if (i === 0) setFailed(true) }}
          style={{
            position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'contain', transition: 'opacity 300ms',
            opacity: i === 0 && loaded.includes(url) ? 1 : 0,
            animation: flipping ? `exImg${i} 1.6s steps(1) infinite` : 'none',
          }}
        />
      ))}
    </>
  )
}

function Placeholder({ name }) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
      <span style={{ fontSize: 36 }}>🏋️</span>
      {name && <span style={{ color: '#8A8880', fontSize: 12 }}>{name}</span>}
    </div>
  )
}
