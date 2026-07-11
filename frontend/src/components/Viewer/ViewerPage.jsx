import AutodeskViewer from './AutodeskViewer'

const FMT_COLORS = {
  obj: '#00d2be', stl: '#8b5cf6',
  f3d: '#0696d7', dwg: '#ef4444',
  rvt: '#f59e0b', zip: '#22c55e',
}

export default function ViewerPage({ model, onBack }) {
  if (!model) return null

  const fmt = model.file_format?.toLowerCase() || 'obj'
  const col = FMT_COLORS[fmt] || '#0696d7'
  const isCloudFormat = ['f3d', 'dwg', 'rvt', 'zip', 'nwd', 'ifc', 'fbx'].includes(fmt)

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 58px)' }}>

      {/* ── Topbar ── */}
      <div style={{
        background: 'var(--bg0)', borderBottom: '1px solid var(--bd)',
        height: 50, padding: '0 20px', flexShrink: 0,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={onBack} style={ghostBtn}>← Back to Gallery</button>
          <div style={{ width: 1, height: 20, background: 'var(--bd)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: col, boxShadow: `0 0 8px ${col}` }} />
            <span style={{ fontSize: 15, fontWeight: 600, color: 'var(--t1)' }}>{model.name}</span>
            <span style={fmtBadge(col)}>{fmt?.toUpperCase()}</span>
            {isCloudFormat && (
              <span style={{ fontSize: 10, color: 'var(--warn)', background: 'rgba(245,158,11,.1)', border: '1px solid rgba(245,158,11,.3)', borderRadius: 4, padding: '2px 8px' }}>
                APS Cloud
              </span>
            )}
          </div>
        </div>
        <span style={{ fontSize: 11, color: 'var(--t3)' }}>
          {isCloudFormat
            ? 'Autodesk APS Viewer — full toolbar with orbit, measure, section'
            : 'Left drag: Orbit · Right drag: Pan · Scroll: Zoom'}
        </span>
      </div>

      {/* ── Viewer + sidebar ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* 3D Canvas */}
        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <AutodeskViewer
            fileUrl={model.file_url}
            fileFormat={fmt}
            modelName={model.name}
            urn={model.urn}
            accessToken={model.access_token}
          />
        </div>

        {/* Info sidebar */}
        <aside style={{
          width: 240, background: 'var(--bg1)', borderLeft: '1px solid var(--bd)',
          display: 'flex', flexDirection: 'column', overflowY: 'auto', flexShrink: 0,
        }}>
          {/* Brand */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--bd)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 34, height: 34, background: 'var(--aps)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <path d="M8.5 1.5L15 5.2V11.8L8.5 15.5L2 11.8V5.2Z" stroke="white" strokeWidth="1.2" fill="none"/>
                <circle cx="8.5" cy="8.5" r="2.2" fill="white"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--aps)', letterSpacing: '.1em' }}>AUTODESK VAULT</div>
              <div style={{ fontSize: 10, color: 'var(--t3)', marginTop: 2 }}>3D Model Viewer</div>
            </div>
          </div>

          {/* Model metadata */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--bd)' }}>
            <p style={sHead}>MODEL INFO</p>
            {[
              ['Name',     model.name],
              ['Format',   fmt?.toUpperCase()],
              ['Category', model.category],
              ['Size',     model.file_size || '—'],
              ['Uploaded', model.created_at ? new Date(model.created_at).toLocaleDateString() : '—'],
              ['Author',   model.author_name || '—'],
            ].map(([k, v]) => (
              <div key={k} style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 10 }}>
                <span style={{ fontSize: 11, color: 'var(--t3)', flexShrink: 0 }}>{k}</span>
                <span style={{ fontSize: 11, color: k === 'Format' ? 'var(--teal)' : 'var(--t2)', textAlign: 'right', wordBreak: 'break-all' }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          {model.description && (
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--bd)' }}>
              <p style={sHead}>DESCRIPTION</p>
              <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.75 }}>{model.description}</p>
            </div>
          )}

          {/* Format guide */}
          <div style={{ padding: '18px 20px' }}>
            <p style={sHead}>FORMAT GUIDE</p>

            <div style={{ marginBottom: 10 }}>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--green)', marginBottom: 8 }}>
                ✅ Local render (instant)
              </div>
              {[['OBJ', '#00d2be'], ['STL', '#8b5cf6']].map(([f, c]) => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ display: 'inline-block', padding: '1px 7px', borderRadius: 3, fontSize: 10, fontWeight: 700, border: `1px solid ${c}55`, color: c, background: `${c}14` }}>{f}</span>
                  <span style={{ fontSize: 11, color: 'var(--t3)' }}>Three.js renderer</span>
                </div>
              ))}
            </div>

            <div>
              <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--warn)', marginBottom: 8 }}>
                ⚡ APS Cloud (needs credentials)
              </div>
              {[['F3D', '#0696d7'], ['DWG', '#ef4444'], ['RVT', '#f59e0b'], ['ZIP', '#22c55e']].map(([f, c]) => (
                <div key={f} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <span style={{ display: 'inline-block', padding: '1px 7px', borderRadius: 3, fontSize: 10, fontWeight: 700, border: `1px solid ${c}55`, color: c, background: `${c}14` }}>{f}</span>
                  <span style={{ fontSize: 11, color: 'var(--t3)' }}>GuiViewer3D</span>
                </div>
              ))}
              <p style={{ fontSize: 10, color: 'var(--t3)', lineHeight: 1.65, marginTop: 8 }}>
                Add <code style={{ color: '#00d2be', fontSize: 9 }}>APS_CLIENT_ID</code> &amp;{' '}
                <code style={{ color: '#00d2be', fontSize: 9 }}>APS_CLIENT_SECRET</code> to backend .env
              </p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

const ghostBtn = {
  background: 'transparent', border: '1px solid var(--bd2)',
  color: 'var(--t2)', padding: '6px 14px', borderRadius: 7,
  fontSize: 12, fontWeight: 500, cursor: 'pointer',
}
const sHead = { fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.1em', marginBottom: 14 }
const fmtBadge = col => ({
  display: 'inline-block', padding: '2px 9px', borderRadius: 4,
  fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
  border: `1px solid ${col}55`, color: col, background: `${col}14`,
})
