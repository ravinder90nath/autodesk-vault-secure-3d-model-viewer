import { useState, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import { CATEGORIES } from '../../utils/categories'
import { useAuth } from '../../context/AuthContext'
import CategoryTabs from './CategoryTabs'
import ModelCard from './ModelCard'

export default function GalleryPage({ onView }) {
  const { user }              = useAuth()
  const [models, setModels]   = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError]     = useState('')
  const [category, setCategory] = useState('all')
  const [search, setSearch]   = useState('')

  useEffect(() => {
    fetchModels()
  }, [category])

  async function fetchModels() {
    setLoading(true); setError('')
    try {
      const data = await modelsApi.getAll(category !== 'all' ? category : null)
      setModels(data.models)
    } catch (e) {
      setError(e.message)
    } finally {
      setLoading(false)
    }
  }

  const visible = models.filter(m =>
    !search || m.name.toLowerCase().includes(search.toLowerCase()) ||
    (m.description || '').toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding: '28px 28px' }}>

      {/* Welcome banner */}
      <div style={{
        marginBottom: 28, padding: '22px 26px',
        background: 'linear-gradient(135deg, rgba(6,150,215,.12) 0%, rgba(0,210,190,.07) 100%)',
        border: '1px solid rgba(6,150,215,.24)', borderRadius: 12,
        display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 14,
      }}>
        <div>
          <h1 style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 18, fontWeight: 700, letterSpacing: '.1em', marginBottom: 7 }}>
            Welcome back, {user?.name} 👋
          </h1>
          <p style={{ fontSize: 13, color: 'var(--t2)' }}>
            Browse and explore 3D models — click any card to open in Autodesk Viewer
          </p>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {[
            ['Total', models.length,   'var(--aps)'],
            ['Available', visible.length, 'var(--teal)'],
          ].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: 'center', padding: '12px 20px', background: 'rgba(0,0,0,.3)', borderRadius: 9, border: `1px solid ${c}30` }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, color: c, lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 10, color: 'var(--t3)', marginTop: 4, letterSpacing: '.06em' }}>{l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 18, position: 'relative', maxWidth: 340 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search models…"
          style={{
            width: '100%', background: 'var(--bg3)', border: '1px solid var(--bd)',
            borderRadius: 8, color: 'var(--t1)', padding: '9px 14px 9px 36px',
            fontSize: 13, outline: 'none',
          }}
          onFocus={e => e.target.style.borderColor = 'var(--aps)'}
          onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
        />
        <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: 'var(--t3)', fontSize: 15, pointerEvents: 'none' }}>⌕</span>
      </div>

      {/* Category tabs */}
      <CategoryTabs categories={CATEGORIES} active={category} onChange={setCategory} />

      {/* Error */}
      {error && (
        <div style={{ padding: '14px 18px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.28)', borderRadius: 8, color: 'var(--red)', fontSize: 13, marginBottom: 20 }}>
          ⚠ {error} — <button onClick={fetchModels} style={{ background: 'none', border: 'none', color: 'var(--aps)', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* Loading skeleton */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} style={{ background: 'var(--bg2)', border: '1px solid var(--bd)', borderRadius: 12, height: 280, animation: 'pulse 1.5s infinite' }} />
          ))}
        </div>
      )}

      {/* Model grid */}
      {!loading && visible.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
          {visible.map((m, i) => (
            <ModelCard key={m.id} model={m} idx={i} onClick={() => onView(m)} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && visible.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 52, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>⬡</div>
          <p style={{ fontSize: 15, fontWeight: 500, color: 'var(--t2)', marginBottom: 6 }}>
            {category !== 'all' ? `No models in "${category}" yet` : 'No models found'}
          </p>
          <p style={{ fontSize: 13, color: 'var(--t3)' }}>
            {category !== 'all' ? 'Try another category or ask admin to upload some.' : 'Try a different search term.'}
          </p>
        </div>
      )}
    </div>
  )
}
