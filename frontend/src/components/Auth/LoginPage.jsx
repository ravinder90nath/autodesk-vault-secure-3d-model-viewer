import { useState } from 'react'
import { useAuth } from '../../context/AuthContext'

export default function LoginPage() {
  const { login } = useAuth()
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPw,   setShowPw]   = useState(false)
  const [error,    setError]    = useState('')
  const [loading,  setLoading]  = useState(false)

  const submit = async (e) => {
    e.preventDefault()
    setLoading(true); setError('')
    try {
      await login(username, password)
      // AuthContext sets user → App.jsx redirects automatically
    } catch (err) {
      setError(err.message || 'Login failed')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = (u, p) => { setUsername(u); setPassword(p); setError('') }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center',
      justifyContent: 'center', background: 'var(--bg0)',
      position: 'relative', overflow: 'hidden',
    }}>
      {/* Grid background */}
      <div style={{
        position: 'absolute', inset: 0,
        backgroundImage: 'linear-gradient(rgba(6,150,215,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(6,150,215,.055) 1px,transparent 1px)',
        backgroundSize: '52px 52px', pointerEvents: 'none',
      }} />
      {/* Glow orbs */}
      <div style={{ position: 'absolute', top: '10%', left: '5%', width: 560, height: 560, borderRadius: '50%', background: 'radial-gradient(circle,rgba(6,150,215,.08) 0%,transparent 65%)', pointerEvents: 'none' }} />
      <div style={{ position: 'absolute', bottom: '10%', right: '5%', width: 440, height: 440, borderRadius: '50%', background: 'radial-gradient(circle,rgba(0,210,190,.06) 0%,transparent 65%)', pointerEvents: 'none' }} />

      <div style={{ width: '100%', maxWidth: 480, padding: '0 24px', animation: 'fadeUp .5s ease', position: 'relative', zIndex: 1 }}>

        {/* ── Brand ── */}
        <div style={{ textAlign: 'center', marginBottom: 40 }}>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 16, marginBottom: 18 }}>
            <div style={{
              width: 58, height: 58, background: 'var(--aps)', borderRadius: 13,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              animation: 'glow 3s ease-in-out infinite', flexShrink: 0,
            }}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M16 2L29 9V23L16 30L3 23V9Z" stroke="white" strokeWidth="1.6" fill="none"/>
                <path d="M16 8L23 12V20L16 24L9 20V12Z" fill="rgba(255,255,255,.2)" stroke="white" strokeWidth="1.1"/>
                <circle cx="16" cy="16" r="3" fill="white"/>
                <line x1="16" y1="2"  x2="16" y2="8"  stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
                <line x1="3"  y1="9"  x2="9"  y2="12" stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
                <line x1="29" y1="9"  x2="23" y2="12" stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
              </svg>
            </div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 22, fontWeight: 700, letterSpacing: '.13em', color: 'var(--t1)', lineHeight: 1 }}>AUTODESK</div>
              <div style={{ fontFamily: 'Orbitron, sans-serif', fontSize: 10, fontWeight: 500, letterSpacing: '.28em', color: 'var(--aps)', marginTop: 5 }}>3D MODEL VAULT</div>
            </div>
          </div>
          <p style={{ fontSize: 12, color: 'var(--t3)', letterSpacing: '.1em' }}>SECURE PLATFORM · APS VIEWER SDK 7.x · JWT AUTH</p>
        </div>

        {/* ── Login card ── */}
        <div style={{
          background: 'var(--bg2)', border: '1px solid var(--bd)',
          borderRadius: 12, padding: 32,
          boxShadow: '0 20px 50px rgba(0,0,0,.6)',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 9, marginBottom: 24, paddingBottom: 18, borderBottom: '1px solid var(--bd)' }}>
            <div style={{ width: 3, height: 20, background: 'var(--aps)', borderRadius: 2 }} />
            <span style={{ fontSize: 11, fontWeight: 700, color: 'var(--t3)', letterSpacing: '.1em' }}>SIGN IN TO VAULT</span>
          </div>

          <form onSubmit={submit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div>
              <label style={lbl}>Username</label>
              <input
                style={inp} value={username}
                onChange={e => setUsername(e.target.value)}
                placeholder="Enter username" required autoComplete="username"
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              />
            </div>

            <div>
              <label style={lbl}>Password</label>
              <div style={{ position: 'relative' }}>
                <input
                  style={{ ...inp, paddingRight: 42 }}
                  type={showPw ? 'text' : 'password'}
                  value={password} onChange={e => setPassword(e.target.value)}
                  placeholder="Enter password" required autoComplete="current-password"
                  onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                  onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
                />
                <button type="button" onClick={() => setShowPw(x => !x)}
                  style={{ position: 'absolute', right: 13, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', color: 'var(--t3)', cursor: 'pointer', fontSize: 18, lineHeight: 1 }}>
                  {showPw ? '●' : '○'}
                </button>
              </div>
            </div>

            {error && (
              <div style={{ padding: '10px 14px', background: 'rgba(239,68,68,.09)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 7, color: 'var(--red)', fontSize: 12, display: 'flex', gap: 8 }}>
                <span>⚠</span><span>{error}</span>
              </div>
            )}

            <button type="submit" disabled={loading} style={{
              padding: '13px', background: loading ? 'var(--bd2)' : 'var(--aps)',
              color: '#fff', border: 'none', borderRadius: 9,
              fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer',
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
              transition: 'background .18s',
            }}>
              {loading
                ? <><Spinner /> Authenticating…</>
                : 'Sign in to APS Vault →'}
            </button>
          </form>
        </div>

        {/* ── Demo credentials ── */}
        <div style={{ marginTop: 14, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
          {[
            { role: 'Admin',  u: 'admin',  p: 'admin123',  c: 'var(--purple)', desc: 'Upload · Edit · Delete' },
            { role: 'Viewer', u: 'viewer', p: 'viewer123', c: 'var(--aps)',    desc: 'Browse · View 3D'       },
          ].map(({ role, u, p, c, desc }) => (
            <button key={role} onClick={() => fillDemo(u, p)} style={{
              padding: '13px 15px', background: 'var(--bg3)',
              border: `1px solid ${c}40`, borderRadius: 10,
              cursor: 'pointer', textAlign: 'left', transition: 'all .2s',
            }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = c; e.currentTarget.style.background = `${c}12` }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = `${c}40`; e.currentTarget.style.background = 'var(--bg3)' }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 5 }}>
                <span style={{ fontSize: 13, fontWeight: 600, color: c }}>{role}</span>
                <span style={{ display: 'inline-block', padding: '2px 8px', borderRadius: 4, fontSize: 10, fontWeight: 700, textTransform: 'uppercase', border: `1px solid ${c}40`, color: c, background: `${c}12` }}>{role}</span>
              </div>
              <div style={{ fontSize: 11, color: 'var(--t2)', marginBottom: 3 }}>{u} / {p}</div>
              <div style={{ fontSize: 10, color: 'var(--t3)' }}>{desc}</div>
            </button>
          ))}
        </div>

        {/* ── APS info strip ── */}
        <div style={{ marginTop: 14, padding: '12px 16px', background: 'var(--bg1)', border: '1px solid var(--bd)', borderRadius: 9, display: 'flex', gap: 12, alignItems: 'flex-start' }}>
          <div style={{ width: 7, height: 7, borderRadius: '50%', background: 'var(--aps)', marginTop: 4, flexShrink: 0, animation: 'pulse 2s infinite' }} />
          <div>
            <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--aps)', marginBottom: 4 }}>Autodesk Platform Services (APS)</div>
            <div style={{ fontSize: 11, color: 'var(--t3)', lineHeight: 1.7 }}>
              JWT Auth · Role-scoped tokens · 2-hour TTL<br />
              OBJ &amp; STL rendered via GuiViewer3D (env: Local)
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Spinner() {
  return (
    <span style={{
      width: 14, height: 14, display: 'inline-block',
      border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff',
      borderRadius: '50%', animation: 'spin .8s linear infinite',
    }} />
  )
}

const lbl = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'var(--t3)', letterSpacing: '.08em',
  textTransform: 'uppercase', marginBottom: 6,
}
const inp = {
  width: '100%', background: 'var(--bg3)',
  border: '1px solid var(--bd)', borderRadius: 8,
  color: 'var(--t1)', padding: '10px 14px',
  fontSize: 13, outline: 'none', transition: 'border .2s',
}
