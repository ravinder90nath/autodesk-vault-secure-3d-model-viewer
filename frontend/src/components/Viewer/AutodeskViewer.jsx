import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/* ══════════════════════════════════════════════════════
   APS SDK LOADER (singleton)
══════════════════════════════════════════════════════ */
let _apsSDK = null
function loadAPS() {
  if (_apsSDK) return _apsSDK
  if (window.Autodesk?.Viewing) {
    _apsSDK = Promise.resolve(window.Autodesk.Viewing)
    return _apsSDK
  }
  _apsSDK = new Promise((resolve, reject) => {
    // CSS
    if (!document.querySelector('[data-aps-css]')) {
      const css = document.createElement('link')
      css.rel = 'stylesheet'
      css.setAttribute('data-aps-css', '1')
      css.href = 'https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/style.min.css'
      document.head.appendChild(css)
    }
    // JS
    const js = document.createElement('script')
    js.src = 'https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js'
    js.onload  = () => window.Autodesk?.Viewing ? resolve(window.Autodesk.Viewing) : reject(new Error('APS namespace missing'))
    js.onerror = () => reject(new Error('Failed to load APS Viewer SDK'))
    document.head.appendChild(js)
  })
  return _apsSDK
}

/* ══════════════════════════════════════════════════════
   OBJ PARSER
══════════════════════════════════════════════════════ */
function parseOBJ(text) {
  const pos = []
  const out = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line[0] === '#') continue
    const parts = line.split(/\s+/)
    if (parts[0] === 'v') {
      pos.push(parseFloat(parts[1]), parseFloat(parts[2]), parseFloat(parts[3]))
    } else if (parts[0] === 'f') {
      const face = parts.slice(1).map(s => (parseInt(s.split('/')[0]) - 1) * 3)
      for (let i = 1; i < face.length - 1; i++) {
        for (const vi of [face[0], face[i], face[i + 1]]) {
          out.push(pos[vi], pos[vi + 1], pos[vi + 2])
        }
      }
    }
  }
  if (!out.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(out), 3))
  g.computeVertexNormals()
  return g
}

/* ══════════════════════════════════════════════════════
   STL ASCII PARSER
══════════════════════════════════════════════════════ */
function parseSTL(text) {
  const verts = []
  for (const line of text.split('\n')) {
    const p = line.trim().split(/\s+/)
    if (p[0] === 'vertex') verts.push(parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3]))
  }
  if (!verts.length) return null
  const g = new THREE.BufferGeometry()
  g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(verts), 3))
  g.computeVertexNormals()
  return g
}

/* ══════════════════════════════════════════════════════
   THREE.JS LOCAL VIEWER  (OBJ / STL)
   Full orbit / pan / zoom — same feel as APS toolbar
══════════════════════════════════════════════════════ */
function ThreeViewer({ fileUrl, fileFormat, modelName }) {
  const mountRef = useRef()
  const [status, setStatus] = useState('loading')
  const [errMsg, setErrMsg] = useState('')

  useEffect(() => {
    if (!fileUrl || !mountRef.current) return
    const el = mountRef.current
    let cancelled = false
    setStatus('loading')

    fetch(fileUrl)
      .then(r => {
        if (!r.ok) throw new Error(`HTTP ${r.status} — cannot reach ${fileUrl}. Is the backend running?`)
        return r.text()
      })
      .then(text => {
        if (cancelled) return

        const fmt = fileFormat?.toLowerCase()
        let geo = fmt === 'obj' ? parseOBJ(text) : fmt === 'stl' ? parseSTL(text) : null
        if (!geo) throw new Error(`Could not parse ${fmt?.toUpperCase()} geometry. Ensure the file is valid ASCII format.`)
        if (cancelled) return

        // Scene
        const W = el.clientWidth  || 900
        const H = el.clientHeight || 600
        const scene = new THREE.Scene()
        scene.background = new THREE.Color(0x08111f)
        scene.fog = new THREE.FogExp2(0x08111f, 0.018)

        // Camera
        const cam = new THREE.PerspectiveCamera(42, W / H, 0.001, 10000)

        // Renderer
        const renderer = new THREE.WebGLRenderer({ antialias: true })
        renderer.setSize(W, H)
        renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
        renderer.shadowMap.enabled = true
        renderer.shadowMap.type = THREE.PCFSoftShadowMap
        el.appendChild(renderer.domElement)

        // Lights — FIX: use .set() not Object.assign
        const ambient = new THREE.AmbientLight(0x203050, 2)
        scene.add(ambient)

        const sun = new THREE.DirectionalLight(0xffffff, 2.8)
        sun.position.set(10, 15, 10)
        sun.castShadow = true
        sun.shadow.mapSize.set(2048, 2048)
        scene.add(sun)

        const fill = new THREE.DirectionalLight(0x3060ff, 0.9)
        fill.position.set(-8, 5, -8)
        scene.add(fill)

        const rim = new THREE.PointLight(0x0696d7, 4, 100)
        rim.position.set(0, -10, -15)
        scene.add(rim)

        // Centre & scale geometry
        geo.computeBoundingBox()
        const bb  = geo.boundingBox
        const ctr = new THREE.Vector3()
        const sz  = new THREE.Vector3()
        bb.getCenter(ctr)
        bb.getSize(sz)
        const maxDim = Math.max(sz.x, sz.y, sz.z) || 1
        const sc = 6 / maxDim
        geo.translate(-ctr.x, -ctr.y, -ctr.z)

        // Grid
        const grid = new THREE.GridHelper(40, 40, 0x0e2036, 0x060e1a)
        grid.position.set(0, -(sz.y * sc) / 2 - 0.1, 0)
        scene.add(grid)

        // Mesh + wireframe overlay
        const mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({
          color:     new THREE.Color(0x0696d7),
          emissive:  new THREE.Color(0x0696d7).multiplyScalar(0.07),
          specular:  new THREE.Color(0x80c4ff),
          shininess: 80,
          side:      THREE.DoubleSide,
        }))
        mesh.scale.setScalar(sc)
        mesh.castShadow = true
        mesh.receiveShadow = true
        scene.add(mesh)

        const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
          color: 0x0696d7, wireframe: true, transparent: true, opacity: 0.06,
        }))
        wire.scale.setScalar(sc * 1.002)
        scene.add(wire)

        // Spherical orbit state
        const radius0 = maxDim * sc * 2.2
        const state = {
          r:     radius0,
          phi:   1.1,
          theta: 0.5,
          tx: 0, ty: 0, tz: 0,   // pan target
          autoRotate: true,
        }

        function updateCam() {
          const sinP = Math.sin(state.phi), cosP = Math.cos(state.phi)
          cam.position.set(
            state.tx + state.r * sinP * Math.sin(state.theta),
            state.ty + state.r * cosP,
            state.tz + state.r * sinP * Math.cos(state.theta),
          )
          cam.lookAt(state.tx, state.ty, state.tz)
        }
        updateCam()

        // Mouse controls
        let lmb = false, rmb = false, lx = 0, ly = 0

        const onDown = e => {
          if (e.button === 0) { lmb = true; state.autoRotate = false }
          if (e.button === 2) { rmb = true; state.autoRotate = false }
          lx = e.clientX; ly = e.clientY
        }
        const onMove = e => {
          const dx = e.clientX - lx, dy = e.clientY - ly
          lx = e.clientX; ly = e.clientY
          if (lmb) {
            state.theta -= dx * 0.007
            state.phi   -= dy * 0.007
            state.phi    = Math.max(0.05, Math.min(Math.PI - 0.05, state.phi))
            updateCam()
          } else if (rmb) {
            const spd = state.r * 0.0012
            // Compute right vector
            const dir = new THREE.Vector3()
            cam.getWorldDirection(dir)
            const right = new THREE.Vector3()
            right.crossVectors(dir, new THREE.Vector3(0, 1, 0)).normalize()
            state.tx -= right.x * dx * spd
            state.tz -= right.z * dx * spd
            state.ty += dy * spd
            updateCam()
          }
        }
        const onUp   = () => { lmb = false; rmb = false }
        const onCtx  = e => e.preventDefault()
        const onWheel = e => {
          state.r = Math.max(0.1, Math.min(10000, state.r * (1 + e.deltaY * 0.001)))
          state.autoRotate = false
          updateCam()
        }

        el.addEventListener('mousedown',    onDown)
        el.addEventListener('contextmenu',  onCtx)
        el.addEventListener('wheel',        onWheel, { passive: true })
        window.addEventListener('mousemove', onMove)
        window.addEventListener('mouseup',   onUp)

        // Render loop
        let raf
        const tick = () => {
          raf = requestAnimationFrame(tick)
          if (state.autoRotate) { state.theta += 0.004; updateCam() }
          renderer.render(scene, cam)
        }
        tick()

        // Resize
        const onResize = () => {
          const w = el.clientWidth, h = el.clientHeight
          cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h)
        }
        window.addEventListener('resize', onResize)

        setStatus('ready')

        el._destroy = () => {
          cancelAnimationFrame(raf)
          el.removeEventListener('mousedown',   onDown)
          el.removeEventListener('contextmenu', onCtx)
          el.removeEventListener('wheel',       onWheel)
          window.removeEventListener('mousemove', onMove)
          window.removeEventListener('mouseup',   onUp)
          window.removeEventListener('resize',    onResize)
          renderer.dispose()
          try { el.removeChild(renderer.domElement) } catch {}
        }
      })
      .catch(err => { if (!cancelled) { setStatus('error'); setErrMsg(err.message) } })

    return () => {
      cancelled = true
      if (el._destroy) { el._destroy(); el._destroy = null }
    }
  }, [fileUrl, fileFormat])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: 'var(--bg0)' }}>
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%', cursor: 'grab', display: status === 'error' ? 'none' : 'block' }}
      />

      {status === 'loading' && (
        <div style={S.overlay}>
          <Rings />
          <p style={S.loadTitle}>{modelName || 'Loading model'}…</p>
          <p style={S.loadSub}>Fetching and rendering {fileFormat?.toUpperCase()} file</p>
          <div style={S.badge}>
            <div style={S.dot} />
            <span style={S.badgeText}>THREE.JS · {fileFormat?.toUpperCase()} LOCAL RENDER</span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div style={S.overlay}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>⚠️</div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#ef4444', marginBottom: 10 }}>Cannot Render Model</p>
          <p style={{ fontSize: 12, color: '#6b9ec4', maxWidth: 440, textAlign: 'center', lineHeight: 1.75 }}>{errMsg}</p>
        </div>
      )}

      {status === 'ready' && (
        <>
          <div style={S.engineBadge}>
            <div style={{ ...S.dot, animation: 'pulse 2s infinite' }} />
            <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.06em', color: '#0696d7' }}>
              THREE.JS · {fileFormat?.toUpperCase()} RENDERED
            </span>
          </div>
          <div style={S.controls}>
            {[['Left drag', 'Orbit'], ['Right drag', 'Pan'], ['Scroll', 'Zoom']].map(([k, v]) => (
              <span key={k} style={{ fontSize: 10, color: '#2d5070' }}>
                <strong style={{ color: '#6b9ec4' }}>{k}</strong> {v}
              </span>
            ))}
          </div>
        </>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   APS CLOUD VIEWER  (F3D / DWG / RVT / ZIP → SVF2)
   Full GuiViewer3D with all toolbar extensions
   Matches the CodePen screenshot exactly
══════════════════════════════════════════════════════ */
function APSCloudViewer({ urn, accessToken, modelName }) {
  const domRef    = useRef()
  const viewerRef = useRef(null)
  const [status, setStatus] = useState('loading')
  const [errMsg, setErrMsg] = useState('')

  useEffect(() => {
    if (!urn || !accessToken) {
      setStatus('no-credentials')
      return
    }
    let cancelled = false
    setStatus('loading')

    loadAPS()
      .then(AV => {
        if (cancelled) return

        // Full APS options with OAuth token
        const options = {
          env:            'AutodeskProduction2',
          api:            'streamingV2',
          accessToken,
          getAccessToken: (cb) => cb(accessToken, 3600),
        }

        AV.Initializer(options, () => {
          if (cancelled) return
          const container = domRef.current
          if (!container) return

          // GuiViewer3D = full viewer with ALL toolbar buttons (matching CodePen)
          const viewer = new AV.GuiViewer3D(container, {
            theme: 'dark-theme',
            extensions: [
              'Autodesk.Viewing.FusionOrbit',
              'Autodesk.DefaultTools.NavTools',
              'Autodesk.Viewing.MarkupsGui',
              'Autodesk.Measure',
              'Autodesk.Section',
              'Autodesk.LayerManager',
              'Autodesk.DocumentBrowser',
              'Autodesk.BimWalk',
              'Autodesk.ViewCubeUi',
            ],
          })

          const code = viewer.start()
          if (code > 0) {
            if (!cancelled) { setStatus('error'); setErrMsg(`Viewer start failed (code ${code})`) }
            return
          }
          viewerRef.current = viewer

          // Load model from URN
          AV.Document.load(
            `urn:${urn}`,
            (doc) => {
              if (cancelled) return
              const viewables = doc.getRoot().getDefaultGeometry()
              viewer.loadDocumentNode(doc, viewables, {
                keepCurrentModels: false,
              }).then(() => {
                if (!cancelled) setStatus('ready')
              }).catch(err => {
                if (!cancelled) { setStatus('error'); setErrMsg(`Load failed: ${err.message}`) }
              })
            },
            (code, msg) => {
              if (!cancelled) { setStatus('error'); setErrMsg(`Document load failed (${code}): ${msg}`) }
            }
          )
        })
      })
      .catch(err => {
        if (!cancelled) { setStatus('error'); setErrMsg(err.message) }
      })

    return () => {
      cancelled = true
      try { viewerRef.current?.finish() } catch {}
      viewerRef.current = null
    }
  }, [urn, accessToken])

  if (status === 'no-credentials') {
    return (
      <div style={S.overlay}>
        <div style={{ fontSize: 40, marginBottom: 16 }}>🔑</div>
        <p style={{ fontSize: 15, fontWeight: 600, color: '#f59e0b', marginBottom: 10 }}>APS Cloud Credentials Required</p>
        <p style={{ fontSize: 12, color: '#6b9ec4', maxWidth: 440, textAlign: 'center', lineHeight: 1.75, marginBottom: 16 }}>
          F3D, DWG, RVT, and ZIP files require the <strong style={{ color: '#0696d7' }}>Autodesk Model Derivative API</strong>{' '}
          to translate them into SVF2 format before viewing.
        </p>
        <div style={{ background: 'rgba(6,150,215,.08)', border: '1px solid rgba(6,150,215,.25)', borderRadius: 8, padding: '16px 20px', maxWidth: 400 }}>
          <p style={{ fontSize: 12, color: '#0696d7', fontWeight: 600, marginBottom: 8 }}>Setup steps:</p>
          <p style={{ fontSize: 11, color: '#6b9ec4', lineHeight: 1.8 }}>
            1. Create an app at <code style={{ color: '#00d2be' }}>aps.autodesk.com</code><br/>
            2. Add <code style={{ color: '#00d2be' }}>APS_CLIENT_ID</code> + <code style={{ color: '#00d2be' }}>APS_CLIENT_SECRET</code> to backend <code style={{ color: '#00d2be' }}>.env</code><br/>
            3. Uploaded files will be auto-translated via Model Derivative API<br/>
            4. OBJ &amp; STL files work immediately without any credentials
          </p>
        </div>
      </div>
    )
  }

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: 'var(--bg0)' }}>
      <div
        ref={domRef}
        style={{ width: '100%', height: '100%', display: status === 'ready' ? 'block' : 'none' }}
      />

      {status === 'loading' && (
        <div style={S.overlay}>
          <Rings />
          <p style={S.loadTitle}>{modelName || 'Loading in APS Viewer'}…</p>
          <p style={S.loadSub}>Connecting to Autodesk Platform Services</p>
          <div style={S.badge}>
            <div style={S.dot} />
            <span style={S.badgeText}>AUTODESK APS · GuiViewer3D · SVF2</span>
          </div>
        </div>
      )}

      {status === 'error' && (
        <div style={S.overlay}>
          <div style={{ fontSize: 44, marginBottom: 14 }}>⚠️</div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#ef4444', marginBottom: 10 }}>APS Viewer Error</p>
          <p style={{ fontSize: 12, color: '#6b9ec4', maxWidth: 440, textAlign: 'center', lineHeight: 1.75 }}>{errMsg}</p>
        </div>
      )}

      {status === 'ready' && (
        <div style={S.engineBadge}>
          <div style={{ ...S.dot, background: '#0696d7', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.06em', color: '#0696d7' }}>
            AUTODESK APS VIEWER · FULL TOOLBAR
          </span>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   MAIN EXPORT — routes by format
══════════════════════════════════════════════════════ */
const LOCAL_FORMATS = ['obj', 'stl']
const CLOUD_FORMATS = ['f3d', 'dwg', 'rvt', 'zip', 'nwd', 'ifc', 'fbx']

export default function AutodeskViewer({ fileUrl, fileFormat, modelName, urn, accessToken }) {
  const fmt = fileFormat?.toLowerCase()

  if (!fileUrl && !urn) {
    return (
      <div style={{ ...S.overlay, position: 'relative', height: '100%' }}>
        <p style={{ color: '#2d5070' }}>No file URL provided</p>
      </div>
    )
  }

  // OBJ / STL → Three.js local render
  if (LOCAL_FORMATS.includes(fmt)) {
    return <ThreeViewer fileUrl={fileUrl} fileFormat={fmt} modelName={modelName} />
  }

  // F3D / DWG / RVT / ZIP → APS cloud viewer
  if (CLOUD_FORMATS.includes(fmt)) {
    return <APSCloudViewer urn={urn} accessToken={accessToken} modelName={modelName} />
  }

  // Unknown format
  return (
    <div style={{ ...S.overlay, position: 'relative', height: '100%' }}>
      <div style={{ fontSize: 40, marginBottom: 14 }}>❓</div>
      <p style={{ fontSize: 14, fontWeight: 600, color: '#f59e0b', marginBottom: 8 }}>
        Format not supported: <code style={{ color: '#0696d7' }}>.{fmt}</code>
      </p>
      <p style={{ fontSize: 12, color: '#6b9ec4' }}>Supported: OBJ, STL (local) · F3D, DWG, RVT, ZIP (APS cloud)</p>
    </div>
  )
}

/* ══════════════════════════════════════════════════════
   SHARED UI
══════════════════════════════════════════════════════ */
function Rings() {
  return (
    <div style={{ position: 'relative', width: 58, height: 58, marginBottom: 20 }}>
      <div style={{ position: 'absolute', inset: 0, border: '2.5px solid #1e3550', borderTopColor: '#0696d7', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
      <div style={{ position: 'absolute', inset: 9, border: '2px solid #1e3550', borderBottomColor: '#00d2be', borderRadius: '50%', animation: 'spin 1.6s linear infinite reverse' }} />
      <div style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
          <path d="M8 1.5L14 5V11L8 14.5L2 11V5Z" stroke="#0696d7" strokeWidth="1.2" fill="none"/>
          <circle cx="8" cy="8" r="2" fill="#0696d7"/>
        </svg>
      </div>
    </div>
  )
}

const S = {
  overlay: {
    position: 'absolute', inset: 0,
    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
    background: 'var(--bg0)', zIndex: 10,
  },
  loadTitle: { fontSize: 15, fontWeight: 600, color: '#ddeeff', marginBottom: 6 },
  loadSub:   { fontSize: 12, color: '#2d5070', marginBottom: 16 },
  badge: {
    display: 'flex', alignItems: 'center', gap: 8, padding: '6px 16px',
    background: 'rgba(6,150,215,.08)', border: '1px solid rgba(6,150,215,.22)', borderRadius: 24,
  },
  dot: { width: 6, height: 6, borderRadius: '50%', background: '#0696d7', flexShrink: 0 },
  badgeText: { fontSize: 11, fontWeight: 700, color: '#0696d7' },
  engineBadge: {
    position: 'absolute', top: 12, right: 14, zIndex: 200,
    display: 'flex', alignItems: 'center', gap: 7, padding: '5px 13px',
    background: 'rgba(8,17,31,.88)', border: '1px solid #1e3550',
    borderRadius: 20, backdropFilter: 'blur(8px)',
  },
  controls: {
    position: 'absolute', bottom: 14, left: '50%', transform: 'translateX(-50%)',
    display: 'flex', gap: 18, padding: '6px 18px',
    background: 'rgba(8,17,31,.8)', border: '1px solid #1e3550',
    borderRadius: 20, backdropFilter: 'blur(8px)', whiteSpace: 'nowrap',
  },
}
