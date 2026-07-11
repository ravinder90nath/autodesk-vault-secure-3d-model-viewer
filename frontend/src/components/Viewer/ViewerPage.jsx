import AutodeskViewer from './AutodeskViewer'

export default function ViewerPage({ model, onBack }) {
  const col = '#0696d7'

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: 'calc(100vh - 58px)' }}>

      {/* ── Topbar ── */}
      <div style={{
        background: 'var(--bg0)', borderBottom: '1px solid var(--bd)',
        height: 50, padding: '0 20px',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexShrink: 0,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
          <button onClick={onBack} style={ghostBtn}>← Back to Gallery</button>
          <div style={{ width: 1, height: 20, background: 'var(--bd)' }} />
          <div style={{ display: 'flex', alignItems: 'center', gap: 9 }}>
            <div style={{ width: 9, height: 9, borderRadius: '50%', background: col, boxShadow: `0 0 8px ${col}` }} />
            <span style={{ fontSize: 15, fontWeight: 600 }}>{model.name}</span>
            <span style={fmtBadge(model.file_format)}>{model.file_format?.toUpperCase()}</span>
          </div>
        </div>
        <span style={{ fontSize: 11, color: 'var(--t3)' }}>
          Orbit · Pan · Zoom · Measure · Section — full Autodesk toolbar
        </span>
      </div>

      {/* ── Viewer + sidebar ── */}
      <div style={{ display: 'flex', flex: 1, overflow: 'hidden' }}>

        {/* 3D canvas — APS Viewer fills this */}
        <div style={{ flex: 1, position: 'relative' }}>
          <AutodeskViewer fileUrl={model.file_url} modelName={model.name} />
        </div>

        {/* Info sidebar */}
        <aside style={{
          width: 240, background: 'var(--bg1)', borderLeft: '1px solid var(--bd)',
          display: 'flex', flexDirection: 'column', overflowY: 'auto', flexShrink: 0,
        }}>
          {/* APS branding */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--bd)', display: 'flex', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 34, height: 34, background: 'var(--aps)', borderRadius: 7, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <path d="M8.5 1.5L15 5.2V11.8L8.5 15.5L2 11.8V5.2Z" stroke="white" strokeWidth="1.2" fill="none" />
                <circle cx="8.5" cy="8.5" r="2.2" fill="white" />
              </svg>
            </div>
            <div>
              <div style={{ fontSize: 11, fontWeight: 700, color: 'var(--aps)', letterSpacing: '.1em' }}>AUTODESK APS</div>
              <div style={{ fontSize: 10, color: 'var(--t3)', marginTop: 2 }}>Platform Services Viewer</div>
            </div>
          </div>

          {/* Metadata */}
          <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--bd)' }}>
            <p style={sectionTitle}>MODEL INFO</p>
            {[
              ['Name',      model.name],
              ['Format',    model.file_format?.toUpperCase()],
              ['Category',  model.category],
              ['File Size', model.file_size || '—'],
              ['Uploaded',  model.created_at ? new Date(model.created_at).toLocaleDateString() : '—'],
              ['Author',    model.author_name || '—'],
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
              <p style={sectionTitle}>DESCRIPTION</p>
              <p style={{ fontSize: 12, color: 'var(--t2)', lineHeight: 1.75 }}>{model.description}</p>
            </div>
          )}

          {/* Format info */}
          <div style={{ padding: '18px 20px' }}>
            <p style={sectionTitle}>SUPPORTED FORMATS</p>
            <div style={{ padding: '12px', background: 'var(--bg2)', borderRadius: 8, border: '1px solid var(--bd)' }}>
              <p style={{ fontSize: 11, color: 'var(--green)', fontWeight: 600, marginBottom: 8 }}>✅ Local render (no auth)</p>
              <p style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 4 }}>• <strong style={{ color: 'var(--teal)' }}>OBJ</strong> — Wavefront 3D Object</p>
              <p style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 12 }}>• <strong style={{ color: 'var(--purple)' }}>STL</strong> — ASCII Stereolithography</p>
              <p style={{ fontSize: 11, color: 'var(--warn)', fontWeight: 600, marginBottom: 8 }}>⚠ Needs APS Cloud API</p>
              <p style={{ fontSize: 10, color: 'var(--t3)', lineHeight: 1.65 }}>RVT · DWG · FBX · IFC · NWD require Model Derivative translation pipeline.</p>
            </div>
          </div>
        </aside>
      </div>
    </div>
  )
}

/* ── Mini style helpers ── */
const ghostBtn = {
  background: 'transparent', border: '1px solid var(--bd2)',
  color: 'var(--t2)', padding: '6px 14px', borderRadius: 7,
  fontSize: 12, fontWeight: 500, cursor: 'pointer',
  transition: 'all .18s',
}
const sectionTitle = {
  fontSize: 10, fontWeight: 700, color: 'var(--t3)',
  letterSpacing: '.1em', marginBottom: 14,
}
function fmtBadge(fmt) {
  const map = { obj: '#00d2be', stl: '#8b5cf6', rvt: '#f59e0b', dwg: '#ef4444', fbx: '#0696d7' }
  const c = map[fmt] || '#0696d7'
  return {
    display: 'inline-block', padding: '2px 9px', borderRadius: 4,
    fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
    border: `1px solid ${c}55`, color: c, background: `${c}14`,
  }
}
