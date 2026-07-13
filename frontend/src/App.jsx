import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import { ThemeProvider, useTheme } from './context/ThemeContext'
import LoginPage   from './components/Auth/LoginPage'
import Navbar      from './components/Layout/Navbar'
import GalleryPage from './components/Gallery/GalleryPage'
import AdminDash   from './components/Admin/AdminDash'
import ViewerPage  from './components/Viewer/ViewerPage'

function AppShell() {
  const { user, ready }                 = useAuth()
  const { isDark }                      = useTheme()
  const [page,        setPage]          = useState(null)
  const [activeModel, setActiveModel]   = useState(null)

  useEffect(() => {
    if (user) setPage(user.role === 'admin' ? 'admin' : 'gallery')
  }, [user])

  /* Splash */
  if (!ready) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        background: 'var(--bg0)', gap: 20,
      }}>
        <div style={{ position: 'relative', width: 52, height: 52 }}>
          <div style={{ position: 'absolute', inset: 0, border: '2.5px solid var(--bd)', borderTopColor: 'var(--aps)', borderRadius: '50%', animation: 'spin .9s linear infinite' }} />
          <div style={{ position: 'absolute', inset: 10, border: '2px solid var(--bd)', borderBottomColor: 'var(--teal)', borderRadius: '50%', animation: 'spin 1.5s linear infinite reverse' }} />
        </div>
        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--t2)' }}>Initialising Autodesk Vault…</p>
      </div>
    )
  }

  if (!user) return <LoginPage />

  const openViewer  = (m) => { setActiveModel(m);    setPage('viewer')  }
  const closeViewer = ()  => { setActiveModel(null); setPage(user.role === 'admin' ? 'admin' : 'gallery') }
  const navigate    = (p) => { setActiveModel(null); setPage(p) }

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', flexDirection: 'column',
      background: 'var(--bg0)',
    }}>
      <Navbar page={page} navigate={navigate} />
      <main style={{ flex: 1, overflowY: 'auto', background: 'var(--bg0)' }}>
        {page === 'viewer'  && activeModel            && <ViewerPage  model={activeModel} onBack={closeViewer} />}
        {page === 'gallery'                           && <GalleryPage onView={openViewer} />}
        {page === 'admin'   && user.role === 'admin'  && <AdminDash   onView={openViewer} />}
      </main>
    </div>
  )
}

export default function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <AppShell />
      </AuthProvider>
    </ThemeProvider>
  )
}
