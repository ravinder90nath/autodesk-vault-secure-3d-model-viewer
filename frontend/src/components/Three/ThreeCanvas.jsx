import { useEffect, useRef, useState } from 'react'
import * as THREE from 'three'

/* ═══════════════════════════════════════════════════
   OBJ PARSER
═══════════════════════════════════════════════════ */
function parseOBJ(text) {
  const pos = []
  const out = []
  for (const raw of text.split('\n')) {
    const line = raw.trim()
    if (!line || line[0] === '#') continue
    const p = line.split(/\s+/)
    if (p[0] === 'v') {
      pos.push(parseFloat(p[1]), parseFloat(p[2]), parseFloat(p[3]))
    } else if (p[0] === 'f') {
      const face = p.slice(1).map(s => (parseInt(s.split('/')[0]) - 1) * 3)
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

/* ═══════════════════════════════════════════════════
   STL ASCII PARSER
═══════════════════════════════════════════════════ */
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

/* ═══════════════════════════════════════════════════
   PLACEHOLDER GEOMETRY (for cloud formats / load error)
═══════════════════════════════════════════════════ */
function placeholderGeo(format) {
  const f = (format || 'obj').toLowerCase()
  if (f === 'f3d') return new THREE.SphereGeometry(1.1, 36, 36)
  if (f === 'dwg') return new THREE.BoxGeometry(1.4, 1.4, 1.4)
  if (f === 'rvt') return new THREE.CylinderGeometry(0.7, 0.9, 1.8, 32)
  if (f === 'zip') return new THREE.OctahedronGeometry(1.3)
  return new THREE.TorusKnotGeometry(0.7, 0.25, 80, 14)
}

/* ═══════════════════════════════════════════════════
   THREE SCENE BUILDER — shared logic
═══════════════════════════════════════════════════ */
function buildScene(el, geo, color) {
  const W = el.clientWidth  || 240
  const H = el.clientHeight || 160

  const scene = new THREE.Scene()
  scene.background = new THREE.Color(0x0c1622)

  const cam = new THREE.PerspectiveCamera(46, W / H, 0.01, 500)

  const renderer = new THREE.WebGLRenderer({ antialias: true })
  renderer.setSize(W, H)
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.shadowMap.type = THREE.PCFSoftShadowMap
  el.appendChild(renderer.domElement)

  const hexCol = parseInt((color || '#0696d7').replace('#', ''), 16)

  // Lights
  scene.add(new THREE.AmbientLight(0x182840, 2.2))
  const key = new THREE.DirectionalLight(0xffffff, 2.4)
  key.position.set(4, 8, 6); key.castShadow = true; scene.add(key)
  const fill = new THREE.DirectionalLight(0x3060a0, 0.8)
  fill.position.set(-5, 3, -5); scene.add(fill)
  const rim = new THREE.PointLight(hexCol, 3.5, 18)
  rim.position.set(0, -5, -6); scene.add(rim)

  // Centre & scale geometry
  geo.computeBoundingBox()
  const bb  = geo.boundingBox
  const ctr = new THREE.Vector3()
  const sz  = new THREE.Vector3()
  bb.getCenter(ctr); bb.getSize(sz)
  const maxDim = Math.max(sz.x, sz.y, sz.z) || 1
  const sc = 2.6 / maxDim
  geo.translate(-ctr.x, -ctr.y, -ctr.z)

  // Position camera based on model size
  cam.position.set(0, 0.6, maxDim * sc * 1.8)
  cam.lookAt(0, 0, 0)

  // Solid mesh
  const mat = new THREE.MeshPhongMaterial({
    color:    hexCol,
    emissive: new THREE.Color(hexCol).multiplyScalar(0.06),
    specular: new THREE.Color(0x80d0ff),
    shininess: 85,
    side: THREE.DoubleSide,
  })
  const mesh = new THREE.Mesh(geo, mat)
  mesh.scale.setScalar(sc); mesh.castShadow = true; scene.add(mesh)

  // Subtle wireframe overlay
  const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
    color: hexCol, wireframe: true, transparent: true, opacity: 0.06,
  }))
  wire.scale.setScalar(sc * 1.003); scene.add(wire)

  // Render loop — slow auto-spin
  let raf
  const tick = () => {
    raf = requestAnimationFrame(tick)
    mesh.rotation.y += 0.008
    wire.rotation.y += 0.008
    renderer.render(scene, cam)
  }
  tick()

  // Resize
  const onResize = () => {
    const w = el.clientWidth, h = el.clientHeight
    cam.aspect = w / h; cam.updateProjectionMatrix(); renderer.setSize(w, h)
  }
  window.addEventListener('resize', onResize)

  return () => {
    cancelAnimationFrame(raf)
    window.removeEventListener('resize', onResize)
    renderer.dispose()
    try { el.removeChild(renderer.domElement) } catch {}
  }
}

/* ═══════════════════════════════════════════════════
   MAIN EXPORT
   Props:
     fileUrl    — backend URL to the uploaded file (e.g. http://localhost:5000/uploads/foo.obj)
     fileFormat — 'obj' | 'stl' | 'f3d' | 'dwg' | 'rvt' | 'zip'
     color      — hex accent colour string
═══════════════════════════════════════════════════ */
export default function ThreeCanvas({ fileUrl, fileFormat, color = '#0696d7' }) {
  const mountRef = useRef()
  const rootRef  = useRef()
  const [phase, setPhase] = useState('idle') // idle | loading | ready | error

  useEffect(() => {
    const el    = rootRef.current
    const mount = mountRef.current
    if (!el || !mount) return

    const LOCAL = ['obj', 'stl']
    const fmt   = (fileFormat || '').toLowerCase()

    // For cloud formats (F3D/DWG/RVT/ZIP) we can't fetch — show placeholder
    if (!LOCAL.includes(fmt) || !fileUrl) {
      setPhase('placeholder')
      let cleanup = null
      // Give DOM a frame to paint, then build
      const tid = setTimeout(() => {
        const geo = placeholderGeo(fmt)
        cleanup = buildScene(mount, geo, color)
        setPhase('ready')
      }, 0)
      return () => { clearTimeout(tid); if (cleanup) cleanup() }
    }

    // Use IntersectionObserver — only fetch when card enters viewport
    let cleanup = null
    let cancelled = false

    const observer = new IntersectionObserver(
      (entries) => {
        if (!entries[0].isIntersecting) return
        observer.disconnect()
        setPhase('loading')

        fetch(fileUrl)
          .then(r => {
            if (!r.ok) throw new Error(`HTTP ${r.status}`)
            return r.text()
          })
          .then(text => {
            if (cancelled) return

            const geo = fmt === 'obj' ? parseOBJ(text) : parseSTL(text)
            if (!geo) throw new Error('Parse failed')

            cleanup = buildScene(mount, geo, color)
            setPhase('ready')
          })
          .catch(() => {
            if (cancelled) return
            // Fallback: render placeholder so card still looks good
            const geo = placeholderGeo(fmt)
            cleanup = buildScene(mount, geo, color)
            setPhase('ready')
          })
      },
      { rootMargin: '200px', threshold: 0.01 }
    )
    observer.observe(el)

    return () => {
      cancelled = true
      observer.disconnect()
      if (cleanup) cleanup()
    }
  }, [fileUrl, fileFormat, color])

  return (
    <div ref={rootRef} style={{ width: '100%', height: '100%', position: 'relative' }}>
      {/* Three.js canvas mount */}
      <div
        ref={mountRef}
        style={{ width: '100%', height: '100%', display: phase === 'idle' ? 'none' : 'block' }}
      />

      {/* Loading spinner */}
      {phase === 'loading' && (
        <div style={{
          position: 'absolute', inset: 0,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          background: '#0c1622', gap: 8,
        }}>
          <div style={{
            width: 28, height: 28,
            border: '2px solid #1e3550',
            borderTopColor: color,
            borderRadius: '50%',
            animation: 'spin 0.9s linear infinite',
          }} />
          <span style={{ fontSize: 9, color: '#2d5070', letterSpacing: '.1em' }}>LOADING</span>
        </div>
      )}

      {/* Idle placeholder before intersection */}
      {phase === 'idle' && (
        <div style={{
          position: 'absolute', inset: 0,
          background: '#0c1622',
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 28, color: color, opacity: 0.25,
        }}>
          ⬡
        </div>
      )}
    </div>
  )
}
