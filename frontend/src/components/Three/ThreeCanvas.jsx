import { useEffect, useRef } from 'react'
import * as THREE from 'three'

const BUILTINS = {
  box:        () => new THREE.BoxGeometry(1.6, 1.6, 1.6),
  sphere:     () => new THREE.SphereGeometry(1.3, 52, 52),
  torus:      () => new THREE.TorusGeometry(1, .42, 24, 100),
  cylinder:   () => new THREE.CylinderGeometry(.85, .85, 2.2, 36),
  cone:       () => new THREE.ConeGeometry(1.1, 2.2, 36),
  octahedron: () => new THREE.OctahedronGeometry(1.5),
  torusknot:  () => new THREE.TorusKnotGeometry(.85, .3, 160, 22),
}

function buildGeometry(format) {
  // For uploaded OBJ/STL files we just show a rotating sphere placeholder in cards
  // (full render happens in the Autodesk Viewer)
  if (BUILTINS[format]) return BUILTINS[format]()
  return new THREE.SphereGeometry(1.2, 40, 40)
}

/**
 * ThreeCanvas — lightweight Three.js spinning preview.
 * Used ONLY in gallery cards (mini thumbnails).
 * @param {string}  color   - hex color accent (e.g. "#0696d7")
 * @param {string}  format  - file format / geometry key
 * @param {boolean} mini    - always true for cards
 */
export default function ThreeCanvas({ color = '#0696d7', format = 'sphere' }) {
  const mountRef = useRef()

  useEffect(() => {
    const el = mountRef.current
    if (!el) return
    const W = el.clientWidth  || 220
    const H = el.clientHeight || 160

    const scene    = new THREE.Scene()
    scene.background = new THREE.Color(0x0d1a2a)

    const cam = new THREE.PerspectiveCamera(50, W / H, .01, 200)
    cam.position.set(0, .9, 3.8)

    const renderer = new THREE.WebGLRenderer({ antialias: true })
    renderer.setSize(W, H)
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2))
    el.appendChild(renderer.domElement)

    const hexCol = parseInt(color.replace('#', ''), 16)

    scene.add(new THREE.AmbientLight(0x182840, 2.5))
    const key = new THREE.DirectionalLight(0x0696d7, 2)
    key.position.set(4, 7, 5); scene.add(key)
    scene.add(Object.assign(new THREE.DirectionalLight(0x003060, .8), { position: new THREE.Vector3(-5, 2, -5) }))
    scene.add(Object.assign(new THREE.PointLight(hexCol, 3.5, 16), { position: new THREE.Vector3(0, -4, -5) }))

    const geo  = buildGeometry(format)
    geo.computeBoundingBox()
    const bb = geo.boundingBox, c = new THREE.Vector3(), s = new THREE.Vector3()
    bb.getCenter(c); bb.getSize(s)
    const sc = 2.6 / Math.max(s.x, s.y, s.z)
    geo.translate(-c.x, -c.y, -c.z)

    const mesh = new THREE.Mesh(geo, new THREE.MeshPhongMaterial({
      color: hexCol, emissive: new THREE.Color(hexCol).multiplyScalar(.07),
      specular: 0x80d0ff, shininess: 90,
    }))
    mesh.scale.setScalar(sc); scene.add(mesh)

    const wire = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({
      color: hexCol, wireframe: true, transparent: true, opacity: .07,
    }))
    wire.scale.setScalar(sc * 1.005); scene.add(wire)

    let raf
    const tick = () => {
      raf = requestAnimationFrame(tick)
      mesh.rotation.y += .009; wire.rotation.y += .009
      renderer.render(scene, cam)
    }
    tick()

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
  }, [color, format])

  return <div ref={mountRef} style={{ width: '100%', height: '100%' }} />
}
