/**
 * ╔══════════════════════════════════════════════════════════════════╗
 * ║   AUTODESK PLATFORM SERVICES — SECURE 3D MODEL VAULT            ║
 * ║   React 18 · Autodesk Viewer SDK 7.x · Three.js fallback        ║
 * ║   Auth: JWT simulation · Roles: Admin (CRUD) / Viewer (read)    ║
 * ╚══════════════════════════════════════════════════════════════════╝
 */
import { useState, useEffect, useRef, useContext, createContext } from "react"
import * as THREE from "three"

/* ══════════════════════════════════════════════════════════════
   § 1 · DEMO OBJ GEOMETRY (embedded for instant offline demo)
══════════════════════════════════════════════════════════════ */
const OBJ_CYLINDER = `# Cylinder
g cyl
v 0.000 -1.200 0.000
v 1.000 -1.200 0.000
v 0.707 -1.200 0.707
v 0.000 -1.200 1.000
v -0.707 -1.200 0.707
v -1.000 -1.200 0.000
v -0.707 -1.200 -0.707
v 0.000 -1.200 -1.000
v 0.707 -1.200 -0.707
v 0.000 1.200 0.000
v 1.000 1.200 0.000
v 0.707 1.200 0.707
v 0.000 1.200 1.000
v -0.707 1.200 0.707
v -1.000 1.200 0.000
v -0.707 1.200 -0.707
v 0.000 1.200 -1.000
v 0.707 1.200 -0.707
f 1 3 2
f 1 4 3
f 1 5 4
f 1 6 5
f 1 7 6
f 1 8 7
f 1 9 8
f 1 2 9
f 10 11 12
f 10 12 13
f 10 13 14
f 10 14 15
f 10 15 16
f 10 16 17
f 10 17 18
f 10 18 11
f 2 3 12 11
f 3 4 13 12
f 4 5 14 13
f 5 6 15 14
f 6 7 16 15
f 7 8 17 16
f 8 9 18 17
f 9 2 11 18`

const OBJ_ARROW = `# Arrow / Rocket
g arrow
v 0.000 2.400 0.000
v 0.600 0.800 0.000
v 0.000 0.800 0.600
v -0.600 0.800 0.000
v 0.000 0.800 -0.600
v 0.400 -0.200 0.400
v -0.400 -0.200 0.400
v -0.400 -0.200 -0.400
v 0.400 -0.200 -0.400
v 0.400 -1.400 0.400
v -0.400 -1.400 0.400
v -0.400 -1.400 -0.400
v 0.400 -1.400 -0.400
v 1.000 -1.400 0.000
v 0.000 -1.400 1.000
v -1.000 -1.400 0.000
v 0.000 -1.400 -1.000
f 1 2 3
f 1 3 4
f 1 4 5
f 1 5 2
f 2 6 3
f 3 7 4
f 4 8 5
f 5 9 2
f 6 7 3
f 7 8 4
f 8 9 5
f 9 6 2
f 6 10 7
f 7 11 8
f 8 12 9
f 9 13 6
f 10 11 7 6
f 11 12 8 7
f 12 13 9 8
f 13 10 6 9
f 14 10 13
f 15 11 10
f 16 12 11
f 17 13 12
f 14 15 11 10
f 15 16 12 11
f 16 17 13 12
f 17 14 10 13`

/* ══════════════════════════════════════════════════════════════
   § 2 · AUTODESK SDK LOADER  (singleton promise)
══════════════════════════════════════════════════════════════ */
let _apsPromise = null
function loadAPS() {
  if (_apsPromise) return _apsPromise
  if (window.Autodesk?.Viewing) {
    _apsPromise = Promise.resolve(window.Autodesk.Viewing)
    return _apsPromise
  }
  _apsPromise = new Promise((resolve, reject) => {
    if (!document.querySelector("[data-aps-css]")) {
      const css = document.createElement("link")
      css.rel = "stylesheet"; css.setAttribute("data-aps-css", "1")
      css.href = "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/style.min.css"
      document.head.appendChild(css)
    }
    const js = document.createElement("script")
    js.setAttribute("data-aps-js", "1")
    js.src = "https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js"
    js.onload  = () => window.Autodesk?.Viewing ? resolve(window.Autodesk.Viewing) : reject(new Error("APS namespace missing"))
    js.onerror = () => reject(new Error("APS SDK load failed"))
    document.head.appendChild(js)
  })
  return _apsPromise
}

/* ══════════════════════════════════════════════════════════════
   § 3 · GLOBAL STYLES
══════════════════════════════════════════════════════════════ */
function GlobalStyles() {
  useEffect(() => {
    const font = document.createElement("link")
    font.rel = "stylesheet"
    font.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@400;600;800&family=Inter:wght@300;400;500;600;700&display=swap"
    document.head.appendChild(font)

    const style = document.createElement("style")
    style.id = "aps-vault"
    style.textContent = `
/* ── Reset ── */
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
/* ── Design tokens ── */
:root{
  --aps:#0696d7; --aps-d:#0576b0; --aps-glow:rgba(6,150,215,.28);
  --teal:#00d2be; --purple:#8b5cf6; --ok:#22c55e; --warn:#f59e0b; --danger:#ef4444;
  --bg0:#080d18; --bg1:#0b1221; --bg2:#0f1a2e; --bg3:#132035; --bg4:#1a2d45;
  --bd:#1b3252; --bd2:#254a6e;
  --t1:#deeeff; --t2:#6b9ec4; --t3:#2f5070;
  --r:7px; --shadow:0 24px 48px rgba(0,0,0,.55);
}
/* ── Base ── */
html,body{background:var(--bg0);color:var(--t1);font-family:'Inter',-apple-system,sans-serif;min-height:100vh;overflow-x:hidden}
::-webkit-scrollbar{width:4px;height:4px}
::-webkit-scrollbar-thumb{background:var(--aps);border-radius:2px}
::-webkit-scrollbar-track{background:var(--bg0)}
/* ── Animations ── */
@keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:.4}50%{opacity:1}}
@keyframes glow{0%,100%{box-shadow:0 0 14px rgba(6,150,215,.4)}50%{box-shadow:0 0 32px rgba(6,150,215,.85),0 0 64px rgba(6,150,215,.2)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-8px)}}
/* ── Typography ── */
button,input,textarea,select{font-family:inherit}
/* ── Buttons ── */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:8px;cursor:pointer;border:none;border-radius:var(--r);font-size:13px;font-weight:500;transition:all .18s;line-height:1}
.btn:disabled{opacity:.4;pointer-events:none}
.btn-blue{background:var(--aps);color:#fff;padding:10px 22px}
.btn-blue:hover{background:var(--aps-d);transform:translateY(-1px);box-shadow:0 8px 24px var(--aps-glow)}
.btn-ghost{background:transparent;border:1px solid var(--bd2);color:var(--t2);padding:9px 20px}
.btn-ghost:hover{border-color:var(--aps);color:var(--aps)}
.btn-sm{padding:6px 13px;font-size:12px}
.btn-danger{background:rgba(239,68,68,.09);border:1px solid rgba(239,68,68,.32);color:var(--danger);padding:6px 12px;font-size:12px}
.btn-danger:hover{background:rgba(239,68,68,.18)}
.btn-edit{background:rgba(139,92,246,.09);border:1px solid rgba(139,92,246,.32);color:var(--purple);padding:6px 12px;font-size:12px}
.btn-edit:hover{background:rgba(139,92,246,.18)}
/* ── Form fields ── */
.field{width:100%;background:var(--bg3);border:1px solid var(--bd);border-radius:var(--r);color:var(--t1);padding:10px 14px;font-size:13px;outline:none;transition:border .2s;line-height:1.4}
.field:focus{border-color:var(--aps)}
.field::placeholder{color:var(--t3)}
.lbl{display:block;font-size:11px;font-weight:600;color:var(--t3);letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}
/* ── Badges ── */
.badge{display:inline-block;padding:2px 8px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;border:1px solid}
.b-obj{color:#00d2be;border-color:rgba(0,210,190,.45);background:rgba(0,210,190,.09)}
.b-stl{color:#8b5cf6;border-color:rgba(139,92,246,.45);background:rgba(139,92,246,.09)}
.b-rvt{color:#f59e0b;border-color:rgba(245,158,11,.45);background:rgba(245,158,11,.09)}
.b-dwg{color:#ef4444;border-color:rgba(239,68,68,.45);background:rgba(239,68,68,.09)}
.b-fbx{color:#0696d7;border-color:rgba(6,150,215,.45);background:rgba(6,150,215,.09)}
.b-ifc{color:#22c55e;border-color:rgba(34,197,94,.45);background:rgba(34,197,94,.09)}
.b-builtin{color:#f59e0b;border-color:rgba(245,158,11,.3);background:rgba(245,158,11,.07)}
.b-admin{color:#8b5cf6;border-color:rgba(139,92,246,.4);background:rgba(139,92,246,.1)}
.b-viewer{color:#0696d7;border-color:rgba(6,150,215,.4);background:rgba(6,150,215,.1)}
/* ── Cards ── */
.mcard{background:var(--bg2);border:1px solid var(--bd);border-radius:10px;overflow:hidden;cursor:pointer;transition:border-color .2s,transform .2s,box-shadow .2s;animation:fadeUp .4s ease both}
.mcard:hover{border-color:var(--aps);transform:translateY(-4px);box-shadow:0 18px 40px rgba(6,150,215,.18)}
/* ── Table rows ── */
.trow{transition:background .13s}
.trow:hover{background:rgba(6,150,215,.05)}
/* ── Autodesk Viewer dark theme overrides ── */
.adsk-viewing-viewer{font-family:'Inter',sans-serif!important}
.adsk-viewing-viewer .adsk-toolbar{background:rgba(8,13,24,.9)!important;border-color:var(--bd)!important;backdrop-filter:blur(10px)}
.adsk-viewing-viewer .adsk-button{color:var(--t2)!important}
.adsk-viewing-viewer .adsk-button:hover,.adsk-viewing-viewer .adsk-button.active{color:var(--aps)!important;background:rgba(6,150,215,.12)!important}
.adsk-viewing-viewer .docking-panel{background:var(--bg2)!important;border-color:var(--bd)!important}
.adsk-viewing-viewer .docking-panel-title-bar{background:var(--bg1)!important;color:var(--t1)!important;border-color:var(--bd)!important}
.adsk-viewing-viewer .docking-panel-close{color:var(--t2)!important}
/* ── Misc helpers ── */
.divider{border:none;border-top:1px solid var(--bd);margin:0}
    `
    document.head.appendChild(style)
    return () => { try { document.head.removeChild(style) } catch {} }
  }, [])
  return null
}

/* ══════════════════════════════════════════════════════════════
   § 4 · AUTH CONTEXT
══════════════════════════════════════════════════════════════ */
const AuthCtx = createContext(null)
const USERS_DB = [
  { id:1, username:"admin",  password:"admin123",  role:"admin",  name:"Alex Admin"  },
  { id:2, username:"viewer", password:"viewer123", role:"viewer", name:"Val Viewer"  },
]
const encodeJWT = u  => btoa(JSON.stringify({ ...u, iat:Date.now(), exp:Date.now()+7200000 }))
const decodeJWT = t => { try { const p=JSON.parse(atob(t)); return p.exp>Date.now()?p:null } catch { return null } }

function AuthProvider({ children }) {
  const [user, setUser]   = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const t = sessionStorage.getItem("aps_tok")
      const u = sessionStorage.getItem("aps_usr")
      if (t && u && decodeJWT(t)) setUser(JSON.parse(u))
    } catch {}
    setReady(true)
  }, [])
  const login = (username, password) => {
    const found = USERS_DB.find(u => u.username===username && u.password===password)
    if (!found) return { ok:false, err:"Authentication failed — invalid credentials" }
    const { password:_, ...safe } = found
    try { sessionStorage.setItem("aps_tok", encodeJWT(safe)); sessionStorage.setItem("aps_usr", JSON.stringify(safe)) } catch {}
    setUser(safe); return { ok:true }
  }
  const logout = () => {
    try { sessionStorage.removeItem("aps_tok"); sessionStorage.removeItem("aps_usr") } catch {}
    setUser(null)
  }
  return <AuthCtx.Provider value={{ user, ready, login, logout }}>{children}</AuthCtx.Provider>
}
const useAuth = () => useContext(AuthCtx)

/* ══════════════════════════════════════════════════════════════
   § 5 · MODEL STORE
══════════════════════════════════════════════════════════════ */
const StoreCtx = createContext(null)
const SEED_MODELS = [
  { id:"m1", name:"Cylinder Assembly",  desc:"Precision-machined cylinder for mechanical stress testing and fatigue analysis",           cat:"Mechanical",   fmt:"obj",     fileData:OBJ_CYLINDER, color:"#0696d7", size:"1.4 KB", date:"2025-03-10", author:"admin" },
  { id:"m2", name:"Rocket / Arrow",     desc:"Aerodynamic rocket profile for drag coefficient and propulsion flow studies",              cat:"Aerospace",    fmt:"obj",     fileData:OBJ_ARROW,    color:"#ef4444", size:"1.2 KB", date:"2025-03-18", author:"admin" },
  { id:"m3", name:"Torus Knot Rig",     desc:"Parametric torus-knot topology — complex surface for mesh-quality and shader benchmarking",cat:"Engineering",  fmt:"builtin", geo:"torusknot",       color:"#00d2be", size:"—",      date:"2025-04-01", author:"admin" },
  { id:"m4", name:"CFD Sphere",         desc:"High-resolution icosphere mesh optimised for computational fluid-dynamics simulation",     cat:"Simulation",   fmt:"builtin", geo:"sphere",          color:"#22c55e", size:"—",      date:"2025-04-08", author:"admin" },
  { id:"m5", name:"Octahedron Crystal", desc:"Crystal-lattice octahedral structure for quantum-mechanics and materials science",         cat:"Materials",    fmt:"builtin", geo:"octahedron",      color:"#f59e0b", size:"—",      date:"2025-04-15", author:"admin" },
  { id:"m6", name:"Turbine Torus",      desc:"Annular turbine cross-section for rotational flow simulation and fatigue modelling",       cat:"Mechanical",   fmt:"builtin", geo:"torus",           color:"#8b5cf6", size:"—",      date:"2025-04-20", author:"admin" },
  { id:"m7", name:"Cone Profile",       desc:"Precision conical nose-cone geometry for supersonic wind-tunnel aerodynamic analysis",     cat:"Aerospace",    fmt:"builtin", geo:"cone",            color:"#f59e0b", size:"—",      date:"2025-04-22", author:"admin" },
  { id:"m8", name:"Cubic Lattice",      desc:"Structural cubic lattice for load-distribution and finite-element analysis",              cat:"Architecture", fmt:"builtin", geo:"box",             color:"#0696d7", size:"—",      date:"2025-04-25", author:"admin" },
]
function StoreProvider({ children }) {
  const [models, setModels] = useState(SEED_MODELS)
  const addModel    = m => setModels(p => [...p, { ...m, id:`m${Date.now()}`, date:new Date().toISOString().slice(0,10), author:"admin" }])
  const updateModel = m => setModels(p => p.map(x => x.id===m.id ? m : x))
  const deleteModel = id => setModels(p => p.filter(x => x.id!==id))
  return <StoreCtx.Provider value={{ models, addModel, updateModel, deleteModel }}>{children}</StoreCtx.Provider>
}
const useStore = () => useContext(StoreCtx)

/* ══════════════════════════════════════════════════════════════
   § 6 · THREE.JS PARSERS
══════════════════════════════════════════════════════════════ */
function parseOBJ(text) {
  const verts=[], indices=[]
  for (const raw of text.split("\n")) {
    const t=raw.trim().split(/\s+/)
    if (t[0]==="v") verts.push(+t[1],+t[2],+t[3])
    else if (t[0]==="f") {
      const fv=t.slice(1).map(x=>+x.split("/")[0]-1)
      for (let i=1;i<fv.length-1;i++) indices.push(fv[0],fv[i],fv[i+1])
    }
  }
  if (!verts.length) return null
  const g=new THREE.BufferGeometry()
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(verts),3))
  g.setIndex(indices); g.computeVertexNormals(); return g
}
function parseSTL(text) {
  const verts=[]
  for (const raw of text.split("\n")) {
    const t=raw.trim().split(/\s+/)
    if (t[0]==="vertex") verts.push(+t[1],+t[2],+t[3])
  }
  if (!verts.length) return null
  const g=new THREE.BufferGeometry()
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(verts),3))
  g.computeVertexNormals(); return g
}
const GEO_MAP = {
  box:         ()=>new THREE.BoxGeometry(1.6,1.6,1.6),
  sphere:      ()=>new THREE.SphereGeometry(1.3,52,52),
  torus:       ()=>new THREE.TorusGeometry(1,.42,24,100),
  cylinder:    ()=>new THREE.CylinderGeometry(.85,.85,2.2,36),
  cone:        ()=>new THREE.ConeGeometry(1.1,2.2,36),
  octahedron:  ()=>new THREE.OctahedronGeometry(1.55),
  tetrahedron: ()=>new THREE.TetrahedronGeometry(1.65),
  torusknot:   ()=>new THREE.TorusKnotGeometry(.85,.3,160,22),
}

/* ══════════════════════════════════════════════════════════════
   § 7 · THREE.JS RENDERER  (mini card previews + fullscreen fallback)
══════════════════════════════════════════════════════════════ */
function ThreeRenderer({ model, mini=false }) {
  const mountRef = useRef()
  useEffect(() => {
    if (!model || !mountRef.current) return
    const el  = mountRef.current
    const W   = el.clientWidth  || (mini?220:700)
    const H   = el.clientHeight || (mini?150:500)

    // Scene
    const scene = new THREE.Scene()
    scene.background = new THREE.Color(mini ? 0x0c1422 : 0x080d18)
    if (!mini) scene.fog = new THREE.FogExp2(0x080d18, .036)

    // Camera
    const cam = new THREE.PerspectiveCamera(mini?48:42, W/H, .01, 400)
    cam.position.set(0, mini?.9:1.6, mini?3.8:7.2)

    // Renderer
    const renderer = new THREE.WebGLRenderer({ antialias:true })
    renderer.setSize(W,H)
    renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    if (!mini) { renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap }
    el.appendChild(renderer.domElement)

    // Lights
    const hexCol = parseInt((model.color||"#0696d7").replace("#",""),16)
    scene.add(new THREE.AmbientLight(0x182840, mini?2.4:1.2))
    const key = new THREE.DirectionalLight(0x0696d7, mini?2:3)
    key.position.set(4,7,5); if(!mini) key.castShadow=true; scene.add(key)
    scene.add(Object.assign(new THREE.DirectionalLight(0x003060,.8),{ position:new THREE.Vector3(-5,2,-5) }))
    const rim = new THREE.PointLight(hexCol, mini?3.5:5, mini?16:24)
    rim.position.set(0,-4,-5); scene.add(rim)
    if (!mini) scene.add(Object.assign(new THREE.PointLight(0xffffff,.6,16),{ position:new THREE.Vector3(0,9,0) }))

    // Grid (full only)
    if (!mini) {
      const grid = new THREE.GridHelper(30,38,0x0d2038,0x07111e)
      grid.position.y=-2.9; scene.add(grid)
    }

    // Build geometry
    let geo = null
    if (model.fileData) {
      geo = model.fmt==="obj" ? parseOBJ(model.fileData)
          : model.fmt==="stl" ? parseSTL(model.fileData)
          : null
    }
    if (!geo && GEO_MAP[model.geo]) geo = GEO_MAP[model.geo]()
    if (!geo) geo = new THREE.BoxGeometry(1.5,1.5,1.5)

    // Centre + uniform scale
    geo.computeBoundingBox()
    const bb=geo.boundingBox, ctr=new THREE.Vector3(), sz=new THREE.Vector3()
    bb.getCenter(ctr); bb.getSize(sz)
    const sc = (mini?2.6:4.2) / Math.max(sz.x,sz.y,sz.z)
    geo.translate(-ctr.x,-ctr.y,-ctr.z)

    // Solid mesh
    const mat = new THREE.MeshPhongMaterial({
      color:    hexCol,
      emissive: new THREE.Color(hexCol).multiplyScalar(.07),
      specular: 0x80d0ff,
      shininess:90,
    })
    const mesh = new THREE.Mesh(geo,mat)
    mesh.scale.setScalar(sc); if(!mini) mesh.castShadow=true; scene.add(mesh)

    // Wireframe overlay
    const wire = new THREE.Mesh(geo,
      new THREE.MeshBasicMaterial({ color:hexCol, wireframe:true, transparent:true, opacity:.06 }))
    wire.scale.setScalar(sc*1.004); scene.add(wire)

    // Mouse orbit (full viewer only)
    let isDragging=false, lastMouse={x:0,y:0}
    const onMouseDown = e => { isDragging=true; lastMouse={x:e.clientX,y:e.clientY} }
    const onMouseMove = e => {
      if (!isDragging) return
      const dx=e.clientX-lastMouse.x, dy=e.clientY-lastMouse.y
      mesh.rotation.y+=dx*.007; mesh.rotation.x+=dy*.007
      wire.rotation.y+=dx*.007; wire.rotation.x+=dy*.007
      lastMouse={x:e.clientX,y:e.clientY}
    }
    const onMouseUp   = () => { isDragging=false }
    const onWheel     = e => { cam.position.z=Math.max(1.5,Math.min(20,cam.position.z+e.deltaY*.013)) }
    if (!mini) {
      el.addEventListener("mousedown",onMouseDown)
      el.addEventListener("wheel",onWheel,{passive:true})
      window.addEventListener("mousemove",onMouseMove)
      window.addEventListener("mouseup",onMouseUp)
    }

    // Render loop
    let raf
    const tick = () => {
      raf = requestAnimationFrame(tick)
      if (!isDragging) { mesh.rotation.y += mini?.009:.004; wire.rotation.y += mini?.009:.004 }
      renderer.render(scene,cam)
    }
    tick()

    // Resize
    const onResize = () => {
      const w=el.clientWidth, h=el.clientHeight
      cam.aspect=w/h; cam.updateProjectionMatrix(); renderer.setSize(w,h)
    }
    window.addEventListener("resize",onResize)

    return () => {
      cancelAnimationFrame(raf)
      window.removeEventListener("resize",onResize)
      if (!mini) {
        el.removeEventListener("mousedown",onMouseDown)
        el.removeEventListener("wheel",onWheel)
        window.removeEventListener("mousemove",onMouseMove)
        window.removeEventListener("mouseup",onMouseUp)
      }
      renderer.dispose()
      try { el.removeChild(renderer.domElement) } catch {}
    }
  }, [model?.id, model?.fileData, model?.geo, model?.color, mini])

  return <div ref={mountRef} style={{ width:"100%", height:"100%", cursor:mini?"default":"grab" }} />
}

/* ══════════════════════════════════════════════════════════════
   § 8 · AUTODESK APS VIEWER COMPONENT
   → Loads viewer3D.min.js from APS CDN
   → Starts GuiViewer3D with dark theme + orbit extension
   → Converts OBJ/STL fileData → Blob URL → loadModel()
   → Falls back to Three.js if SDK fails or format unsupported
══════════════════════════════════════════════════════════════ */
const PHASE = { BOOT:"boot", APS_LOAD:"aps_load", THREE:"three", READY:"ready" }

function AutodeskViewer({ model, onEngine }) {
  const domRef   = useRef()
  const viewerRef = useRef(null)
  const [phase, setPhase] = useState(PHASE.BOOT)

  useEffect(() => {
    if (!model) return
    let cancelled = false

    // No uploadable file content? Go straight to Three.js
    const canUseAPS = model.fileData && ["obj","stl"].includes(model.fmt)
    if (!canUseAPS) {
      setPhase(PHASE.THREE); onEngine?.("three"); return
    }

    setPhase(PHASE.APS_LOAD)

    loadAPS()
      .then(AV => {
        if (cancelled) return
        const container = domRef.current
        if (!container) return

        AV.Initializer({ env:"Local", api:"derivativeV2", useADP:false }, () => {
          if (cancelled) return

          const viewer = new AV.GuiViewer3D(container, {
            theme: "dark-theme",
            extensions: ["Autodesk.Viewing.FusionOrbit"],
          })

          if (viewer.start() > 0) {
            if (!cancelled) { setPhase(PHASE.THREE); onEngine?.("three") }
            return
          }
          viewerRef.current = viewer

          const blob = new Blob([model.fileData], { type:"text/plain" })
          const url  = URL.createObjectURL(blob)

          viewer.loadModel(
            url,
            { keepCurrentModels:false },
            () => { URL.revokeObjectURL(url); if (!cancelled) { setPhase(PHASE.READY); onEngine?.("autodesk") } },
            (code, msg) => {
              console.warn("APS loadModel failed:", code, msg)
              URL.revokeObjectURL(url)
              if (!cancelled) { setPhase(PHASE.THREE); onEngine?.("three") }
            }
          )
        })
      })
      .catch(err => {
        console.warn("APS SDK unavailable:", err.message, "— falling back to Three.js")
        if (!cancelled) { setPhase(PHASE.THREE); onEngine?.("three") }
      })

    return () => {
      cancelled = true
      try { viewerRef.current?.finish() } catch {}
      viewerRef.current = null
    }
  }, [model?.id, model?.fileData])

  const loading = phase === PHASE.BOOT || phase === PHASE.APS_LOAD

  return (
    <div style={{ width:"100%", height:"100%", position:"relative", background:"var(--bg0)" }}>

      {/* APS DOM target — always in tree */}
      <div
        ref={domRef}
        style={{ width:"100%", height:"100%", display: phase===PHASE.READY ? "block" : "none" }}
      />

      {/* Three.js fallback */}
      {phase === PHASE.THREE && <ThreeRenderer model={model} />}

      {/* Loading overlay */}
      {loading && (
        <div style={{ position:"absolute", inset:0, display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"var(--bg0)", gap:18, zIndex:10 }}>
          {/* Dual-ring spinner */}
          <div style={{ position:"relative", width:60, height:60 }}>
            <div style={{ position:"absolute", inset:0, border:"2.5px solid var(--bd)", borderTopColor:"var(--aps)", borderRadius:"50%", animation:"spin 1s linear infinite" }} />
            <div style={{ position:"absolute", inset:8, border:"2px solid var(--bd)", borderBottomColor:"var(--teal)", borderRadius:"50%", animation:"spin 1.6s linear infinite reverse" }} />
            <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center" }}>
              <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                <path d="M7 1L13 4.5V9.5L7 13L1 9.5V4.5Z" stroke="var(--aps)" strokeWidth="1.2" fill="none"/>
                <circle cx="7" cy="7" r="2" fill="var(--aps)"/>
              </svg>
            </div>
          </div>
          <div style={{ textAlign:"center" }}>
            <p style={{ fontSize:14, fontWeight:600, color:"var(--t1)", marginBottom:6 }}>Loading Autodesk Viewer</p>
            <p style={{ fontSize:12, color:"var(--t3)" }}>
              {phase===PHASE.BOOT       ? "Initialising APS SDK…"        : ""}
              {phase===PHASE.APS_LOAD   ? "Rendering 3D geometry…"       : ""}
            </p>
          </div>
          <div style={{ display:"flex", gap:8, alignItems:"center", padding:"7px 16px", background:"rgba(6,150,215,.08)", border:"1px solid rgba(6,150,215,.2)", borderRadius:24 }}>
            <div style={{ width:6, height:6, borderRadius:"50%", background:"var(--aps)", animation:"pulse 1.4s infinite" }} />
            <span style={{ fontSize:11, fontWeight:600, color:"var(--aps)" }}>Autodesk Platform Services · viewer3D 7.x</span>
          </div>
        </div>
      )}

      {/* Engine badge — shown when active */}
      {(phase===PHASE.READY || phase===PHASE.THREE) && (
        <div style={{ position:"absolute", top:12, right:14, display:"flex", alignItems:"center", gap:7, padding:"5px 12px", background:"rgba(8,13,24,.88)", border:"1px solid var(--bd)", borderRadius:20, backdropFilter:"blur(8px)", zIndex:200 }}>
          <div style={{ width:6, height:6, borderRadius:"50%", background:phase===PHASE.READY?"var(--aps)":"var(--teal)", animation:"pulse 2.2s infinite" }} />
          <span style={{ fontSize:10, fontWeight:700, letterSpacing:".06em", color:phase===PHASE.READY?"var(--aps)":"var(--teal)" }}>
            {phase===PHASE.READY ? "AUTODESK APS VIEWER" : "THREE.JS ENGINE"}
          </span>
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 9 · LOGIN PAGE
══════════════════════════════════════════════════════════════ */
function LoginPage() {
  const { login }         = useAuth()
  const [uname, setUname] = useState("")
  const [pwd,   setPwd]   = useState("")
  const [err,   setErr]   = useState("")
  const [busy,  setBusy]  = useState(false)
  const [showPw,setShowPw]= useState(false)

  const submit = async e => {
    e.preventDefault()
    setBusy(true); setErr("")
    await new Promise(r => setTimeout(r, 700))
    const res = login(uname, pwd)
    if (!res.ok) setErr(res.err)
    setBusy(false)
  }

  return (
    <div style={{ minHeight:"100vh", display:"flex", alignItems:"center", justifyContent:"center", background:"var(--bg0)", position:"relative", overflow:"hidden" }}>
      {/* Background grid */}
      <div style={{ position:"absolute", inset:0, backgroundImage:"linear-gradient(rgba(6,150,215,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(6,150,215,.055) 1px,transparent 1px)", backgroundSize:"52px 52px", pointerEvents:"none" }} />
      {/* Glow orbs */}
      <div style={{ position:"absolute", top:"8%",  left:"4%",  width:580, height:580, borderRadius:"50%", background:"radial-gradient(circle,rgba(6,150,215,.08) 0%,transparent 65%)", pointerEvents:"none" }} />
      <div style={{ position:"absolute", bottom:"8%", right:"4%", width:460, height:460, borderRadius:"50%", background:"radial-gradient(circle,rgba(0,210,190,.06) 0%,transparent 65%)", pointerEvents:"none" }} />

      <div style={{ width:"100%", maxWidth:480, padding:"0 24px", animation:"fadeUp .5s ease", position:"relative", zIndex:1 }}>

        {/* ── Brand header ── */}
        <div style={{ textAlign:"center", marginBottom:40 }}>
          <div style={{ display:"inline-flex", alignItems:"center", gap:16, marginBottom:20 }}>
            <div style={{ width:60, height:60, background:"var(--aps)", borderRadius:13, display:"flex", alignItems:"center", justifyContent:"center", animation:"glow 3s ease-in-out infinite", flexShrink:0 }}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M16 2L29 9V23L16 30L3 23V9Z" stroke="white" strokeWidth="1.6" fill="none"/>
                <path d="M16 8L23 12V20L16 24L9 20V12Z" fill="rgba(255,255,255,.18)" stroke="white" strokeWidth="1.1"/>
                <circle cx="16" cy="16" r="3.2" fill="white"/>
                <line x1="16" y1="2" x2="16" y2="8" stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
                <line x1="3"  y1="9"  x2="9"  y2="12" stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
                <line x1="29" y1="9"  x2="23" y2="12" stroke="rgba(255,255,255,.5)" strokeWidth="1.3"/>
              </svg>
            </div>
            <div style={{ textAlign:"left" }}>
              <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:22, fontWeight:800, letterSpacing:".13em", color:"var(--t1)", lineHeight:1 }}>AUTODESK</div>
              <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:10, fontWeight:400, letterSpacing:".3em", color:"var(--aps)", marginTop:4 }}>3D MODEL VAULT</div>
            </div>
          </div>
          <p style={{ fontSize:12, color:"var(--t3)", letterSpacing:".12em" }}>SECURE ACCESS · APS PLATFORM SERVICES</p>
        </div>

        {/* ── Login card ── */}
        <div style={{ background:"var(--bg2)", border:"1px solid var(--bd)", borderRadius:12, padding:32, boxShadow:"var(--shadow)" }}>
          <div style={{ display:"flex", alignItems:"center", gap:10, marginBottom:24, paddingBottom:18, borderBottom:"1px solid var(--bd)" }}>
            <div style={{ width:3, height:20, background:"var(--aps)", borderRadius:2 }} />
            <span style={{ fontSize:11, fontWeight:700, color:"var(--t3)", letterSpacing:".1em" }}>IDENTITY VERIFICATION</span>
          </div>

          <form onSubmit={submit}>
            <div style={{ marginBottom:16 }}>
              <label className="lbl">Username</label>
              <input className="field" value={uname} onChange={e=>setUname(e.target.value)} placeholder="Enter your username" required autoComplete="username" />
            </div>
            <div style={{ marginBottom:20 }}>
              <label className="lbl">Password</label>
              <div style={{ position:"relative" }}>
                <input className="field" type={showPw?"text":"password"} value={pwd} onChange={e=>setPwd(e.target.value)} placeholder="Enter your password" required autoComplete="current-password" style={{ paddingRight:42 }} />
                <button type="button" onClick={()=>setShowPw(x=>!x)}
                  style={{ position:"absolute", right:13, top:"50%", transform:"translateY(-50%)", background:"none", border:"none", color:"var(--t3)", cursor:"pointer", fontSize:18, lineHeight:1, padding:0 }}>
                  {showPw ? "●" : "○"}
                </button>
              </div>
            </div>
            {err && (
              <div style={{ marginBottom:16, padding:"10px 14px", background:"rgba(239,68,68,.08)", border:"1px solid rgba(239,68,68,.28)", borderRadius:6, color:"var(--danger)", fontSize:12, display:"flex", gap:8, alignItems:"center" }}>
                <span>⚠</span><span>{err}</span>
              </div>
            )}
            <button type="submit" className="btn btn-blue" disabled={busy} style={{ width:"100%", padding:"13px", fontSize:14, borderRadius:8 }}>
              {busy
                ? <><span style={{ width:15, height:15, border:"2px solid rgba(255,255,255,.3)", borderTopColor:"#fff", borderRadius:"50%", animation:"spin .8s linear infinite", display:"inline-block" }} /> Authenticating…</>
                : "Sign in to APS Vault"}
            </button>
          </form>
        </div>

        {/* ── Demo accounts ── */}
        <div style={{ marginTop:16, display:"grid", gridTemplateColumns:"1fr 1fr", gap:12 }}>
          {[
            { role:"Admin",  u:"admin",  p:"admin123",  c:"var(--purple)", desc:"Full CRUD access"  },
            { role:"Viewer", u:"viewer", p:"viewer123", c:"var(--aps)",    desc:"Read-only access"  },
          ].map(({ role, u, p, c, desc }) => (
            <button key={role} onClick={() => { setUname(u); setPwd(p) }}
              style={{ padding:"14px 16px", background:"var(--bg3)", border:`1px solid ${c}44`, borderRadius:9, cursor:"pointer", textAlign:"left", transition:"all .2s" }}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=c;e.currentTarget.style.background=`${c}12`}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=`${c}44`;e.currentTarget.style.background="var(--bg3)"}}>
              <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:6 }}>
                <span style={{ fontSize:13, fontWeight:600, color:c }}>{role}</span>
                <span className={`badge b-${role.toLowerCase()}`}>{role}</span>
              </div>
              <div style={{ fontSize:12, color:"var(--t2)", marginBottom:3 }}>{u} / {p}</div>
              <div style={{ fontSize:11, color:"var(--t3)" }}>{desc}</div>
            </button>
          ))}
        </div>

        {/* ── APS info ── */}
        <div style={{ marginTop:14, padding:"12px 16px", background:"var(--bg1)", border:"1px solid var(--bd)", borderRadius:8, display:"flex", gap:12, alignItems:"flex-start" }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:"var(--aps)", marginTop:4, flexShrink:0, animation:"pulse 2s infinite" }} />
          <div>
            <div style={{ fontSize:12, fontWeight:600, color:"var(--aps)", marginBottom:4 }}>Autodesk Platform Services</div>
            <div style={{ fontSize:11, color:"var(--t3)", lineHeight:1.7 }}>OAuth 2.0 · Role-scoped JWT · 2-hour TTL<br/>APS Viewer SDK 7.x · OBJ/STL local rendering</div>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 10 · NAVBAR
══════════════════════════════════════════════════════════════ */
function Navbar({ page, navigate }) {
  const { user, logout } = useAuth()
  const isAdmin = user?.role === "admin"
  return (
    <header style={{ background:"var(--bg0)", borderBottom:"1px solid var(--bd)", height:56, display:"flex", alignItems:"center", justifyContent:"space-between", padding:"0 24px", flexShrink:0, zIndex:300 }}>
      {/* Left: logo + nav */}
      <div style={{ display:"flex", alignItems:"center", gap:20 }}>
        <div style={{ display:"flex", alignItems:"center", gap:10, paddingRight:20, borderRight:"1px solid var(--bd)" }}>
          <div style={{ width:32, height:32, background:"var(--aps)", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
            <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
              <path d="M8.5 1.5L15 5.2V11.8L8.5 15.5L2 11.8V5.2Z" stroke="white" strokeWidth="1.3" fill="none"/>
              <circle cx="8.5" cy="8.5" r="2.3" fill="white"/>
            </svg>
          </div>
          <div>
            <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:13, fontWeight:700, letterSpacing:".13em", color:"var(--t1)", lineHeight:1 }}>AUTODESK</div>
            <div style={{ fontSize:9, color:"var(--aps)", letterSpacing:".2em", marginTop:3 }}>3D VAULT</div>
          </div>
        </div>
        <nav style={{ display:"flex", gap:4 }}>
          {isAdmin && <NavBtn active={page==="admin"} col="var(--purple)" onClick={()=>navigate("admin")}>Dashboard</NavBtn>}
          <NavBtn active={page==="gallery"} col="var(--aps)" onClick={()=>navigate("gallery")}>Gallery</NavBtn>
        </nav>
      </div>

      {/* Right: user badge + logout */}
      <div style={{ display:"flex", alignItems:"center", gap:12 }}>
        <div style={{ display:"flex", alignItems:"center", gap:8, padding:"5px 13px", background:"var(--bg2)", border:"1px solid var(--bd)", borderRadius:20 }}>
          <div style={{ width:7, height:7, borderRadius:"50%", background:isAdmin?"var(--purple)":"var(--aps)", boxShadow:`0 0 7px ${isAdmin?"var(--purple)":"var(--aps)"}` }} />
          <span style={{ fontSize:13, fontWeight:500, color:"var(--t2)" }}>{user?.name}</span>
          <span className={`badge b-${user?.role}`}>{user?.role}</span>
        </div>
        <button onClick={logout} className="btn btn-ghost btn-sm">Sign out</button>
      </div>
    </header>
  )
}
function NavBtn({ active, col, onClick, children }) {
  return (
    <button onClick={onClick}
      style={{ padding:"6px 14px", borderRadius:7, background:active?`${col}1a`:"transparent", border:`1px solid ${active?`${col}55`:"transparent"}`, color:active?col:"var(--t3)", fontSize:13, fontWeight:active?500:400, cursor:"pointer", transition:"all .18s" }}
      onMouseEnter={e=>{ if(!active){ e.currentTarget.style.color="var(--t2)"; e.currentTarget.style.background="rgba(255,255,255,.03)" }}}
      onMouseLeave={e=>{ if(!active){ e.currentTarget.style.color="var(--t3)"; e.currentTarget.style.background="transparent" }}}>
      {children}
    </button>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 11 · FULL 3D VIEWER PAGE
══════════════════════════════════════════════════════════════ */
function ViewerPage({ model, onBack }) {
  const [engine, setEngine] = useState(null)
  const col = model.color || "#0696d7"

  return (
    <div style={{ display:"flex", flexDirection:"column", height:"calc(100vh - 56px)" }}>

      {/* ── Viewer topbar ── */}
      <div style={{ background:"var(--bg0)", borderBottom:"1px solid var(--bd)", padding:"0 20px", height:50, display:"flex", alignItems:"center", justifyContent:"space-between", flexShrink:0 }}>
        <div style={{ display:"flex", alignItems:"center", gap:14 }}>
          <button onClick={onBack} className="btn btn-ghost btn-sm">← Back</button>
          <div style={{ width:1, height:20, background:"var(--bd)" }} />
          <div style={{ display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:9, height:9, borderRadius:"50%", background:col, boxShadow:`0 0 8px ${col}` }} />
            <span style={{ fontSize:15, fontWeight:600 }}>{model.name}</span>
            <span className={`badge b-${model.fmt}`}>{model.fmt}</span>
          </div>
        </div>
        <div style={{ display:"flex", alignItems:"center", gap:16 }}>
          <span style={{ fontSize:11, color:"var(--t3)" }}>Drag to rotate · Scroll to zoom · Right-click to pan</span>
          {engine && (
            <div style={{ display:"flex", alignItems:"center", gap:7, padding:"5px 12px", background:engine==="autodesk"?"rgba(6,150,215,.1)":"rgba(0,210,190,.07)", border:`1px solid ${engine==="autodesk"?"rgba(6,150,215,.3)":"rgba(0,210,190,.22)"}`, borderRadius:20 }}>
              <div style={{ width:6, height:6, borderRadius:"50%", background:engine==="autodesk"?"var(--aps)":"var(--teal)", animation:"pulse 2s infinite" }} />
              <span style={{ fontSize:10, fontWeight:700, color:engine==="autodesk"?"var(--aps)":"var(--teal)" }}>
                {engine==="autodesk" ? "Autodesk APS Viewer" : "Three.js Engine"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* ── Viewer + info panel ── */}
      <div style={{ display:"flex", flex:1, overflow:"hidden" }}>

        {/* 3D canvas */}
        <div style={{ flex:1, position:"relative" }}>
          <AutodeskViewer model={model} onEngine={setEngine} />
        </div>

        {/* Info sidebar */}
        <div style={{ width:250, background:"var(--bg1)", borderLeft:"1px solid var(--bd)", display:"flex", flexDirection:"column", overflowY:"auto", flexShrink:0 }}>

          {/* APS branding */}
          <div style={{ padding:"18px 20px", borderBottom:"1px solid var(--bd)", display:"flex", alignItems:"center", gap:10 }}>
            <div style={{ width:34, height:34, background:"var(--aps)", borderRadius:7, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
              <svg width="17" height="17" viewBox="0 0 17 17" fill="none">
                <path d="M8.5 1.5L15 5.2V11.8L8.5 15.5L2 11.8V5.2Z" stroke="white" strokeWidth="1.2" fill="none"/>
                <circle cx="8.5" cy="8.5" r="2.2" fill="white"/>
              </svg>
            </div>
            <div>
              <div style={{ fontSize:11, fontWeight:700, color:"var(--aps)", letterSpacing:".1em" }}>AUTODESK APS</div>
              <div style={{ fontSize:10, color:"var(--t3)", marginTop:2 }}>Platform Services Viewer</div>
            </div>
          </div>

          {/* Metadata */}
          <div style={{ padding:"18px 20px", borderBottom:"1px solid var(--bd)" }}>
            <p style={{ fontSize:10, fontWeight:700, color:"var(--t3)", letterSpacing:".1em", marginBottom:14 }}>MODEL INFO</p>
            {[
              ["Name",     model.name],
              ["Format",   model.fmt?.toUpperCase()],
              ["Category", model.cat||"—"],
              ["File Size",model.size||"—"],
              ["Uploaded", model.date],
              ["Author",   model.author||"admin"],
            ].map(([k,v]) => (
              <div key={k} style={{ display:"flex", justifyContent:"space-between", alignItems:"flex-start", gap:8, marginBottom:10 }}>
                <span style={{ fontSize:11, color:"var(--t3)", flexShrink:0 }}>{k}</span>
                <span style={{ fontSize:11, color:k==="Format"?"var(--teal)":"var(--t2)", textAlign:"right", wordBreak:"break-all" }}>{v}</span>
              </div>
            ))}
          </div>

          {/* Description */}
          {model.desc && (
            <div style={{ padding:"18px 20px", borderBottom:"1px solid var(--bd)" }}>
              <p style={{ fontSize:10, fontWeight:700, color:"var(--t3)", letterSpacing:".1em", marginBottom:10 }}>DESCRIPTION</p>
              <p style={{ fontSize:12, color:"var(--t2)", lineHeight:1.75 }}>{model.desc}</p>
            </div>
          )}

          {/* Format matrix */}
          <div style={{ padding:"18px 20px" }}>
            <p style={{ fontSize:10, fontWeight:700, color:"var(--t3)", letterSpacing:".1em", marginBottom:12 }}>APS FORMAT SUPPORT</p>
            {[
              ["OBJ","obj","Local · Three.js"],
              ["STL","stl","Local · Three.js"],
              ["RVT","rvt","APS Cloud API"],
              ["DWG","dwg","APS Cloud API"],
              ["FBX","fbx","APS Cloud API"],
              ["IFC","ifc","APS Cloud API"],
            ].map(([label,cls,note]) => (
              <div key={label} style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:9 }}>
                <span className={`badge b-${cls}`}>{label}</span>
                <span style={{ fontSize:10, color:note.startsWith("Local")?"var(--ok)":"var(--aps)", fontWeight:500 }}>{note}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 12 · GALLERY PAGE
══════════════════════════════════════════════════════════════ */
function GalleryPage({ onView }) {
  const { models }           = useStore()
  const [search, setSearch]  = useState("")
  const [cat, setCat]        = useState("all")
  const cats    = ["all", ...new Set(models.map(m=>m.cat).filter(Boolean))]
  const visible = models.filter(m =>
    (!search || m.name.toLowerCase().includes(search.toLowerCase()) || (m.desc||"").toLowerCase().includes(search.toLowerCase())) &&
    (cat==="all" || m.cat===cat)
  )

  return (
    <div style={{ padding:"28px 28px" }}>

      {/* Page header */}
      <div style={{ marginBottom:28 }}>
        <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:19, fontWeight:700, letterSpacing:".1em", marginBottom:7 }}>3D MODEL VAULT</h1>
        <p style={{ fontSize:12, color:"var(--t3)" }}>{visible.length} of {models.length} models · Autodesk APS Viewer · Read-only access</p>
      </div>

      {/* Filters row */}
      <div style={{ display:"flex", gap:12, marginBottom:28, flexWrap:"wrap", alignItems:"center" }}>
        <div style={{ position:"relative" }}>
          <input className="field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search models…"
            style={{ paddingLeft:36, width:240, padding:"9px 14px 9px 36px" }} />
          <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--t3)", fontSize:15, pointerEvents:"none", lineHeight:1 }}>⌕</span>
        </div>
        <div style={{ display:"flex", gap:6, flexWrap:"wrap" }}>
          {cats.map(c => (
            <button key={c} onClick={()=>setCat(c)}
              style={{ padding:"7px 15px", borderRadius:20, border:`1px solid ${cat===c?"var(--aps)":"var(--bd)"}`, background:cat===c?"rgba(6,150,215,.12)":"transparent", color:cat===c?"var(--aps)":"var(--t3)", fontSize:12, fontWeight:cat===c?500:400, cursor:"pointer", transition:"all .18s" }}
              onMouseEnter={e=>{ if(cat!==c){ e.currentTarget.style.borderColor="var(--bd2)"; e.currentTarget.style.color="var(--t2)" }}}
              onMouseLeave={e=>{ if(cat!==c){ e.currentTarget.style.borderColor="var(--bd)";  e.currentTarget.style.color="var(--t3)" }}}>
              {c==="all" ? `All (${models.length})` : c}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(auto-fill,minmax(238px,1fr))", gap:18 }}>
        {visible.map((m,i) => <ModelCard key={m.id} model={m} idx={i} onClick={()=>onView(m)} />)}
      </div>

      {!visible.length && (
        <div style={{ textAlign:"center", padding:"70px 0", color:"var(--t3)" }}>
          <div style={{ fontSize:48, marginBottom:16, animation:"float 3s ease-in-out infinite" }}>⬡</div>
          <p style={{ fontSize:14 }}>No models match your search</p>
        </div>
      )}
    </div>
  )
}

function ModelCard({ model, idx, onClick }) {
  const [hov, setHov] = useState(false)
  const col = model.color || "#0696d7"
  return (
    <div className="mcard" onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{ animationDelay:`${idx*.045}s`, borderColor:hov?col:"var(--bd)", boxShadow:hov?`0 18px 42px ${col}22`:"0 2px 8px rgba(0,0,0,.35)" }}>

      {/* 3D mini preview */}
      <div style={{ height:155, position:"relative", overflow:"hidden", background:`radial-gradient(circle at 50% 65%,${col}20 0%,var(--bg0) 68%)` }}>
        <ThreeRenderer model={model} mini={true} />
        <div style={{ position:"absolute", top:10, left:10 }}>
          <span className={`badge b-${model.fmt}`}>{model.fmt}</span>
        </div>
        {/* Hover CTA */}
        {hov && (
          <div style={{ position:"absolute", inset:0, display:"flex", alignItems:"center", justifyContent:"center", background:`${col}0e`, animation:"fadeUp .15s ease" }}>
            <div style={{ padding:"9px 20px", background:`${col}28`, border:`1px solid ${col}65`, borderRadius:24, fontSize:12, fontWeight:600, color:col, letterSpacing:".05em" }}>
              ▶  Open in Viewer
            </div>
          </div>
        )}
      </div>

      {/* Card body */}
      <div style={{ padding:"15px 16px" }}>
        <div style={{ fontSize:14, fontWeight:600, color:"var(--t1)", marginBottom:5, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{model.name}</div>
        <p style={{ fontSize:11, color:"var(--t3)", lineHeight:1.65, height:36, overflow:"hidden", marginBottom:12 }}>{model.desc}</p>
        <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between" }}>
          <span style={{ fontSize:11, fontWeight:500, color:col, background:`${col}16`, padding:"3px 10px", borderRadius:4 }}>{model.cat||"General"}</span>
          <span style={{ fontSize:10, color:"var(--t3)" }}>{model.date}</span>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 13 · ADMIN DASHBOARD
══════════════════════════════════════════════════════════════ */
function AdminDash({ onView }) {
  const { models, deleteModel } = useStore()
  const [sub,     setSub]     = useState("list")
  const [editing, setEditing] = useState(null)
  const [search,  setSearch]  = useState("")
  const [toast,   setToast]   = useState(null)
  const [confirm, setConfirm] = useState(null)   // id to confirm-delete

  const toast$ = (msg, type="ok") => { setToast({msg,type}); setTimeout(()=>setToast(null),3200) }
  const startEdit = m => { setEditing(m); setSub("form") }
  const startAdd  = () => { setEditing(null); setSub("form") }
  const handleSave = data => { toast$(editing?"Model updated successfully":"Model uploaded to vault"); setSub("list"); setEditing(null) }
  const handleDel  = id => { deleteModel(id); setConfirm(null); toast$("Model deleted","warn") }

  if (sub==="form") return <ModelForm model={editing} onSave={handleSave} onCancel={()=>{setSub("list");setEditing(null)}} />

  const fc = f => models.filter(m=>m.fmt===f).length
  const rows = models.filter(m =>
    !search || m.name.toLowerCase().includes(search.toLowerCase()) || (m.cat||"").toLowerCase().includes(search.toLowerCase())
  )

  return (
    <div style={{ padding:"28px 28px", position:"relative" }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", justifyContent:"space-between", marginBottom:28 }}>
        <div>
          <h1 style={{ fontFamily:"Orbitron,sans-serif", fontSize:19, fontWeight:700, letterSpacing:".1em", marginBottom:7 }}>MODEL LIBRARY</h1>
          <p style={{ fontSize:12, color:"var(--t3)" }}>Admin control panel · {models.length} models indexed</p>
        </div>
        <button onClick={startAdd} className="btn btn-blue" style={{ gap:10, padding:"10px 22px" }}>
          <span style={{ fontSize:18, lineHeight:1, marginTop:-1 }}>+</span> Upload Model
        </button>
      </div>

      {/* Stats */}
      <div style={{ display:"grid", gridTemplateColumns:"repeat(5,1fr)", gap:14, marginBottom:28 }}>
        {[
          ["Total",     models.length,                     "var(--aps)"   ],
          ["OBJ",       fc("obj"),                         "var(--teal)"  ],
          ["STL",       fc("stl"),                         "var(--purple)"],
          ["Built-in",  fc("builtin"),                     "var(--warn)"  ],
          ["APS Files", fc("rvt")+fc("dwg")+fc("fbx"),     "var(--ok)"    ],
        ].map(([label, count, color]) => (
          <div key={label} style={{ background:"var(--bg2)", border:"1px solid var(--bd)", borderRadius:9, padding:"18px 20px", cursor:"default" }}>
            <div style={{ fontFamily:"Orbitron,sans-serif", fontSize:26, fontWeight:700, color, marginBottom:5, lineHeight:1 }}>{count}</div>
            <div style={{ fontSize:11, fontWeight:600, color:"var(--t3)", letterSpacing:".1em" }}>{label.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* Search */}
      <div style={{ marginBottom:16, position:"relative", maxWidth:380 }}>
        <input className="field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search models…" style={{ paddingLeft:36 }} />
        <span style={{ position:"absolute", left:12, top:"50%", transform:"translateY(-50%)", color:"var(--t3)", fontSize:15, pointerEvents:"none" }}>⌕</span>
      </div>

      {/* Table */}
      <div style={{ background:"var(--bg2)", border:"1px solid var(--bd)", borderRadius:10, overflow:"hidden" }}>
        {/* Header row */}
        <div style={{ display:"grid", gridTemplateColumns:"1fr 82px 115px 80px 110px 175px", padding:"11px 20px", background:"var(--bg3)", borderBottom:"1px solid var(--bd)", gap:8 }}>
          {["MODEL","FORMAT","CATEGORY","SIZE","DATE","ACTIONS"].map(h => (
            <span key={h} style={{ fontSize:10, fontWeight:700, color:"var(--t3)", letterSpacing:".1em" }}>{h}</span>
          ))}
        </div>

        {!rows.length && (
          <div style={{ padding:"48px", textAlign:"center", color:"var(--t3)" }}>No models found</div>
        )}

        {rows.map((m, i) => (
          <div key={m.id} className="trow" style={{ display:"grid", gridTemplateColumns:"1fr 82px 115px 80px 110px 175px", padding:"15px 20px", borderBottom:i<rows.length-1?"1px solid var(--bd)":"none", alignItems:"center", gap:8 }}>
            {/* Name + desc */}
            <div style={{ display:"flex", alignItems:"center", gap:12, minWidth:0 }}>
              <div style={{ width:36, height:36, borderRadius:8, background:`${m.color||"#0696d7"}18`, border:`1px solid ${m.color||"#0696d7"}44`, display:"flex", alignItems:"center", justifyContent:"center", flexShrink:0 }}>
                <span style={{ fontSize:15, color:m.color||"#0696d7" }}>⬡</span>
              </div>
              <div style={{ minWidth:0 }}>
                <div style={{ fontSize:13, fontWeight:500, color:"var(--t1)", marginBottom:3, whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{m.name}</div>
                <div style={{ fontSize:11, color:"var(--t3)", whiteSpace:"nowrap", overflow:"hidden", textOverflow:"ellipsis" }}>{m.desc}</div>
              </div>
            </div>
            <div><span className={`badge b-${m.fmt}`}>{m.fmt}</span></div>
            <div style={{ fontSize:12, color:"var(--t2)" }}>{m.cat||"—"}</div>
            <div style={{ fontSize:12, color:"var(--t2)" }}>{m.size||"—"}</div>
            <div style={{ fontSize:11, color:"var(--t3)" }}>{m.date}</div>
            <div style={{ display:"flex", gap:6 }}>
              <button onClick={()=>onView(m)}     className="btn btn-sm" style={{ background:"rgba(6,150,215,.09)",  border:"1px solid rgba(6,150,215,.32)",  color:"var(--aps)",    borderRadius:6, padding:"5px 11px" }}>View</button>
              <button onClick={()=>startEdit(m)}  className="btn btn-edit btn-sm" style={{ borderRadius:6 }}>Edit</button>
              <button onClick={()=>setConfirm(m.id)} className="btn btn-danger btn-sm" style={{ borderRadius:6 }}>Del</button>
            </div>
          </div>
        ))}
      </div>

      {/* Confirm-delete dialog */}
      {confirm && (
        <div style={{ position:"fixed", inset:0, background:"rgba(0,0,0,.65)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:999, backdropFilter:"blur(4px)" }}>
          <div style={{ background:"var(--bg2)", border:"1px solid var(--bd)", borderRadius:12, padding:28, maxWidth:380, width:"90%", animation:"fadeUp .2s ease", boxShadow:"var(--shadow)" }}>
            <div style={{ fontSize:15, fontWeight:600, marginBottom:10, color:"var(--t1)" }}>Delete this model?</div>
            <p style={{ fontSize:12, color:"var(--t3)", marginBottom:20, lineHeight:1.6 }}>This action cannot be undone. The 3D model and all its data will be permanently removed from the vault.</p>
            <div style={{ display:"flex", gap:10, justifyContent:"flex-end" }}>
              <button onClick={()=>setConfirm(null)} className="btn btn-ghost" style={{ padding:"8px 18px" }}>Cancel</button>
              <button onClick={()=>handleDel(confirm)} className="btn btn-danger" style={{ padding:"8px 18px", fontSize:13 }}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toast && (
        <div style={{ position:"fixed", bottom:28, right:28, padding:"13px 20px", background:toast.type==="ok"?"rgba(34,197,94,.1)":"rgba(245,158,11,.1)", border:`1px solid ${toast.type==="ok"?"rgba(34,197,94,.3)":"rgba(245,158,11,.3)"}`, borderRadius:9, color:toast.type==="ok"?"var(--ok)":"var(--warn)", fontSize:13, fontWeight:500, animation:"fadeUp .3s ease", display:"flex", gap:10, alignItems:"center", zIndex:500 }}>
          {toast.type==="ok" ? "✓" : "⚠"} {toast.msg}
        </div>
      )}
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 14 · MODEL FORM  (upload / edit) — inline page
══════════════════════════════════════════════════════════════ */
const FMT_OPTS  = [
  { v:"obj", l:"OBJ — Wavefront 3D Object (renders locally)",        aps:false },
  { v:"stl", l:"STL — Stereolithography (renders locally)",           aps:false },
  { v:"rvt", l:"RVT — Autodesk Revit (requires APS cloud)",           aps:true  },
  { v:"dwg", l:"DWG — AutoCAD Drawing (requires APS cloud)",          aps:true  },
  { v:"fbx", l:"FBX — Filmbox (requires APS cloud)",                  aps:true  },
  { v:"ifc", l:"IFC — Industry Foundation Classes (requires APS)",    aps:true  },
]
const GEO_OPTS    = ["box","sphere","torus","cylinder","cone","octahedron","tetrahedron","torusknot"]
const COLOR_OPTS  = ["#0696d7","#00d2be","#8b5cf6","#22c55e","#f59e0b","#ef4444","#ffd700","#e040fb"]

function ModelForm({ model, onSave, onCancel }) {
  const { addModel, updateModel } = useStore()
  const isEdit = !!model
  const [f, setF] = useState({
    id:       model?.id        || null,
    name:     model?.name      || "",
    desc:     model?.desc      || "",
    cat:      model?.cat       || "",
    fmt:      (model?.fmt === "builtin" ? "obj" : model?.fmt) || "obj",
    geo:      model?.geo       || "torusknot",
    color:    model?.color     || "#0696d7",
    fileData: model?.fileData  || null,
    fileName: model?.fileName  || "",
    size:     model?.size      || "—",
  })
  const [dragging, setDragging] = useState(false)
  const [apsWarn, setApsWarn]   = useState(() => FMT_OPTS.find(o=>o.v===f.fmt)?.aps || false)
  const fileRef = useRef()

  const set = (key, val) => setF(p => ({ ...p, [key]:val }))
  const setFmt = v => { set("fmt",v); setApsWarn(FMT_OPTS.find(o=>o.v===v)?.aps||false) }

  const ingest = file => {
    if (!file) return
    const ext = file.name.split(".").pop().toLowerCase()
    if (!FMT_OPTS.find(o=>o.v===ext)) { alert(`Unsupported format: .${ext}`); return }
    const kb = (file.size/1024).toFixed(1)
    setF(p=>({ ...p, fmt:ext, size:`${kb} KB`, fileName:file.name }))
    if (["obj","stl"].includes(ext)) {
      const fr = new FileReader()
      fr.onload = e => setF(p=>({ ...p, fileData:e.target.result }))
      fr.readAsText(file)
    } else {
      setF(p=>({ ...p, fileData:null }))  // APS cloud formats — metadata only
    }
  }

  const submit = () => {
    if (!f.name.trim()) return
    const data = { ...f, fmt: f.fileData ? f.fmt : (f.fileName ? f.fmt : "builtin") }
    if (isEdit) { updateModel(data) } else { addModel(data) }
    onSave(data)
  }

  const clearFile = () => setF(p => ({ ...p, fileData:null, fileName:"", size:"—", fmt:"obj" }))

  const previewModel = { ...f, fileData:["obj","stl"].includes(f.fmt) ? f.fileData : null }

  return (
    <div style={{ padding:"28px 28px", animation:"fadeUp .3s ease", maxHeight:"calc(100vh - 56px)", overflowY:"auto" }}>

      {/* Header */}
      <div style={{ display:"flex", alignItems:"center", gap:14, marginBottom:30 }}>
        <button onClick={onCancel} className="btn btn-ghost btn-sm">← Back</button>
        <div>
          <h2 style={{ fontFamily:"Orbitron,sans-serif", fontSize:16, fontWeight:700, letterSpacing:".1em" }}>{isEdit?"EDIT MODEL":"UPLOAD MODEL"}</h2>
          <p style={{ fontSize:12, color:"var(--t3)", marginTop:4 }}>{isEdit?"Modify metadata or replace the 3D file":"Add a new 3D model to the APS vault"}</p>
        </div>
      </div>

      <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:28, maxWidth:980 }}>

        {/* ── Left: metadata fields ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

          <div>
            <label className="lbl">Model Name <span style={{ color:"var(--danger)" }}>*</span></label>
            <input className="field" value={f.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Turbine Assembly Rev 3" />
          </div>

          <div>
            <label className="lbl">Description</label>
            <textarea className="field" value={f.desc} onChange={e=>set("desc",e.target.value)} rows={3} placeholder="Technical description…" style={{ resize:"vertical" }} />
          </div>

          <div>
            <label className="lbl">Category</label>
            <input className="field" value={f.cat} onChange={e=>set("cat",e.target.value)} placeholder="e.g. Engineering, Architecture…" />
          </div>

          <div>
            <label className="lbl">File Format</label>
            <select className="field" value={f.fmt} onChange={e=>setFmt(e.target.value)} style={{ cursor:"pointer" }}>
              {FMT_OPTS.map(o => <option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>

          {apsWarn && (
            <div style={{ padding:"13px 15px", background:"rgba(6,150,215,.07)", border:"1px solid rgba(6,150,215,.28)", borderRadius:8 }}>
              <div style={{ fontSize:12, fontWeight:600, color:"var(--aps)", marginBottom:5 }}>ⓘ  Autodesk APS Required</div>
              <div style={{ fontSize:11, color:"var(--t3)", lineHeight:1.75 }}>
                This format requires the <strong style={{ color:"var(--teal)" }}>Model Derivative API</strong> for cloud translation.
                Configure <code style={{ fontSize:10, color:"var(--teal)" }}>APS_CLIENT_ID</code> and{" "}
                <code style={{ fontSize:10, color:"var(--teal)" }}>APS_CLIENT_SECRET</code> in your backend server.
              </div>
            </div>
          )}

          {/* Accent color */}
          <div>
            <label className="lbl">Accent Color</label>
            <div style={{ display:"flex", gap:10, flexWrap:"wrap" }}>
              {COLOR_OPTS.map(c => (
                <div key={c} onClick={()=>set("color",c)}
                  style={{ width:28, height:28, borderRadius:"50%", background:c, cursor:"pointer", border:f.color===c?"3px solid white":"3px solid transparent", transition:"all .18s", boxShadow:f.color===c?`0 0 12px ${c}`:"none" }} />
              ))}
            </div>
          </div>

          {/* Fallback geometry (when no file) */}
          {!f.fileData && (
            <div>
              <label className="lbl">Preview Geometry</label>
              <div style={{ display:"grid", gridTemplateColumns:"repeat(4,1fr)", gap:7 }}>
                {GEO_OPTS.map(g => (
                  <button key={g} onClick={()=>set("geo",g)}
                    style={{ padding:"8px 4px", borderRadius:6, background:f.geo===g?"rgba(6,150,215,.14)":"var(--bg3)", border:`1px solid ${f.geo===g?"var(--aps)":"var(--bd)"}`, color:f.geo===g?"var(--aps)":"var(--t3)", fontSize:10, fontWeight:f.geo===g?600:400, cursor:"pointer", transition:"all .18s", textTransform:"uppercase", letterSpacing:".04em" }}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* ── Right: file drop + live preview ── */}
        <div style={{ display:"flex", flexDirection:"column", gap:18 }}>

          {/* Drop zone */}
          <div>
            <label className="lbl">Upload 3D File</label>
            <div
              onDragOver={e=>{e.preventDefault();setDragging(true)}}
              onDragLeave={()=>setDragging(false)}
              onDrop={e=>{e.preventDefault();setDragging(false);ingest(e.dataTransfer.files[0])}}
              onClick={()=>fileRef.current.click()}
              style={{ border:`2px dashed ${dragging?"var(--aps)":"var(--bd2)"}`, borderRadius:9, minHeight:160, padding:"28px 20px", textAlign:"center", cursor:"pointer", background:dragging?"rgba(6,150,215,.06)":"var(--bg3)", transition:"all .2s", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", gap:10 }}>
              <input ref={fileRef} type="file" accept=".obj,.stl,.rvt,.dwg,.fbx,.ifc" style={{ display:"none" }} onChange={e=>ingest(e.target.files[0])} />
              {f.fileName ? (
                <>
                  <div style={{ fontSize:32, color:"var(--ok)" }}>✓</div>
                  <div style={{ fontSize:13, fontWeight:600, color:"var(--ok)" }}>{f.fileName}</div>
                  <div style={{ fontSize:11, color:"var(--t3)" }}>{f.size}</div>
                  <button onClick={e=>{e.stopPropagation();clearFile()}}
                    style={{ background:"none", border:"none", color:"var(--danger)", fontSize:11, cursor:"pointer", textDecoration:"underline", marginTop:4 }}>
                    Remove file
                  </button>
                </>
              ) : (
                <>
                  <div style={{ width:50, height:50, background:"rgba(6,150,215,.1)", border:"1px solid rgba(6,150,215,.3)", borderRadius:10, display:"flex", alignItems:"center", justifyContent:"center", fontSize:22, color:"var(--aps)" }}>⬡</div>
                  <div style={{ fontSize:14, fontWeight:500, color:"var(--t2)" }}>Drop your 3D file here</div>
                  <div style={{ fontSize:12, color:"var(--t3)" }}>or click to browse</div>
                  <div style={{ fontSize:11, color:"var(--t3)", lineHeight:1.75, maxWidth:260, marginTop:4 }}>
                    <strong style={{ color:"var(--ok)" }}>OBJ · STL</strong> — rendered locally via Three.js / APS Viewer<br/>
                    <strong style={{ color:"var(--aps)" }}>RVT · DWG · FBX · IFC</strong> — requires APS Model Derivative API
                  </div>
                </>
              )}
            </div>
          </div>

          {/* Live Three.js preview */}
          <div>
            <label className="lbl">Live Preview</label>
            <div style={{ height:228, background:"var(--bg0)", border:"1px solid var(--bd)", borderRadius:9, overflow:"hidden" }}>
              <ThreeRenderer model={previewModel} />
            </div>
          </div>

          {/* Form actions */}
          <div style={{ display:"flex", gap:12 }}>
            <button onClick={onCancel} className="btn btn-ghost" style={{ flex:1, padding:"12px" }}>Cancel</button>
            <button onClick={submit} className="btn btn-blue" disabled={!f.name.trim()} style={{ flex:2, padding:"12px", fontSize:14 }}>
              {isEdit ? "✓  Save Changes" : "↑  Upload to Vault"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 15 · APP SHELL + ROUTER
══════════════════════════════════════════════════════════════ */
function AppShell() {
  const { user, ready }                 = useAuth()
  const [page, setPage]                 = useState(null)
  const [activeModel, setActiveModel]   = useState(null)

  // Set default page when user logs in
  useEffect(() => {
    if (user) setPage(user.role==="admin" ? "admin" : "gallery")
  }, [user])

  // Loading screen
  if (!ready) return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column", alignItems:"center", justifyContent:"center", background:"var(--bg0)", gap:20 }}>
      <div style={{ position:"relative", width:52, height:52 }}>
        <div style={{ position:"absolute", inset:0, border:"2.5px solid var(--bd)", borderTopColor:"var(--aps)", borderRadius:"50%", animation:"spin .9s linear infinite" }} />
        <div style={{ position:"absolute", inset:10, border:"2px solid var(--bd)", borderBottomColor:"var(--teal)", borderRadius:"50%", animation:"spin 1.5s linear infinite reverse" }} />
      </div>
      <div style={{ textAlign:"center" }}>
        <p style={{ fontSize:14, fontWeight:500, color:"var(--t2)", marginBottom:5 }}>Initialising Autodesk Vault</p>
        <p style={{ fontSize:12, color:"var(--t3)" }}>Loading APS Platform Services…</p>
      </div>
    </div>
  )

  // Not authenticated
  if (!user) return <LoginPage />

  const openViewer  = m => { setActiveModel(m); setPage("viewer") }
  const closeViewer = () => { setActiveModel(null); setPage(user.role==="admin"?"admin":"gallery") }
  const navigate    = p => { setActiveModel(null); setPage(p) }

  return (
    <div style={{ minHeight:"100vh", display:"flex", flexDirection:"column" }}>
      <Navbar page={page} navigate={navigate} />
      <main style={{ flex:1, overflow:"auto" }}>
        {page==="viewer"  && activeModel   && <ViewerPage  model={activeModel} onBack={closeViewer} />}
        {page==="gallery"                  && <GalleryPage onView={openViewer} />}
        {page==="admin"   && user.role==="admin" && <AdminDash  onView={openViewer} />}
      </main>
    </div>
  )
}

/* ══════════════════════════════════════════════════════════════
   § 16 · ROOT EXPORT
══════════════════════════════════════════════════════════════ */
export default function App() {
  return (
    <AuthProvider>
      <StoreProvider>
        <GlobalStyles />
        <AppShell />
      </StoreProvider>
    </AuthProvider>
  )
}
