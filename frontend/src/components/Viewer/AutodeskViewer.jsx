import { useEffect, useRef, useState } from 'react'

/**
 * AutodeskViewer
 * ──────────────
 * Loads the Autodesk Platform Services Viewer SDK (viewer3D.min.js 7.x),
 * creates a full GuiViewer3D with all native toolbar extensions, and
 * opens a local OBJ/STL file served from the Express backend.
 *
 * This produces the same UI as:
 * https://codepen.io/autodesk-platform-services/pen/MWqmXxG
 *
 * Supported file formats for local (env:"Local") rendering:
 *   ✅  OBJ  (.obj)  — Wavefront 3D Object
 *   ✅  STL  (.stl)  — ASCII Stereolithography
 *
 * For RVT / DWG / IFC / NWD / FBX you would need the
 * Model Derivative API (cloud translation to SVF2) — not required here.
 */

let _sdkPromise = null

function loadViewerSDK() {
  if (_sdkPromise) return _sdkPromise
  if (window.Autodesk?.Viewing) {
    _sdkPromise = Promise.resolve(window.Autodesk.Viewing)
    return _sdkPromise
  }
  _sdkPromise = new Promise((resolve, reject) => {
    // CSS already loaded in index.html
    const js = document.createElement('script')
    js.src = 'https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js'
    js.onload  = () =>
      window.Autodesk?.Viewing
        ? resolve(window.Autodesk.Viewing)
        : reject(new Error('Autodesk.Viewing namespace not found after load'))
    js.onerror = () => reject(new Error('Failed to load APS Viewer SDK'))
    document.head.appendChild(js)
  })
  return _sdkPromise
}

const STATUS = {
  IDLE:    'idle',
  LOADING: 'loading',
  READY:   'ready',
  ERROR:   'error',
}

export default function AutodeskViewer({ fileUrl, modelName }) {
  const containerRef = useRef(null)
  const viewerRef    = useRef(null)
  const [status, setStatus]   = useState(STATUS.IDLE)
  const [errMsg, setErrMsg]   = useState('')

  useEffect(() => {
    if (!fileUrl) return
    let cancelled = false
    setStatus(STATUS.LOADING)
    setErrMsg('')

    loadViewerSDK()
      .then(AV => {
        if (cancelled) return

        // Initialise with env:"Local" — no OAuth / URN needed
        const options = {
          env:    'Local',
          api:    'derivativeV2',
          useADP: false,
        }

        AV.Initializer(options, () => {
          if (cancelled) return

          const container = containerRef.current
          if (!container) return

          // GuiViewer3D gives the FULL Autodesk toolbar identical to the CodePen
          const viewer = new AV.GuiViewer3D(container, {
            theme:      'dark-theme',
            extensions: [
              'Autodesk.Viewing.FusionOrbit',       // Full orbit
              'Autodesk.DefaultTools.NavTools',      // Pan/Zoom/Home
              'Autodesk.Viewing.MarkupsGui',         // Markup tools
              'Autodesk.Measure',                    // Measure tool
              'Autodesk.Section',                    // Section planes
            ],
          })

          const startCode = viewer.start()
          if (startCode > 0) {
            if (!cancelled) {
              setStatus(STATUS.ERROR)
              setErrMsg(`Viewer start() returned code ${startCode}`)
            }
            return
          }

          viewerRef.current = viewer

          // Load the OBJ/STL file directly from the backend URL
          viewer.loadModel(
            fileUrl,
            { keepCurrentModels: false },
            /* onSuccess */ () => {
              if (!cancelled) setStatus(STATUS.READY)
            },
            /* onError */ (errorCode, errorMessage) => {
              console.error('APS loadModel error:', errorCode, errorMessage)
              if (!cancelled) {
                setStatus(STATUS.ERROR)
                setErrMsg(`Cannot load model: ${errorMessage || errorCode}`)
              }
            }
          )
        })
      })
      .catch(err => {
        console.error('APS SDK error:', err.message)
        if (!cancelled) {
          setStatus(STATUS.ERROR)
          setErrMsg(err.message)
        }
      })

    return () => {
      cancelled = true
      try { viewerRef.current?.finish() } catch {}
      viewerRef.current = null
    }
  }, [fileUrl])

  return (
    <div style={{ width: '100%', height: '100%', position: 'relative', background: '#08111f' }}>

      {/* APS Viewer DOM mount point — always in DOM */}
      <div
        ref={containerRef}
        id="aps-viewer-container"
        style={{
          width:   '100%',
          height:  '100%',
          display: status === STATUS.READY ? 'block' : 'none',
        }}
      />

      {/* ── Loading overlay ── */}
      {status === STATUS.LOADING && (
        <div style={overlayStyle}>
          <div style={{ position: 'relative', width: 60, height: 60, marginBottom: 20 }}>
            <div style={spinnerOuter} />
            <div style={spinnerInner} />
            <div style={spinnerLogo}>
              <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
                <path d="M9 1.5L16 5.5V12.5L9 16.5L2 12.5V5.5Z"
                  stroke="#0696d7" strokeWidth="1.3" fill="none" />
                <circle cx="9" cy="9" r="2.5" fill="#0696d7" />
              </svg>
            </div>
          </div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#ddeeff', marginBottom: 6 }}>
            Loading Autodesk Viewer
          </p>
          <p style={{ fontSize: 12, color: '#2d5070', marginBottom: 16 }}>
            {modelName || 'Preparing 3D model…'}
          </p>
          <div style={sdkBadge}>
            <div style={sdkDot} />
            <span style={{ fontSize: 11, fontWeight: 700, color: '#0696d7' }}>
              AUTODESK APS · viewer3D.min.js 7.x
            </span>
          </div>
          <p style={{ fontSize: 11, color: '#2d5070', marginTop: 12 }}>
            OBJ &amp; STL rendered via Autodesk GuiViewer3D (env: Local)
          </p>
        </div>
      )}

      {/* ── Error overlay ── */}
      {status === STATUS.ERROR && (
        <div style={overlayStyle}>
          <div style={{ fontSize: 40, marginBottom: 16 }}>⚠️</div>
          <p style={{ fontSize: 15, fontWeight: 600, color: '#ef4444', marginBottom: 8 }}>
            Viewer Error
          </p>
          <p style={{ fontSize: 12, color: '#2d5070', maxWidth: 340, textAlign: 'center', lineHeight: 1.7 }}>
            {errMsg}
          </p>
          <p style={{ fontSize: 11, color: '#2d5070', marginTop: 12 }}>
            Ensure the backend is running and the file is accessible at:<br />
            <code style={{ color: '#0696d7', fontSize: 10 }}>{fileUrl}</code>
          </p>
        </div>
      )}

      {/* ── "Ready" engine badge ── */}
      {status === STATUS.READY && (
        <div style={{
          position: 'absolute', top: 12, right: 14, zIndex: 200,
          display: 'flex', alignItems: 'center', gap: 7,
          padding: '5px 13px',
          background: 'rgba(8,17,31,.88)',
          border: '1px solid #1e3550',
          borderRadius: 20,
          backdropFilter: 'blur(8px)',
        }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: '#0696d7', animation: 'pulse 2s infinite' }} />
          <span style={{ fontSize: 10, fontWeight: 700, letterSpacing: '.06em', color: '#0696d7' }}>
            AUTODESK APS VIEWER
          </span>
        </div>
      )}
    </div>
  )
}

/* ── Styles ── */
const overlayStyle = {
  position: 'absolute', inset: 0,
  display: 'flex', flexDirection: 'column',
  alignItems: 'center', justifyContent: 'center',
  background: '#08111f', zIndex: 10,
}
const spinnerOuter = {
  position: 'absolute', inset: 0,
  border: '2.5px solid #1e3550', borderTopColor: '#0696d7',
  borderRadius: '50%', animation: 'spin 1s linear infinite',
}
const spinnerInner = {
  position: 'absolute', inset: 9,
  border: '2px solid #1e3550', borderBottomColor: '#00d2be',
  borderRadius: '50%', animation: 'spin 1.6s linear infinite reverse',
}
const spinnerLogo = {
  position: 'absolute', inset: 0,
  display: 'flex', alignItems: 'center', justifyContent: 'center',
}
const sdkBadge = {
  display: 'flex', alignItems: 'center', gap: 8,
  padding: '6px 16px',
  background: 'rgba(6,150,215,.08)',
  border: '1px solid rgba(6,150,215,.22)',
  borderRadius: 24,
}
const sdkDot = {
  width: 6, height: 6, borderRadius: '50%',
  background: '#0696d7', animation: 'pulse 1.4s infinite',
}
