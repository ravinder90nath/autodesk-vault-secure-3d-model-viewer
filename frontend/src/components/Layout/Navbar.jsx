import { useAuth } from '../../context/AuthContext'
import { useTheme } from '../../context/ThemeContext'

export default function Navbar({ page, navigate }) {
  const { user, logout } = useAuth()
  const { isDark, toggle } = useTheme()
  const isAdmin = user?.role === 'admin'

  return (
    <header style={{
      background: 'var(--bg2)',
      borderBottom: '1px solid var(--bd)',
      height: 58,
      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      padding: '0 24px',
      flexShrink: 0, position: 'sticky', top: 0, zIndex: 999,
      boxShadow: isDark ? 'none' : '0 1px 8px rgba(0,0,0,.07)',
    }}>

      {/* ── Left: logo + nav ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>

        {/* Logo */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          paddingRight: 20, borderRight: '1px solid var(--bd)',
        }}>
          <div style={{
            width: 34, height: 34, background: 'var(--aps)',
            borderRadius: 7, display: 'flex', alignItems: 'center',
            justifyContent: 'center', flexShrink: 0,
          }}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1.5L16 5.5V12.5L9 16.5L2 12.5V5.5Z" stroke="white" strokeWidth="1.3" fill="none"/>
              <circle cx="9" cy="9" r="2.5" fill="white"/>
            </svg>
          </div>
          <div>
            <div style={{
              fontFamily: 'Orbitron, sans-serif', fontSize: 13,
              fontWeight: 700, letterSpacing: '.13em',
              color: 'var(--t1)', lineHeight: 1,
            }}>
              AUTODESK
            </div>
            <div style={{ fontSize: 9, color: 'var(--aps)', letterSpacing: '.2em', marginTop: 3 }}>
              3D VAULT
            </div>
          </div>
        </div>

        {/* Nav links */}
        <nav style={{ display: 'flex', gap: 4 }}>
          {isAdmin && (
            <NavBtn active={page === 'admin'} col="var(--purple)" onClick={() => navigate('admin')}>
              ⬡ Dashboard
            </NavBtn>
          )}
          <NavBtn active={page === 'gallery'} col="var(--aps)" onClick={() => navigate('gallery')}>
            ◈ Gallery
          </NavBtn>
        </nav>
      </div>

      {/* ── Right: theme toggle + user pill + logout ── */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>

        {/* ── THEME TOGGLE BUTTON ── */}
        <button
          onClick={toggle}
          title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
          style={{
            display: 'flex', alignItems: 'center', gap: 8,
            padding: '7px 14px',
            background: isDark ? 'rgba(255,255,255,.06)' : 'rgba(5,118,176,.08)',
            border: `1px solid ${isDark ? 'rgba(255,255,255,.12)' : 'rgba(5,118,176,.25)'}`,
            borderRadius: 20,
            cursor: 'pointer',
            transition: 'all .2s',
            flexShrink: 0,
          }}
          onMouseEnter={e => {
            e.currentTarget.style.background = isDark
              ? 'rgba(255,255,255,.12)'
              : 'rgba(5,118,176,.14)'
            e.currentTarget.style.borderColor = isDark
              ? 'rgba(255,255,255,.22)'
              : 'var(--aps)'
          }}
          onMouseLeave={e => {
            e.currentTarget.style.background = isDark
              ? 'rgba(255,255,255,.06)'
              : 'rgba(5,118,176,.08)'
            e.currentTarget.style.borderColor = isDark
              ? 'rgba(255,255,255,.12)'
              : 'rgba(5,118,176,.25)'
          }}
        >
          {/* Animated toggle track */}
          <div style={{
            width: 36, height: 20, borderRadius: 10, position: 'relative',
            background: isDark ? '#1e3550' : 'var(--aps)',
            transition: 'background .25s',
            flexShrink: 0,
          }}>
            {/* Sliding thumb */}
            <div style={{
              position: 'absolute',
              top: 2, left: isDark ? 2 : 18,
              width: 16, height: 16, borderRadius: '50%',
              background: '#ffffff',
              transition: 'left .22s cubic-bezier(.34,1.56,.64,1)',
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              fontSize: 9,
              boxShadow: '0 1px 4px rgba(0,0,0,.3)',
            }}>
              {isDark ? '🌙' : '☀️'}
            </div>
          </div>

          {/* Label */}
          <span style={{
            fontSize: 11, fontWeight: 500,
            color: isDark ? 'rgba(255,255,255,.6)' : 'var(--aps)',
            letterSpacing: '.03em',
          }}>
            {isDark ? 'Dark' : 'Light'}
          </span>
        </button>

        {/* ── User info pill ── */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '6px 14px',
          background: isDark ? 'rgba(255,255,255,.04)' : 'rgba(5,118,176,.06)',
          border: '1px solid var(--bd)',
          borderRadius: 20,
        }}>
          <div style={{
            width: 7, height: 7, borderRadius: '50%',
            background: isAdmin ? 'var(--purple)' : 'var(--aps)',
            boxShadow: `0 0 7px ${isAdmin ? 'var(--purple)' : 'var(--aps)'}`,
          }} />
          <span style={{ fontSize: 13, fontWeight: 500, color: 'var(--t2)' }}>
            {user?.name}
          </span>
          <span style={{
            display: 'inline-block', padding: '2px 8px', borderRadius: 4,
            fontSize: 10, fontWeight: 700, textTransform: 'uppercase',
            border: `1px solid ${isAdmin ? 'rgba(139,92,246,.4)' : 'rgba(6,150,215,.4)'}`,
            color: isAdmin ? 'var(--purple)' : 'var(--aps)',
            background: isAdmin ? 'rgba(139,92,246,.1)' : 'rgba(6,150,215,.1)',
          }}>
            {user?.role}
          </span>
        </div>

        {/* ── Logout ── */}
        <button
          onClick={logout}
          style={{
            display: 'flex', alignItems: 'center', gap: 7,
            padding: '7px 16px',
            background: 'rgba(239,68,68,.1)',
            border: '1px solid rgba(239,68,68,.3)',
            color: 'var(--red)', borderRadius: 8,
            fontSize: 12, fontWeight: 500, cursor: 'pointer',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,.18)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,.1)'}
        >
          <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
            <path d="M5 2H2a1 1 0 00-1 1v8a1 1 0 001 1h3" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round"/>
            <path d="M9 10l3-3-3-3M12 7H5" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
          Logout
        </button>
      </div>
    </header>
  )
}

function NavBtn({ active, col, onClick, children }) {
  return (
    <button
      onClick={onClick}
      style={{
        padding: '6px 15px', borderRadius: 7,
        background: active ? `${col}18` : 'transparent',
        border: `1px solid ${active ? `${col}55` : 'transparent'}`,
        color: active ? col : 'var(--t3)',
        fontSize: 13, fontWeight: active ? 600 : 400,
        cursor: 'pointer',
      }}
      onMouseEnter={e => {
        if (!active) {
          e.currentTarget.style.color = 'var(--t2)'
          e.currentTarget.style.background = 'rgba(128,128,128,.08)'
        }
      }}
      onMouseLeave={e => {
        if (!active) {
          e.currentTarget.style.color = 'var(--t3)'
          e.currentTarget.style.background = 'transparent'
        }
      }}
    >
      {children}
    </button>
  )
}
