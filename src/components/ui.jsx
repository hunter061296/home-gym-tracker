import { useCallback, useEffect, useRef } from 'react'
import { createPortal } from 'react-dom'
import { registerOverlay } from '../utils/overlays'

// Small shared pieces for sheets and forms.
export const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, background: '#0F0F0E', border: '1px solid #2A2A28',
  color: '#F0EEE8', fontSize: 15, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
}

const SHEET_MS = 200

// Shared behaviour of pop-ups: page behind locked, back button and Escape close it,
// and `close` plays the closing animation first.
function useOverlay(onClose) {
  const panel = useRef(null)
  const backdrop = useRef(null)
  const latest = useRef(onClose)
  latest.current = onClose
  const closing = useRef(null)

  const close = useCallback(() => {
    if (closing.current) return
    const sheet = panel.current.classList.contains('sheet')
    Object.assign(panel.current.style, { animation: 'none', transition: `transform ${SHEET_MS}ms ease-in`, transform: sheet ? 'translateY(100%)' : 'scale(0.96)' })
    Object.assign(backdrop.current.style, { animation: 'none', opacity: 0, pointerEvents: 'none' })
    closing.current = setTimeout(() => latest.current(), SHEET_MS)
  }, [])

  useEffect(() => {
    const release = registerOverlay(close)
    return () => { release(); clearTimeout(closing.current) }
  }, [close])

  return { panel, backdrop, close }
}

// Drag the top of a sheet down to close it.
function useDragToClose(panel, close) {
  const start = useRef(null)
  const end = (e) => {
    if (!start.current) return
    const dy = e.clientY - start.current.y
    const speed = dy / Math.max(1, e.timeStamp - start.current.t)
    start.current = null
    if (e.type === 'pointerup' && (dy > 110 || (dy > 30 && speed > 0.5))) return close()
    Object.assign(panel.current.style, { transition: 'transform 200ms ease-out', transform: '' })
  }
  return {
    onPointerDown: (e) => {
      if (e.target.closest('button, input, a')) return
      start.current = { y: e.clientY, t: e.timeStamp }
      e.currentTarget.setPointerCapture(e.pointerId)
    },
    onPointerMove: (e) => {
      if (!start.current) return
      Object.assign(panel.current.style, { animation: 'none', transition: 'none', transform: `translateY(${Math.max(0, e.clientY - start.current.y)}px)` })
    },
    onPointerUp: end,
    onPointerCancel: end,
  }
}

// Panel that slides up from the bottom. The title stays put while the content scrolls.
// `action` sits beside the close button, `toolbar` under the title, `tall` keeps a fixed height.
export function Sheet({ title, sub, label, action, toolbar, tall, dim = 0.75, bodyRef, onClose, children }) {
  const { panel, backdrop, close } = useOverlay(onClose)
  const drag = useDragToClose(panel, close)

  return createPortal(
    <div ref={backdrop} className="backdrop" onClick={e => e.target === e.currentTarget && close()} style={{ alignItems: 'flex-end', background: `rgba(0,0,0,${dim})` }}>
      <div ref={panel} className="sheet" role="dialog" aria-modal="true" aria-label={label || title} style={{ width: '100%', maxWidth: 480, height: tall ? '92dvh' : undefined, maxHeight: '92dvh', display: 'flex', flexDirection: 'column', background: '#1C1C1A', borderRadius: '20px 20px 0 0', border: '1px solid #2A2A28', borderBottom: 'none', boxShadow: '0 -8px 32px rgba(0,0,0,0.4)' }}>
        <div {...drag} style={{ flexShrink: 0, padding: '10px 16px 12px', touchAction: 'none' }}>
          <div style={{ width: 36, height: 4, borderRadius: 4, background: '#4A4A46', margin: '0 auto 12px' }} />
          {title && (
            <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12 }}>
              <div style={{ flex: 1, minWidth: 0 }}>
                <h2 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
                {sub && <p style={{ color: '#A3A199', fontSize: 13, margin: '4px 0 0', lineHeight: 1.4 }}>{sub}</p>}
              </div>
              {action}
              <button onClick={close} aria-label="Close" style={{ width: 40, height: 40, margin: '-4px -4px 0 0', borderRadius: '50%', background: '#2A2A28', border: 'none', color: '#A3A199', fontSize: 20, cursor: 'pointer', flexShrink: 0 }}>×</button>
            </div>
          )}
        </div>
        {toolbar && <div style={{ flexShrink: 0, padding: '0 16px' }}>{toolbar}</div>}
        <div ref={bodyRef} className="scroll-area" style={{ flex: '1 1 auto', minHeight: 0, padding: '4px 16px calc(28px + env(safe-area-inset-bottom))' }}>
          {children}
        </div>
      </div>
    </div>,
    document.body,
  )
}

// Small centred box for a question or a short form.
export function Dialog({ title, body, onClose, children }) {
  const { panel, backdrop, close } = useOverlay(onClose)
  return createPortal(
    <div ref={backdrop} className="backdrop" onClick={e => e.target === e.currentTarget && close()} style={{ alignItems: 'center', background: 'rgba(0,0,0,0.75)', padding: '0 20px' }}>
      <div ref={panel} className="dialog scroll-area" role="dialog" aria-modal="true" aria-label={title} style={{ width: '100%', maxWidth: 380, maxHeight: '90dvh', background: '#1C1C1A', borderRadius: 18, padding: 24, border: '1px solid #2A2A28', boxShadow: '0 16px 48px rgba(0,0,0,0.5)' }}>
        <h3 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, marginBottom: 8 }}>{title}</h3>
        {body && <p style={{ color: '#A3A199', fontSize: 14, lineHeight: 1.5, marginBottom: 20 }}>{body}</p>}
        {children}
      </div>
    </div>,
    document.body,
  )
}

export function ConfirmDialog({ title, body, confirmLabel, onConfirm, onClose }) {
  return (
    <Dialog title={title} body={body} onClose={onClose}>
      <div style={{ display: 'flex', gap: 10 }}>
        <Btn onClick={onClose}>Cancel</Btn>
        <Btn onClick={onConfirm} style={{ background: '#DC2626', color: '#fff' }}>{confirmLabel}</Btn>
      </div>
    </Dialog>
  )
}

const BTN = {
  primary: { background: '#0F6E56', color: '#fff' },
  secondary: { background: '#2A2A28', color: '#F0EEE8' },
  danger: { background: 'rgba(220,38,38,0.12)', color: '#f87171' },
}

export function Btn({ kind = 'secondary', style, ...props }) {
  return (
    <button
      {...props}
      style={{ width: '100%', padding: '12px 14px', borderRadius: 10, border: 'none', fontSize: 15, fontWeight: 600, minHeight: 44, cursor: props.disabled ? 'default' : 'pointer', opacity: props.disabled ? 0.45 : 1, ...BTN[kind], ...style }}
    />
  )
}

export function Chip({ active, children, ...props }) {
  return (
    <button
      {...props}
      aria-pressed={!!active}
      style={{ flexShrink: 0, padding: '7px 13px', borderRadius: 20, border: `1px solid ${active ? '#0F6E56' : '#2A2A28'}`, background: active ? '#0F6E56' : '#0F0F0E', color: active ? '#fff' : '#A3A199', fontSize: 13, fontWeight: 500, cursor: 'pointer', minHeight: 36 }}
    >
      {children}
    </button>
  )
}

export function FieldLabel({ children }) {
  return <p style={{ color: '#A3A199', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '16px 0 8px' }}>{children}</p>
}

// Single-choice row with a title and an explanation.
export function Choice({ active, title, detail, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={!!active} style={{ width: '100%', textAlign: 'left', padding: '12px 14px', marginBottom: 8, borderRadius: 12, border: `1px solid ${active ? '#0F6E56' : '#2A2A28'}`, background: active ? 'rgba(15,110,86,0.2)' : '#0F0F0E', cursor: 'pointer' }}>
      <p style={{ color: active ? '#34d399' : '#F0EEE8', fontSize: 14, fontWeight: 600, margin: 0 }}>{title}</p>
      {detail && <p style={{ color: '#A3A199', fontSize: 13, margin: '3px 0 0', lineHeight: 1.4 }}>{detail}</p>}
    </button>
  )
}
