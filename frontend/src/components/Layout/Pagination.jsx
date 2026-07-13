export default function Pagination({ page, totalPages, total, perPage, onChange, accentColor = '#0696d7' }) {
  if (totalPages <= 1) return null

  const from = (page - 1) * perPage + 1
  const to   = Math.min(page * perPage, total)

  function getPages() {
    if (totalPages <= 7) return Array.from({ length: totalPages }, (_, i) => i + 1)
    const pages = []
    if (page <= 4) {
      pages.push(1, 2, 3, 4, 5, '...', totalPages)
    } else if (page >= totalPages - 3) {
      pages.push(1, '...', totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages)
    } else {
      pages.push(1, '...', page - 1, page, page + 1, '...', totalPages)
    }
    return pages
  }

  return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      marginTop: 24, paddingTop: 18, borderTop: '1px solid var(--bd)',
      flexWrap: 'wrap', gap: 12,
    }}>
      <span style={{ fontSize: 12, color: 'var(--t3)' }}>
        Showing <strong style={{ color: 'var(--t2)' }}>{from}–{to}</strong> of{' '}
        <strong style={{ color: 'var(--t2)' }}>{total}</strong> models
      </span>

      <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
        <PageBtn disabled={page === 1}          onClick={() => onChange(page - 1)} accent={accentColor}>‹</PageBtn>
        {getPages().map((p, i) =>
          p === '...'
            ? <span key={`el${i}`} style={{ padding: '0 6px', color: 'var(--t3)', fontSize: 13 }}>…</span>
            : <PageBtn key={p} active={p === page} onClick={() => p !== page && onChange(p)} accent={accentColor}>{p}</PageBtn>
        )}
        <PageBtn disabled={page === totalPages} onClick={() => onChange(page + 1)} accent={accentColor}>›</PageBtn>
      </div>
    </div>
  )
}

function PageBtn({ children, active, disabled, onClick, accent }) {
  return (
    <button
      onClick={disabled ? undefined : onClick}
      style={{
        minWidth: 34, height: 34, padding: '0 10px', borderRadius: 6, fontSize: 13,
        fontWeight: active ? 700 : 400,
        cursor: disabled ? 'not-allowed' : active ? 'default' : 'pointer',
        border: `1px solid ${active ? accent : 'var(--bd)'}`,
        background: active ? `${accent}22` : 'transparent',
        color: active ? accent : disabled ? 'var(--bd2)' : 'var(--t2)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}
      onMouseEnter={e => { if (!active && !disabled) e.currentTarget.style.borderColor = accent }}
      onMouseLeave={e => { if (!active && !disabled) e.currentTarget.style.borderColor = 'var(--bd)' }}
    >
      {children}
    </button>
  )
}
