import { useState, useEffect } from 'react'
import { AuthProvider, useAuth } from './context/AuthContext'
import LoginPage  from './components/Auth/LoginPage'
import Navbar     from './components/Layout/Navbar'
import GalleryPage from './components/Gallery/GalleryPage'
import AdminDash  from './components/Admin/AdminDash'
import ViewerPage from './components/Viewer/ViewerPage'

/* ── Inner shell (needs auth context) ── */
function AppShell() {
  const { user, ready } = useAuth()
  const [page,        setPage]        = useState(null)
  const [activeModel, setActiveModel] = useState(null)

  // Set default page after login
  useEffect(() => {
    if (user) {
      // Viewer role always lands on gallery; admin lands on dashboard
      setPage(user.role === 'admin' ? 'admin' : 'gallery')
    }
  }, [user])

  // ── Splash (session restore in progress) ──
  if (!ready) {
    return (
      <div style={{
        minHeight: '100vh', display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center', background: 'var(--bg0)', gap: 20,
      }}>
        <div style={{ position: 'relative', width: 52, height: 52 }}>
          <div style={{ position: 'absolute', inset: 0, border: '2.5px solid var(--bd)', borderTopColor: 'var(--aps)', borderRadius: '50%', animation: 'spin .9s linear infinite' }} />
          <div style={{ position: 'absolute', inset: 10, border: '2px solid var(--bd)', borderBottomColor: 'var(--teal)', borderRadius: '50%', animation: 'spin 1.5s linear infinite reverse' }} />
        </div>
        <p style={{ fontSize: 14, fontWeight: 500, color: 'var(--t2)' }}>Initialising Autodesk Vault…</p>
      </div>
    )
  }

  // ── Not authenticated → Login ──
  if (!user) return <LoginPage />

  // ── Navigation helpers ──
  const openViewer  = (model) => { setActiveModel(model); setPage('viewer') }
  const closeViewer = ()      => { setActiveModel(null);  setPage(user.role === 'admin' ? 'admin' : 'gallery') }
  const navigate    = (p)     => { setActiveModel(null);  setPage(p) }

  // ── Authenticated shell ──
  return (
    <div style={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', background: 'var(--bg0)' }}>
      {/* Sticky top navbar */}
      <Navbar page={page} navigate={navigate} />

      {/* Page content */}
      <main style={{ flex: 1, overflowY: 'auto' }}>
        {page === 'viewer'  && activeModel              && <ViewerPage  model={activeModel} onBack={closeViewer} />}
        {page === 'gallery'                             && <GalleryPage onView={openViewer} />}
        {page === 'admin'   && user.role === 'admin'    && <AdminDash   onView={openViewer} />}
      </main>
    </div>
  )
}

/* ── Root export ── */
export default function App() {
  return (
    <AuthProvider>
      <AppShell />
    </AuthProvider>
  )
}
