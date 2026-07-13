import { useState, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import UploadModal from './UploadModal'
import Pagination from '../Layout/Pagination'

const FMT_COL = {
  obj: '#00d2be', stl: '#8b5cf6',
  f3d: '#0696d7', dwg: '#ef4444',
  rvt: '#f59e0b', zip: '#22c55e',
}

const ROWS_PER_PAGE = 8   // table rows per page

export default function AdminDash({ onView }) {
  const [models,  setModels]  = useState([])
  const [loading, setLoading] = useState(true)
  const [error,   setError]   = useState('')
  const [search,  setSearch]  = useState('')
  const [modal,   setModal]   = useState(null)    // null | 'upload' | model (edit)
  const [confirm, setConfirm] = useState(null)    // model id to delete
  const [toast,   setToast]   = useState(null)
  const [page,    setPage]    = useState(1)
  const [sortKey, setSortKey] = useState('date')  // name | date | category | format
  const [sortDir, setSortDir] = useState('desc')  // asc | desc

  useEffect(() => { fetchModels() }, [])

  async function fetchModels() {
    setLoading(true); setError('')
    try {
      const d = await modelsApi.getAll()
      setModels(Array.isArray(d?.models) ? d.models : [])
    } catch (e) { setError(e.message) }
    finally { setLoading(false) }
  }

  const toast$ = (msg, type = 'ok') => {
    setToast({ msg, type }); setTimeout(() => setToast(null), 3200)
  }

  const handleSaved = () => {
    setModal(null); fetchModels()
    toast$(typeof modal === 'object' && modal ? 'Model updated ✓' : 'Model uploaded ✓')
  }

  const handleDelete = async () => {
    try {
      await modelsApi.delete(confirm)
      setConfirm(null); fetchModels(); toast$('Model deleted', 'warn')
    } catch (e) { toast$(e.message, 'err') }
  }

  // Sort toggle
  const toggleSort = key => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc')
    else { setSortKey(key); setSortDir('asc') }
    setPage(1)
  }

  // Filter
  const filtered = models.filter(m =>
    !search ||
    (m.name||'').toLowerCase().includes(search.toLowerCase()) ||
    (m.category||'').toLowerCase().includes(search.toLowerCase()) ||
    (m.file_format||'').toLowerCase().includes(search.toLowerCase())
  )

  // Sort
  const sorted = [...filtered].sort((a, b) => {
    let av, bv
    if (sortKey === 'name')     { av = a.name||''; bv = b.name||'' }
    else if (sortKey === 'cat') { av = a.category||''; bv = b.category||'' }
    else if (sortKey === 'fmt') { av = a.file_format||''; bv = b.file_format||'' }
    else { av = new Date(a.created_at||0); bv = new Date(b.created_at||0) }
    const cmp = av < bv ? -1 : av > bv ? 1 : 0
    return sortDir === 'asc' ? cmp : -cmp
  })

  // Paginate
  const totalPages = Math.max(1, Math.ceil(sorted.length / ROWS_PER_PAGE))
  const safePage   = Math.min(page, totalPages)
  const pageRows   = sorted.slice((safePage - 1) * ROWS_PER_PAGE, safePage * ROWS_PER_PAGE)

  const fc = f => models.filter(m => m.file_format === f).length

  const SortArrow = ({ k }) => (
    <span style={{ fontSize: 9, marginLeft: 4, color: sortKey === k ? '#0696d7' : '#2d5070', verticalAlign: 'middle' }}>
      {sortKey === k ? (sortDir === 'asc' ? '▲' : '▼') : '⇅'}
    </span>
  )

  return (
    <div style={{ padding: '28px 28px', position: 'relative' }}>

      {/* ── Header ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 28 }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 18, fontWeight: 700, letterSpacing: '.1em', marginBottom: 6 }}>
            MODEL LIBRARY
          </h1>
          <p style={{ fontSize: 12, color: 'var(--t3)' }}>
            Admin panel · {models.length} model{models.length !== 1 ? 's' : ''} indexed
          </p>
        </div>
        <button onClick={() => { setModal('upload') }} style={btnPri}>
          <span style={{ fontSize: 18, lineHeight: 1 }}>+</span> Upload Model
        </button>
      </div>

      {/* ── Stat cards ── */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(6,1fr)', gap: 12, marginBottom: 28 }}>
        {[
          ['Total',   models.length,           '#0696d7'],
          ['OBJ',     fc('obj'),               '#00d2be'],
          ['STL',     fc('stl'),               '#8b5cf6'],
          ['F3D',     fc('f3d'),               '#0696d7'],
          ['DWG/RVT', fc('dwg') + fc('rvt'),   '#ef4444'],
          ['ZIP',     fc('zip'),               '#22c55e'],
        ].map(([l, v, c]) => (
          <div key={l} style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 9, padding: '14px 16px' }}>
            <div style={{ fontFamily: 'Orbitron,sans-serif', fontSize: 22, fontWeight: 700, color: c, lineHeight: 1, marginBottom: 4 }}>{v}</div>
            <div style={{ fontSize: 10, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.1em' }}>{l}</div>
          </div>
        ))}
      </div>

      {/* ── Toolbar (search + per-page info) ── */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 14, gap: 12, flexWrap: 'wrap' }}>
        <div style={{ position: 'relative' }}>
          <input
            value={search} onChange={e => { setSearch(e.target.value); setPage(1) }}
            placeholder="Search name, category, format…"
            style={{ background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 8, color: 'var(--t1)', padding: '9px 32px 9px 36px', fontSize: 13, outline: 'none', width: 320 }}
            onFocus={e => e.target.style.borderColor = 'var(--aps)'}
            onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
          />
          <span style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)', fontSize: 15, pointerEvents: 'none' }}>⌕</span>
          {search && (
            <button onClick={() => { setSearch(''); setPage(1) }}
              style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--t3)', cursor: 'pointer', fontSize: 15 }}>
              ✕
            </button>
          )}
        </div>
        <span style={{ fontSize: 12, color: 'var(--t3)' }}>
          {filtered.length > 0
            ? <>Showing <strong style={{ color: 'var(--t2)' }}>{(safePage - 1) * ROWS_PER_PAGE + 1}–{Math.min(safePage * ROWS_PER_PAGE, sorted.length)}</strong> of <strong style={{ color: 'var(--t2)' }}>{sorted.length}</strong></>
            : 'No results'}
        </span>
      </div>

      {/* ── Error ── */}
      {error && (
        <div style={{ padding: '12px 16px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 8, color: '#ef4444', fontSize: 13, marginBottom: 16, display: 'flex', gap: 12, alignItems: 'center' }}>
          ⚠ {error}
          <button onClick={fetchModels} style={{ background: 'none', border: 'none', color: '#0696d7', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* ── Table ── */}
      <div style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 11, overflow: 'hidden' }}>

        {/* Table head with sortable columns */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 115px 200px', padding: '11px 20px', background: 'var(--bg3)', borderBottom: '1px solid var(--bd)', gap: 8 }}>
          {[
            { label: 'MODEL',    key: 'name' },
            { label: 'FORMAT',   key: 'fmt'  },
            { label: 'CATEGORY', key: 'cat'  },
            { label: 'SIZE',     key: null   },
            { label: 'DATE',     key: 'date' },
            { label: 'ACTIONS',  key: null   },
          ].map(({ label, key }) => (
            <span
              key={label}
              onClick={key ? () => toggleSort(key) : undefined}
              style={{ fontSize: 10, fontWeight: 700, color: key && sortKey === key ? '#0696d7' : '#2d5070', letterSpacing: '.1em', cursor: key ? 'pointer' : 'default', userSelect: 'none', display: 'flex', alignItems: 'center' }}
            >
              {label}
              {key && <SortArrow k={key} />}
            </span>
          ))}
        </div>

        {/* Skeleton */}
        {loading && [...Array(ROWS_PER_PAGE)].map((_, i) => (
          <div key={i} style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 115px 200px', padding: '14px 20px', borderBottom: '1px solid var(--bd)', gap: 8, alignItems: 'center' }}>
            {[200, 60, 100, 50, 80, 170].map((w, j) => (
              <div key={j} style={{ height: 14, width: w, background: 'var(--bg4)', borderRadius: 4, animation: 'pulse 1.4s infinite', animationDelay: `${j * .06}s` }} />
            ))}
          </div>
        ))}

        {/* Empty */}
        {!loading && pageRows.length === 0 && (
          <div style={{ padding: 48, textAlign: 'center', color: 'var(--t3)', fontSize: 13 }}>
            {search ? 'No models match your search.' : 'No models yet — click "Upload Model" to get started.'}
          </div>
        )}

        {/* Data rows */}
        {!loading && pageRows.map((m, i) => {
          const fmt    = (m.file_format || 'obj').toLowerCase()
          const fmtCol = FMT_COL[fmt] || '#0696d7'
          const isLast = i === pageRows.length - 1

          return (
            <div
              key={m.id}
              style={{ display: 'grid', gridTemplateColumns: '1fr 90px 130px 80px 115px 200px', padding: '14px 20px', borderBottom: isLast ? 'none' : '1px solid #1e3550', alignItems: 'center', gap: 8, transition: 'background .14s' }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(6,150,215,.04)'}
              onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
            >
              {/* Name + desc */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
                <div style={{ width: 38, height: 38, borderRadius: 8, background: `${fmtCol}18`, border: `1px solid ${fmtCol}44`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, fontSize: 17, color: fmtCol }}>⬡</div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--t1)', marginBottom: 2, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--t3)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.description || '—'}</div>
                </div>
              </div>

              {/* Format */}
              <div>
                <span style={{ display: 'inline-block', padding: '2px 9px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${fmtCol}55`, color: fmtCol, background: `${fmtCol}14` }}>
                  {fmt}
                </span>
              </div>

              {/* Category */}
              <div style={{ fontSize: 12, color: 'var(--t2)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{m.category || '—'}</div>

              {/* Size */}
              <div style={{ fontSize: 12, color: 'var(--t2)' }}>{m.file_size || '—'}</div>

              {/* Date */}
              <div style={{ fontSize: 11, color: 'var(--t3)' }}>
                {m.created_at ? new Date(m.created_at).toLocaleDateString() : '—'}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => onView(m)}      style={rowBtn('#0696d7')}>View</button>
                <button onClick={() => setModal(m)}    style={rowBtn('#8b5cf6')}>Edit</button>
                <button onClick={() => setConfirm(m.id)} style={rowBtn('#ef4444')}>Del</button>
              </div>
            </div>
          )
        })}
      </div>

      {/* ── Pagination ── */}
      {!loading && sorted.length > ROWS_PER_PAGE && (
        <Pagination
          page={safePage}
          totalPages={totalPages}
          total={sorted.length}
          perPage={ROWS_PER_PAGE}
          onChange={p => setPage(p)}
          accentColor="#8b5cf6"
        />
      )}

      {/* ── Upload / Edit modal ── */}
      {modal && (
        <UploadModal
          model={modal === 'upload' ? null : modal}
          onClose={() => setModal(null)}
          onSuccess={handleSaved}
        />
      )}

      {/* ── Confirm delete ── */}
      {confirm && (
        <div
          onClick={() => setConfirm(null)}
          style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.65)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1001, backdropFilter: 'blur(4px)' }}
        >
          <div
            onClick={e => e.stopPropagation()}
            style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 12, padding: 28, maxWidth: 380, width: '90%', animation: 'fadeUp .22s ease', boxShadow: '0 20px 50px rgba(0,0,0,.7)' }}
          >
            <div style={{ fontSize: 36, marginBottom: 12, textAlign: 'center' }}>🗑️</div>
            <div style={{ fontSize: 15, fontWeight: 600, marginBottom: 10, color: 'var(--t1)', textAlign: 'center' }}>Delete this model?</div>
            <p style={{ fontSize: 12, color: 'var(--t3)', marginBottom: 22, lineHeight: 1.7, textAlign: 'center' }}>
              This permanently removes the model record and its uploaded file from the server. This action cannot be undone.
            </p>
            <div style={{ display: 'flex', gap: 10, justifyContent: 'center' }}>
              <button onClick={() => setConfirm(null)}
                style={{ padding: '9px 22px', background: 'transparent', border: '1px solid #284d70', color: 'var(--t2)', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>
                Cancel
              </button>
              <button onClick={handleDelete}
                style={{ padding: '9px 22px', background: 'rgba(239,68,68,.12)', border: '1px solid rgba(239,68,68,.35)', color: '#ef4444', borderRadius: 8, fontSize: 13, fontWeight: 600, cursor: 'pointer' }}>
                Yes, Delete
              </button>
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
          color: toast.type === 'ok' ? '#22c55e' : toast.type === 'warn' ? '#f59e0b' : '#ef4444',
          fontSize: 13, fontWeight: 500,
          animation: 'fadeUp .3s ease',
          display: 'flex', gap: 10, alignItems: 'center',
          boxShadow: '0 8px 24px rgba(0,0,0,.4)',
        }}>
          <span style={{ fontSize: 15 }}>{toast.type === 'ok' ? '✓' : '⚠'}</span>
          {toast.msg}
        </div>
      )}
    </div>
  )
}

const btnPri = {
  display: 'inline-flex', alignItems: 'center', gap: 8,
  background: '#0696d7', color: '#fff', border: 'none',
  borderRadius: 8, padding: '10px 22px', fontSize: 13,
  fontWeight: 600, cursor: 'pointer',
}

const rowBtn = col => ({
  padding: '5px 12px',
  background: `${col}12`,
  border: `1px solid ${col}40`,
  color: col, borderRadius: 6,
  fontSize: 11, fontWeight: 500,
  cursor: 'pointer', transition: 'background .15s',
})
