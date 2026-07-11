import { useEffect, useRef } from 'react'
import * as THREE from 'three'

/**
 * ThreeCanvas — safe mini-preview for gallery cards only.
 * Never crashes: uses .set() not Object.assign for THREE vectors.
 */

function buildGeo(format) {
  const f = (format || 'obj').toLowerCase()
  if (f === 'obj') return new THREE.TorusKnotGeometry(0.75, 0.28, 100, 16)
  if (f === 'stl') return new THREE.OctahedronGeometry(1.3)
  if (f === 'f3d') return new THREE.SphereGeometry(1.2, 40, 40)
  if (f === 'rvt') return new THREE.BoxGeometry(1.5, 1.5, 1.5)
  if (f === 'dwg') return new THREE.CylinderGeometry(0.8, 0.8, 2, 32)
  if (f === 'zip') return new THREE.ConeGeometry(1.1, 2.2, 32)
  return new THREE.SphereGeometry(1.2, 36, 36)
}

export default function ThreeCanvas({ color = '#0696d7', format = 'obj' }) {
  const ref = useRef()

  useEffect(() => {
    const el = ref.current
    if (!el) return

    const W = el.clientWidth  || 240
    const H = el.clientHeight || 160

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(0x0c1520)

    // Camera
    const cam = new THREE.PerspectiveCamera(48, W / H, 0.01, 200)
    cam.position.set(0, 0.9, 4)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    // Lights — use .set() NOT Object.assign()
    const hexCol = parseInt((color || '#0696d7').replace('#', ''), 16)

    const ambient = new THREE.AmbientLight(0x182840, 2.8)
    scene.add(ambient)

    const keyLight = new THREE.DirectionalLight(0x0696d7, 2)
    keyLight.position.set(4, 7, 5)   // ✅ .set() not Object.assign
    scene.add(keyLight)

    const fillLight = new THREE.DirectionalLight(0x003060, 0.8)
    fillLight.position.set(-5, 2, -5)  // ✅ .set()
    scene.add(fillLight)

    const rimLight = new THREE.PointLight(hexCol, 3.5, 16)
    rimLight.position.set(0, -4, -5)   // ✅ .set()
    scene.add(rimLight)

    // Geometry
    const geo = buildGeo(format)
    geo.computeBoundingBox()
    const bb  = geo.boundingBox
    const ctr = new THREE.Vector3()
    const sz  = new THREE.Vector3()
    bb.getCenter(ctr)
    bb.getSize(sz)
    const sc = 2.4 / (Math.max(sz.x, sz.y, sz.z) || 1)
    geo.translate(-ctr.x, -ctr.y, -ctr.z)

    const mesh = new THREE.Mesh(
      geo,
      new THREE.MeshPhongMaterial({
        color:    hexCol,
        emissive: new THREE.Color(hexCol).multiplyScalar(0.08),
        specular: new THREE.Color(0x80d0ff),
        shininess: 90,
      })
    )
    mesh.scale.setScalar(sc)
    scene.add(mesh)

    const wire = new THREE.Mesh(
      geo,
      new THREE.MeshBasicMaterial({ color: hexCol, wireframe: true, transparent: true, opacity: 0.07 })
    )
    wire.scale.setScalar(sc * 1.005)
    scene.add(wire)

    // Render loop
    let raf
    const tick = () => {
      raf = requestAnimationFrame(tick)
      mesh.rotation.y += 0.01
      wire.rotation.y += 0.01
      renderer.render(scene, cam)
    }
    tick()

    // Resize
    const onResize = () => {
      const w = el.clientWidth, h = el.clientHeight
      cam.aspect = w / h
      cam.updateProjectionMatrix()
      renderer.setSize(w, h)
    }
    window.addEventListener('resize', onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener('resize', onResize)
      renderer.dispose()
      try { el.removeChild(renderer.domElement) } catch {}
    }
  }, [color, format])

  return <div ref={ref} style={{ width: '100%', height: '100%' }} />
}
