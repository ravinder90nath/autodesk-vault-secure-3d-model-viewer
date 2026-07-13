import { useState, Component } from 'react'
import ThreeCanvas from '../Three/ThreeCanvas'
import { getCategoryColor } from '../../utils/categories'

const FMT_COLORS = {
  obj: '#00d2be', stl: '#8b5cf6',
  f3d: '#0696d7', dwg: '#ef4444',
  rvt: '#f59e0b', zip: '#22c55e',
}

class SafeCard extends Component {
  constructor(props) { super(props); this.state = { crashed: false } }
  static getDerivedStateFromError() { return { crashed: true } }
  render() {
    if (this.state.crashed) {
      return (
        <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'var(--bg3)', fontSize: 30, color: this.props.color || 'var(--aps)', opacity: 0.4 }}>⬡</div>
      )
    }
    return this.props.children
  }
}

export default function ModelCard({ model, idx = 0, onClick }) {
  const [hov, setHov] = useState(false)
  if (!model) return null

  const name     = model.name        || 'Unnamed Model'
  const desc     = model.description || 'No description'
  const category = model.category    || 'General'
  const fmt      = (model.file_format || 'obj').toLowerCase()
  const date     = model.created_at ? new Date(model.created_at).toLocaleDateString() : '—'
  const col      = getCategoryColor(category)
  const fmtCol   = FMT_COLORS[fmt] || '#0696d7'
  const fileUrl  = model.file_url || null

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'var(--card-bg)',
        border: `1px solid ${hov ? col : 'var(--bd)'}`,
        borderRadius: 'var(--r)', overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color .22s, transform .22s, box-shadow .22s',
        transform: hov ? 'translateY(-5px)' : 'none',
        boxShadow: hov ? `0 20px 44px ${col}22` : 'var(--sh2)',
        animation: 'fadeUp .4s ease both',
        animationDelay: `${Math.min(idx * 0.05, 0.5)}s`,
      }}
    >
      {/* 3D preview */}
      <div className="vault-canvas-wrap" style={{
        height: 170, position: 'relative', overflow: 'hidden',
        background: `radial-gradient(ellipse at 50% 70%, ${col}20 0%, var(--bg0) 68%)`,
      }}>
        <SafeCard color={col}>
          <ThreeCanvas fileUrl={fileUrl} fileFormat={fmt} color={col} />
        </SafeCard>

        <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2 }}>
          <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${fmtCol}60`, color: fmtCol, background: `${fmtCol}1a`, backdropFilter: 'blur(4px)' }}>
            {fmt}
          </span>
        </div>

        {['f3d','dwg','rvt','zip'].includes(fmt) && (
          <div style={{ position: 'absolute', top: 10, right: 10, zIndex: 2 }}>
            <span style={{ display: 'inline-block', padding: '2px 7px', borderRadius: 4, fontSize: 9, fontWeight: 700, border: '1px solid rgba(245,158,11,.4)', color: '#f59e0b', background: 'rgba(245,158,11,.12)' }}>APS</span>
          </div>
        )}

        {hov && (
          <div style={{ position: 'absolute', inset: 0, zIndex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: `${col}12`, animation: 'fadeUp .15s ease' }}>
            <div style={{ padding: '9px 20px', background: `${col}28`, border: `1px solid ${col}70`, borderRadius: 24, fontSize: 12, fontWeight: 600, color: col, letterSpacing: '.05em', backdropFilter: 'blur(4px)' }}>
              ▶  Open in 3D Viewer
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '14px 16px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--t1)', marginBottom: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{name}</div>
        <p style={{ fontSize: 11, color: 'var(--t3)', lineHeight: 1.65, height: 34, overflow: 'hidden', marginBottom: 12 }}>{desc}</p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: col, background: `${col}16`, padding: '3px 10px', borderRadius: 5 }}>{category}</span>
          <span style={{ fontSize: 10, color: 'var(--t3)' }}>{date}</span>
        </div>
      </div>
    </div>
  )
}
