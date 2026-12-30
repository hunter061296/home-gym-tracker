// Small shared pieces for sheets and forms.
export const inputStyle = {
  width: '100%', padding: '11px 14px', borderRadius: 10, background: '#0F0F0E', border: '1px solid #2A2A28',
  color: '#F0EEE8', fontSize: 15, outline: 'none', boxSizing: 'border-box', fontFamily: 'inherit',
}

export function Sheet({ title, sub, onClose, children }) {
  return (
    <div onClick={onClose} style={{ position: 'fixed', inset: 0, zIndex: 80, display: 'flex', alignItems: 'flex-end', justifyContent: 'center', background: 'rgba(0,0,0,0.75)' }}>
      <div role="dialog" aria-label={title} onClick={e => e.stopPropagation()} style={{ width: '100%', maxWidth: 480, maxHeight: '90dvh', overflowY: 'auto', background: '#1C1C1A', borderRadius: '16px 16px 0 0', border: '1px solid #2A2A28', padding: '18px 16px 32px', boxSizing: 'border-box' }}>
        <div style={{ display: 'flex', alignItems: 'flex-start', gap: 12, marginBottom: 16 }}>
          <div style={{ flex: 1 }}>
            <h2 style={{ color: '#F0EEE8', fontSize: 18, fontWeight: 700, margin: 0 }}>{title}</h2>
            {sub && <p style={{ color: '#888780', fontSize: 13, margin: '4px 0 0', lineHeight: 1.4 }}>{sub}</p>}
          </div>
          <button onClick={onClose} aria-label="Close" style={{ width: 36, height: 36, borderRadius: '50%', background: '#2A2A28', border: 'none', color: '#888780', fontSize: 20, cursor: 'pointer', flexShrink: 0 }}>×</button>
        </div>
        {children}
      </div>
    </div>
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
      style={{ flexShrink: 0, padding: '7px 13px', borderRadius: 20, border: `1px solid ${active ? '#0F6E56' : '#2A2A28'}`, background: active ? '#0F6E56' : '#0F0F0E', color: active ? '#fff' : '#888780', fontSize: 13, fontWeight: 500, cursor: 'pointer', minHeight: 36 }}
    >
      {children}
    </button>
  )
}

export function FieldLabel({ children }) {
  return <p style={{ color: '#888780', fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', margin: '16px 0 8px' }}>{children}</p>
}

// Single-choice row with a title and an explanation.
export function Choice({ active, title, detail, onClick }) {
  return (
    <button onClick={onClick} aria-pressed={!!active} style={{ width: '100%', textAlign: 'left', padding: '12px 14px', marginBottom: 8, borderRadius: 12, border: `1px solid ${active ? '#0F6E56' : '#2A2A28'}`, background: active ? 'rgba(15,110,86,0.2)' : '#0F0F0E', cursor: 'pointer' }}>
      <p style={{ color: active ? '#34d399' : '#F0EEE8', fontSize: 14, fontWeight: 600, margin: 0 }}>{title}</p>
      {detail && <p style={{ color: '#888780', fontSize: 13, margin: '3px 0 0', lineHeight: 1.4 }}>{detail}</p>}
    </button>
  )
}
