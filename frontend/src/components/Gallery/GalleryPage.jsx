import { useState, useEffect, Component } from 'react'
import { modelsApi } from '../../utils/api'
import { CATEGORIES } from '../../utils/categories'
import { useAuth } from '../../context/AuthContext'
import CategoryTabs from './CategoryTabs'
import ModelCard from './ModelCard'

/* Top-level error boundary — gallery NEVER goes blank */
class GalleryBoundary extends Component {
  constructor(props) { super(props); this.state = { error: null } }
  static getDerivedStateFromError(e) { return { error: e } }
  render() {
    if (this.state.error) {
      return (
        <div style={{ padding: 40, textAlign: 'center' }}>
          <div style={{ fontSize: 40, marginBottom: 14 }}>⚠️</div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#ef4444', marginBottom: 8 }}>Gallery Error</p>
          <p style={{ fontSize: 13, color: '#6b9ec4', marginBottom: 20 }}>{this.state.error.message}</p>
          <button onClick={() => this.setState({ error: null })}
            style={{ background: '#0696d7', color: '#fff', border: 'none', borderRadius: 8, padding: '10px 22px', fontSize: 13, cursor: 'pointer' }}>
            Try Again
          </button>
        </div>
      )
    }
    return this.props.children
  }
}

function GalleryInner({ onView }) {
  const { user }              = useAuth()
  const [models,   setModels]   = useState([])
  const [loading,  setLoading]  = useState(true)
  const [error,    setError]    = useState('')
  const [category, setCategory] = useState('all')
  const [search,   setSearch]   = useState('')

  useEffect(() => { fetchModels() }, [category])

  async function fetchModels() {
    setLoading(true); setError('')
    try {
      const data = await modelsApi.getAll(category !== 'all' ? category : null)
      setModels(Array.isArray(data?.models) ? data.models : [])
    } catch (e) {
      setError(e.message || 'Failed to load models')
      setModels([])
    } finally {
      setLoading(false)
    }
  }

  const visible = models.filter(m => {
    if (!m) return false
    const q = search.toLowerCase()
    return !q || (m.name||'').toLowerCase().includes(q) || (m.description||'').toLowerCase().includes(q)
  })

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
            Welcome back, {user?.name || 'User'} 👋
          </h1>
          <p style={{ fontSize: 13, color: '#6b9ec4' }}>
            Browse 3D models — click any card to open the interactive viewer
          </p>
        </div>
        <div style={{ display: 'flex', gap: 14 }}>
          {[['Total', models.length, '#0696d7'], ['Showing', visible.length, '#00d2be']].map(([l, v, c]) => (
            <div key={l} style={{ textAlign: 'center', padding: '12px 20px', background: 'rgba(0,0,0,.3)', borderRadius: 9, border: `1px solid ${c}30` }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, color: c, lineHeight: 1 }}>{v}</div>
              <div style={{ fontSize: 10, color: '#2d5070', marginTop: 4, letterSpacing: '.06em' }}>{l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* Search */}
      <div style={{ marginBottom: 18, position: 'relative', maxWidth: 340 }}>
        <input
          value={search} onChange={e => setSearch(e.target.value)}
          placeholder="Search models…"
          style={{ width: '100%', background: '#152438', border: '1px solid #1e3550', borderRadius: 8, color: '#ddeeff', padding: '9px 14px 9px 36px', fontSize: 13, outline: 'none' }}
          onFocus={e => e.target.style.borderColor = '#0696d7'}
          onBlur={e  => e.target.style.borderColor = '#1e3550'}
        />
        <span style={{ position: 'absolute', left: 11, top: '50%', transform: 'translateY(-50%)', color: '#2d5070', fontSize: 15, pointerEvents: 'none' }}>⌕</span>
      </div>

      {/* Category tabs */}
      <CategoryTabs categories={CATEGORIES} active={category} onChange={c => { setCategory(c); setSearch('') }} />

      {/* Error */}
      {error && (
        <div style={{ marginBottom: 20, padding: '14px 18px', background: 'rgba(239,68,68,.08)', border: '1px solid rgba(239,68,68,.28)', borderRadius: 8, color: '#ef4444', fontSize: 13, display: 'flex', alignItems: 'center', gap: 12 }}>
          <span>⚠ {error}</span>
          <button onClick={fetchModels} style={{ background: 'none', border: 'none', color: '#0696d7', cursor: 'pointer', textDecoration: 'underline', fontSize: 13 }}>Retry</button>
        </div>
      )}

      {/* Skeleton loader */}
      {loading && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
          {[...Array(6)].map((_, i) => (
            <div key={i} style={{ background: '#101e30', border: '1px solid #1e3550', borderRadius: 12, height: 280, animation: 'pulse 1.5s infinite', animationDelay: `${i * .1}s` }} />
          ))}
        </div>
      )}

      {/* Model grid */}
      {!loading && visible.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(240px,1fr))', gap: 18 }}>
          {visible.map((m, i) => (
            <ModelCard key={m?.id ?? i} model={m} idx={i} onClick={() => m && onView(m)} />
          ))}
        </div>
      )}

      {/* Empty state */}
      {!loading && !error && visible.length === 0 && (
        <div style={{ textAlign: 'center', padding: '80px 0' }}>
          <div style={{ fontSize: 52, marginBottom: 16, animation: 'float 3s ease-in-out infinite' }}>⬡</div>
          <p style={{ fontSize: 15, fontWeight: 500, color: '#6b9ec4', marginBottom: 6 }}>
            {category !== 'all' ? `No models in "${category}"` : 'No models uploaded yet'}
          </p>
          <p style={{ fontSize: 13, color: '#2d5070' }}>
            {category !== 'all' ? 'Switch to All or ask admin to upload models.' : 'Ask admin to upload OBJ or STL files.'}
          </p>
        </div>
      )}
    </div>
  )
}

export default function GalleryPage({ onView }) {
  return (
    <GalleryBoundary>
      <GalleryInner onView={onView} />
    </GalleryBoundary>
  )
}
