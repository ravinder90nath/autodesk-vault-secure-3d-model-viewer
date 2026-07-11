import { useState } from 'react'
import ThreeCanvas from '../Three/ThreeCanvas'
import { getCategoryColor } from '../../utils/categories'

const FMT_COLORS = { obj: '#00d2be', stl: '#8b5cf6', rvt: '#f59e0b', dwg: '#ef4444', fbx: '#0696d7' }

export default function ModelCard({ model, idx, onClick }) {
  const [hov, setHov] = useState(false)
  const col = getCategoryColor(model.category)
  const fmt = model.file_format

  return (
    <div
      onClick={onClick}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        background: 'var(--bg2)', border: `1px solid ${hov ? col : 'var(--bd)'}`,
        borderRadius: 12, overflow: 'hidden', cursor: 'pointer',
        transition: 'border-color .22s, transform .22s, box-shadow .22s',
        transform: hov ? 'translateY(-5px)' : 'none',
        boxShadow: hov ? `0 20px 44px ${col}22` : '0 2px 10px rgba(0,0,0,.35)',
        animation: 'fadeUp .4s ease both',
        animationDelay: `${idx * .05}s`,
      }}
    >
      {/* 3D mini-preview */}
      <div style={{
        height: 162, position: 'relative', overflow: 'hidden',
        background: `radial-gradient(circle at 50% 65%, ${col}22 0%, var(--bg0) 68%)`,
      }}>
        <ThreeCanvas color={col} format={fmt} />

        {/* Format badge */}
        <div style={{ position: 'absolute', top: 10, left: 10 }}>
          <span style={{
            display: 'inline-block', padding: '2px 9px', borderRadius: 4,
            fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
            border: `1px solid ${(FMT_COLORS[fmt] || '#0696d7') + '55'}`,
            color: FMT_COLORS[fmt] || '#0696d7',
            background: (FMT_COLORS[fmt] || '#0696d7') + '14',
          }}>{fmt}</span>
        </div>

        {/* Hover CTA */}
        {hov && (
          <div style={{
            position: 'absolute', inset: 0,
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            background: `${col}0f`, animation: 'fadeUp .15s ease',
          }}>
            <div style={{
              padding: '9px 20px', background: `${col}2a`,
              border: `1px solid ${col}66`, borderRadius: 24,
              fontSize: 12, fontWeight: 600, color: col, letterSpacing: '.05em',
            }}>
              ▶ Open in Autodesk Viewer
            </div>
          </div>
        )}
      </div>

      {/* Info */}
      <div style={{ padding: '15px 17px' }}>
        <div style={{ fontSize: 14, fontWeight: 600, color: 'var(--t1)', marginBottom: 5, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
          {model.name}
        </div>
        <p style={{ fontSize: 11, color: 'var(--t3)', lineHeight: 1.65, height: 36, overflow: 'hidden', marginBottom: 12 }}>
          {model.description || 'No description provided'}
        </p>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ fontSize: 11, fontWeight: 600, color: col, background: `${col}16`, padding: '3px 10px', borderRadius: 5 }}>
            {model.category}
          </span>
          <span style={{ fontSize: 10, color: 'var(--t3)' }}>
            {model.created_at ? new Date(model.created_at).toLocaleDateString() : '—'}
          </span>
        </div>
      </div>
    </div>
  )
}
