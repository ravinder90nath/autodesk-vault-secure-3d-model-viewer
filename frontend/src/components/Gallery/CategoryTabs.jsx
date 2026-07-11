export default function CategoryTabs({ categories, active, onChange }) {
  return (
    <div style={{
      display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 24,
    }}>
      {/* "All" tab */}
      <Tab label="All" value="all" active={active === 'all'} onClick={() => onChange('all')} />
      {categories.map(cat => (
        <Tab key={cat} label={cat} value={cat} active={active === cat} onClick={() => onChange(cat)} />
      ))}
    </div>
  )
}

function Tab({ label, active, onClick }) {
  return (
    <button onClick={onClick} style={{
      padding: '7px 16px', borderRadius: 20,
      border:  `1px solid ${active ? 'var(--aps)' : 'var(--bd)'}`,
      background: active ? 'rgba(6,150,215,.13)' : 'transparent',
      color:   active ? 'var(--aps)' : 'var(--t3)',
      fontSize: 12, fontWeight: active ? 600 : 400, cursor: 'pointer', transition: 'all .18s',
    }}
    onMouseEnter={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--bd2)'; e.currentTarget.style.color = 'var(--t2)' } }}
    onMouseLeave={e => { if (!active) { e.currentTarget.style.borderColor = 'var(--bd)';  e.currentTarget.style.color = 'var(--t3)' } }}>
      {label}
    </button>
  )
}
