import { useState, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import UploadModal from './UploadModal'

export default function AdminDash({ onView }) {
  const [models,  setModels]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)   // null | 'upload' | model-object (edit)
  const [confirm, setConfirm] = useState(null)   // model id to delete
  const [toast,   setToast]   = useState(null)

  useEffect(() => { fetchModels() }, [])

  async function fetchModels() {
    setLoading(true); setError('')
    try {
      const data = await modelsApi.getAll()
      setModels(data.models)
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const toast$ = (msg, type = 'ok') => {
    setToast({ msg, type })
    setTimeout(() => setToast(null), 3200)
  }

  const handleModalSuccess = () => {
    setModal(null)
    fetchModels()
    toast$(modal && typeof modal === 'object' ? 'Model updated ✓' : 'Model uploaded to vault ✓')
  }

  const handleDelete = async () => {
    if (!confirm) return
    try {
      await modelsApi.delete(confirm)
      setConfirm(null)
      fetchModels()
      toast$('Model deleted', 'warn')
    } catch (e) { toast$(e.message, 'err') }
  }

  const fmtCount = (f) => models.filter(m => m.file_format === f).length
  const rows = models.filter(m =>
    !search ||
    m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.category || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: '28px 28px', position: 'relative' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, fontWeight: 700, letterSpacing: '.1em', marginBottom: 6 }}>
            MODEL LIBRARY
          </h1>
          <p style={{ fontSize: 12, color: 'var(--t3)' }}>
            Admin control panel · {models.length} model{models.length !== 1 ? 's' : ''} indexed
          </p>
        </div>
        <button onClick={() => setModal('upload')} style={primaryBtn}>
          <span style={{ fontSize: 18, lineHeight: 1, marginTop: -1 }}>+</span> Upload Model
        </button>
      </div>

      {/* ── Stats ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 28 }}>
        {[
          ['Total',    models.length,  'var(--aps)'   ],
          ['OBJ',      fmtCount('obj'),'var(--teal)'  ],
          ['STL',      fmtCount('stl'),'var(--purple)'],
          ['APS Files',fmtCount('rvt')+fmtCount('dwg')+fmtCount('fbx'),'var(--green)'],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 10, padding: '18px 20px' }}>
            <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 26, fontWeight: 700, color: c, marginBottom: 5, lineHeight: 1 }}>{v}</div>
            <div style={{ fontSize: 11, fontWeight: 600, color: 'var(--t3)', letterSpacing: '.1em' }}>{l.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* ── Search ── */}
      <div style={{ marginBottom: 16, position: 'relative', maxWidth: 380 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search models or category…"
          style={{ width: '100%', background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 8, color: 'var(--t1)', padding: '9px 14px 9px 36px', fontSize: 13, outline: 'none' }}
          onFocus={e => e.target.style.borderColor = 'var(--aps)'}
          onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
        />
        <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)', fontSize: 15, pointerEvents: 'none' }}>⌕</span>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, color: 'var(--red)', fontSize: 13, marginBottom: 16 }}>
          ⚠ {error} — <button onClick={fetchModels} style={{ background: 'none', border: 'none', color: 'var(--aps)', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 11, overflow: 'hidden' }}>
        {/* Table head */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 190px', padding: '11px 20px', background: 'var(--bg3)', borderBottom: '1px solid var(--bd)', gap: 8 }}>
          {['MODEL', 'FORMAT', 'CATEGORY', 'SIZE', 'DATE', 'ACTIONS'].map(h => (
            <span key={h} style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.1em' }}>{h}</span>
          ))}
        </div>

        {/* Loading skeleton */}
        {loading && Array.from({ length: 4 }).map((_, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 190px', padding: '14px 20px', borderBottom: '1px solid var(--bd)', gap: 8, alignItems: 'center' }}>
            {[200, 60, 100, 50, 80, 160].map((w, j) => (
              <div key={j} style={{ height: 14, width: w, background: 'var(--bg4)', borderRadius: 4, animation: 'pulse 1.4s infinite' }} />
            ))}
          </div>
        ))}

        {/* Empty */}
        {!loading && !error && rows.length === 0 && (
          <div style={{ padding: '48px', textAlign: 'center', color: 'var(--t3)' }}>
            {search ? 'No models match your search.' : 'No models yet — upload your first one!'}
          </div>
        )}

        {/* Rows */}
        {!loading && rows.map((m, i) => (
          <ModelRow
            key={m.id}
            model={m}
            isLast={i === rows.length - 1}
            onView={() => onView(m)}
            onEdit={() => setModal(m)}
            onDelete={() => setConfirm(m.id)}
          />
        ))}
      </div>

      {/* ── Upload / Edit Modal ── */}
      {modal && (
        <UploadModal
          model={modal === 'upload' ? null : modal}
          onClose={() => setModal(null)}
          onSuccess={handleModalSuccess}
        />
      )}

      {/* ── Confirm delete dialog ── */}
      {confirm && (
        <div
          onClick={() => setConfirm(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, backdropFilter: 'blur(4px)' }}
        >
          <div onClick={e => e.stopPropagation()} style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 12, padding: 28, maxWidth: 380, width: '90%', animation: 'fadeUp .22s ease', boxShadow: 'var(--sh, 0 20px 50px rgba(0,0,0,.6))' }}>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10 }}>Delete this model?</div>
            <p style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 22, lineHeight: 1.65 }}>
              This will permanently remove the model record and the uploaded file from the server. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
              <button onClick={() => setConfirm(null)} style={ghostBtn}>Cancel</button>
              <button onClick={handleDelete} style={dangerBtn}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* ── Toast ── */}
      {toast && (
        <div style={{
          position: 'fixed', bottom: 28, right: 28, zIndex: 1002,
          padding: '13px 20px',
          background: toast.type === 'ok' ? 'rgba(34,197,94,.1)' : toast.type === 'warn' ? 'rgba(245,158,11,.1)' : 'rgba(239,68,68,.1)',
          border: `1px solid ${toast.type === 'ok' ? 'rgba(34,197,94,.3)' : toast.type === 'warn' ? 'rgba(245,158,11,.3)' : 'rgba(239,68,68,.3)'}`,
          borderRadius: 9,
          color: toast.type === 'ok' ? 'var(--green)' : toast.type === 'warn' ? 'var(--warn)' : 'var(--red)',
          fontSize: 13, fontWeight: 500, animation: 'fadeUp .3s ease',
          display: 'flex', gap: 10, alignItems: 'center',
        }}>
          {toast.type === 'ok' ? '✓' : '⚠'} {toast.msg}
        </div>
      )}
    </div>
  )
}

/* ── Model table row ── */
function ModelRow({ model, isLast, onView, onEdit, onDelete }) {
  const fmtCol = { obj: '#00d2be', stl: '#8b5cf6', rvt: '#f59e0b', dwg: '#ef4444', fbx: '#0696d7' }
  const c = fmtCol[model.file_format] || '#0696d7'

  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 110px 190px',
      padding: '14px 20px', borderBottom: isLast ? 'none' : '1px solid var(--bd)',
      alignItems: 'center', gap: 8, transition: 'background .14s', cursor: 'default',
    }}
    onMouseEnter={e => e.currentTarget.style.background = 'rgba(6,150,215,.04)'}
    onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
    >
      {/* Name + desc */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <div style={{ width: 36, height: 36, borderRadius: 8, background: `${c}18`, border: `1px solid ${c}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 16, color: c }}>⬡</div>
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{model.name}</div>
          <div style={{ fontSize: 11, color: 'var(--t3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{model.description || '—'}</div>
        </div>
      </div>

      {/* Format */}
      <div>
        <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${c}55`, color: c, background: `${c}14` }}>
          {model.file_format}
        </span>
      </div>

      {/* Category */}
      <div style={{ fontSize: 12, color: 'var(--t2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{model.category || '—'}</div>

      {/* Size */}
      <div style={{ fontSize: 12, color: 'var(--t2)' }}>{model.file_size || '—'}</div>

      {/* Date */}
      <div style={{ fontSize: 11, color: 'var(--t3)' }}>
        {model.created_at ? new Date(model.created_at).toLocaleDateString() : '—'}
      </div>

      {/* Actions */}
      <div style={{ display: 'flex', gap: 6 }}>
        <button onClick={onView}   style={rowBtn('var(--aps)')}>View</button>
        <button onClick={onEdit}   style={rowBtn('var(--purple)')}>Edit</button>
        <button onClick={onDelete} style={rowBtn('var(--red)')}>Del</button>
      </div>
    </div>
  )
}

/* ── Style helpers ── */
const primaryBtn = {
  display: 'inline-flex', alignItems: 'center', gap: 8,
  background: 'var(--aps)', color: '#fff',
  border: 'none', borderRadius: 8, padding: '10px 22px',
  fontSize: 13, fontWeight: 600, cursor: 'pointer',
}
const ghostBtn = {
  padding: '8px 18px', background: 'transparent',
  border: '1px solid var(--bd2)', color: 'var(--t2)',
  borderRadius: 8, fontSize: 13, cursor: 'pointer',
}
const dangerBtn = {
  padding: '8px 18px', background: 'rgba(239,68,68,.1)',
  border: '1px solid rgba(239,68,68,.32)', color: 'var(--red)',
  borderRadius: 8, fontSize: 13, cursor: 'pointer',
}
const rowBtn = (col) => ({
  padding: '5px 12px',
  background: `${col}12`,
  border: `1px solid ${col}40`,
  color: col, borderRadius: 6, fontSize: 11,
  fontWeight: 500, cursor: 'pointer', transition: 'background .15s',
})
