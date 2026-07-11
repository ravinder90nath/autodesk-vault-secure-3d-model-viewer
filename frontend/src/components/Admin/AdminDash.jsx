import { useState, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import UploadModal from './UploadModal'

const FMT_COL = { obj:'#00d2be', stl:'#8b5cf6', f3d:'#0696d7', dwg:'#ef4444', rvt:'#f59e0b', zip:'#22c55e' }

export default function AdminDash({ onView }) {
  const [models,  setModels]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)   // null | 'upload' | model-object (edit)
  const [confirm, setConfirm] = useState(null)   // id to delete
  const [toast,   setToast]   = useState(null)

  useEffect(() => { fetchModels() }, [])

  async function fetchModels() {
    setLoading(true); setError('')
    try {
      const d = await modelsApi.getAll()
      setModels(Array.isArray(d?.models) ? d.models : [])
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const toast$ = (msg, type = 'ok') => { setToast({ msg, type }); setTimeout(() => setToast(null), 3200) }

  const handleSaved = () => {
    setModal(null)
    fetchModels()
    toast$(typeof modal === 'object' && modal !== null ? 'Model updated ✓' : 'Model uploaded ✓')
  }

  const handleDelete = async () => {
    try { await modelsApi.delete(confirm); setConfirm(null); fetchModels(); toast$('Model deleted', 'warn') }
    catch (e) { toast$(e.message, 'err') }
  }

  const fc = f => models.filter(m => m.file_format === f).length
  const rows = models.filter(m =>
    !search ||
    (m.name||'').toLowerCase().includes(search.toLowerCase()) ||
    (m.category||'').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: '28px 28px', position: 'relative' }}>

      {/* Header */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, fontWeight: 700, letterSpacing: '.1em', marginBottom: 6 }}>MODEL LIBRARY</h1>
          <p style={{ fontSize: 12, color: '#2d5070' }}>Admin panel · {models.length} model{models.length !== 1 ? 's' : ''} indexed</p>
        </div>
        <button onClick={() => setModal('upload')} style={btnPri}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Upload Model
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, marginBottom: 28 }}>
        {[
          ['Total',   models.length,               '#0696d7'],
          ['OBJ',     fc('obj'),                   '#00d2be'],
          ['STL',     fc('stl'),                   '#8b5cf6'],
          ['F3D',     fc('f3d'),                   '#0696d7'],
          ['DWG/RVT', fc('dwg')+fc('rvt'),         '#ef4444'],
          ['ZIP',     fc('zip'),                   '#22c55e'],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: '#101e30', border: '1px solid #1e3550', borderRadius: 9, padding: '14px 16px' }}>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, color: c, marginBottom: 4, lineHeight: 1 }}>{v}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: '#2d5070', letterSpacing: '.1em' }}>{l}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom: 16, position: 'relative', maxWidth: 380 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search models or category…"
          style={{ width: '100%', background: '#152438', border: '1px solid #1e3550', borderRadius: 8, color: '#ddeeff', padding: '9px 14px 9px 36px', fontSize: 13, outline: 'none' }}
          onFocus={e => e.target.style.borderColor = '#0696d7'}
          onBlur={e  => e.target.style.borderColor = '#1e3550'}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: '#2d5070', fontSize: 15, pointerEvents: 'none' }}>⌕</span>
      </div>

      {/* Error */}
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, color: '#ef4444', fontSize: 13, marginBottom: 16 }}>
          ⚠ {error} — <button onClick={fetchModels} style={{ background: 'none', border: 'none', color: '#0696d7', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* Table */}
      <div style={{ background: '#101e30', border: '1px solid #1e3550', borderRadius: 11, overflow: 'hidden' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 200px', padding: '11px 20px', background: '#152438', borderBottom: '1px solid #1e3550', gap: 8 }}>
          {['MODEL','FORMAT','CATEGORY','SIZE','DATE','ACTIONS'].map(h => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: '#2d5070', letterSpacing: '.1em' }}>{h}</span>
          ))}
        </div>

        {/* Skeleton */}
        {loading && [...Array(4)].map((_, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 200px', padding: '14px 20px', borderBottom: '1px solid #1e3550', gap: 8, alignItems: 'center' }}>
            {[200,60,100,50,80,170].map((w, j) => (
              <div key={j} style={{ height: 14, width: w, background: '#1c2f48', borderRadius: 4, animation: 'pulse 1.4s infinite' }} />
            ))}
          </div>
        ))}

        {/* Empty */}
        {!loading && rows.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: '#2d5070', fontSize: 13 }}>
            {search ? 'No models match your search.' : 'No models yet — click "Upload Model" to get started.'}
          </div>
        )}

        {/* Rows */}
        {!loading && rows.map((m, i) => {
          const fmt    = (m.file_format || 'obj').toLowerCase()
          const fmtCol = FMT_COL[fmt] || '#0696d7'
          return (
            <div
              key={m.id}
              style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 200px', padding: '14px 20px', borderBottom: i < rows.length - 1 ? '1px solid #1e3550' : 'none', alignItems: 'center', gap: 8, transition: 'background .14s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(6,150,215,.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div style={{ width: 36, height: 36, borderRadius: 8, background: `${fmtCol}18`, border: `1px solid ${fmtCol}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16, color: fmtCol }}>⬡</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: '#ddeeff', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: '#2d5070', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.description || '—'}</div>
                </div>
              </div>

              <div>
                <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${fmtCol}55`, color: fmtCol, background: `${fmtCol}14` }}>{fmt}</span>
              </div>

              <div style={{ fontSize: 12, color: '#6b9ec4', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.category || '—'}</div>
              <div style={{ fontSize: 12, color: '#6b9ec4' }}>{m.file_size || '—'}</div>
              <div style={{ fontSize: 11, color: '#2d5070' }}>{m.created_at ? new Date(m.created_at).toLocaleDateString() : '—'}</div>

              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => onView(m)}     style={rowBtn('#0696d7')}>View</button>
                <button onClick={() => setModal(m)}   style={rowBtn('#8b5cf6')}>Edit</button>
                <button onClick={() => setConfirm(m.id)} style={rowBtn('#ef4444')}>Del</button>
              </div>
            </div>
          )
        })}
      </div>

      {/* Upload / Edit modal */}
      {modal && (
        <UploadModal
          model={modal === 'upload' ? null : modal}
          onClose={() => setModal(null)}
          onSuccess={handleSaved}
        />
      )}

      {/* Confirm delete */}
      {confirm && (
        <div
          onClick={() => setConfirm(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, backdropFilter: 'blur(4px)' }}
        >
          <div onClick={e => e.stopPropagation()} style={{ background: '#101e30', border: '1px solid #1e3550', borderRadius: 12, padding: 28, maxWidth: 380, width: '90%', animation: 'fadeUp .22s ease', boxShadow: '0 20px 50px rgba(0,0,0,.6)' }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10, color: '#ddeeff' }}>Delete this model?</div>
            <p style={{ fontSize: 12, color: '#2d5070', marginBottom: 22, lineHeight: 1.65 }}>
              This permanently removes the model record and the uploaded file from the server. Cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirm(null)} style={{ padding: '8px 18px', background: 'transparent', border: '1px solid #284d70', color: '#6b9ec4', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>Cancel</button>
              <button onClick={handleDelete} style={{ padding: '8px 18px', background: 'rgba(239,68,68,.1)', border: '1px solid rgba(239,68,68,.32)', color: '#ef4444', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1002,
          padding: '13px 20px',
          background: toast.type === 'ok' ? 'rgba(34,197,94,.1)' : toast.type === 'warn' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)',
          border: `1px solid ${toast.type === 'ok' ? 'rgba(34,197,94,.3)' : toast.type === 'warn' ? 'rgba(245,158,11,.3)' : 'rgba(239,68,68,.3)'}`,
          borderRadius: 9,
          color: toast.type === 'ok' ? '#22c55e' : toast.type === 'warn' ? '#f59e0b' : '#ef4444',
          fontSize: 13, fontWeight: 500, animation: 'fadeUp .3s ease',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          {toast.type === 'ok' ? '✓' : '⚠'} {toast.msg}
        </div>
      )}
    </div>
  )
}

const btnPri = { display:'inline-flex', alignItems:'center', gap:8, background:'#0696d7', color:'#fff', border:'none', borderRadius:8, padding:'10px 22px', fontSize:13, fontWeight:600, cursor:'pointer' }
const rowBtn = col => ({ padding:'5px 12px', background:`${col}12`, border:`1px solid ${col}40`, color:col, borderRadius:6, fontSize:11, fontWeight:500, cursor:'pointer', transition:'background .15s' })
