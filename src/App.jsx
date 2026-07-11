/**
 * ╔══════════════════════════════════════════════════════════════╗
 * ║  AUTODESK 3D MODEL VAULT                                     ║
 * ║  React 18 · Three.js · Autodesk APS Viewer SDK 7.x          ║
 * ║  Admin: upload / edit / delete · Viewer: browse & view       ║
 * ╚══════════════════════════════════════════════════════════════╝
 */
import { useState, useEffect, useRef, useContext, createContext } from "react"
import * as THREE from "three"

/* ════════════════════════════════════════════════════
   GLOBAL CSS
════════════════════════════════════════════════════ */
function GlobalStyles() {
  useEffect(() => {
    const font = document.createElement("link")
    font.rel = "stylesheet"
    font.href = "https://fonts.googleapis.com/css2?family=Orbitron:wght@500;700&family=Inter:wght@300;400;500;600&display=swap"
    document.head.appendChild(font)

    const s = document.createElement("style")
    s.id = "vault-css"
    s.textContent = `
*,*::before,*::after{box-sizing:border-box;margin:0;padding:0}
:root{
  --aps:#0696d7; --aps-h:#0576b0; --aps-g:rgba(6,150,215,.22);
  --teal:#00d2be; --purple:#8b5cf6; --green:#22c55e;
  --warn:#f59e0b; --red:#ef4444;
  --bg0:#08111f; --bg1:#0c1826; --bg2:#101e30; --bg3:#152438; --bg4:#1c2f48;
  --bd:#1e3550; --bd2:#284d70;
  --t1:#ddeeff; --t2:#6b9ec4; --t3:#2d5070;
  --r:8px; --sh:0 20px 50px rgba(0,0,0,.6);
}
html,body{background:var(--bg0);color:var(--t1);font-family:'Inter',-apple-system,sans-serif;min-height:100vh;overflow-x:hidden}
::-webkit-scrollbar{width:5px;height:5px}
::-webkit-scrollbar-thumb{background:var(--aps);border-radius:3px}
::-webkit-scrollbar-track{background:var(--bg0)}
@keyframes fadeUp{from{opacity:0;transform:translateY(12px)}to{opacity:1;transform:translateY(0)}}
@keyframes spin{to{transform:rotate(360deg)}}
@keyframes pulse{0%,100%{opacity:.35}50%{opacity:1}}
@keyframes glow{0%,100%{box-shadow:0 0 14px rgba(6,150,215,.4)}50%{box-shadow:0 0 34px rgba(6,150,215,.9),0 0 68px rgba(6,150,215,.2)}}
@keyframes float{0%,100%{transform:translateY(0)}50%{transform:translateY(-9px)}}
@keyframes shimmer{0%{opacity:.5}50%{opacity:1}100%{opacity:.5}}
button,input,textarea,select{font-family:inherit}

/* buttons */
.btn{display:inline-flex;align-items:center;justify-content:center;gap:7px;cursor:pointer;border:none;border-radius:var(--r);font-size:13px;font-weight:500;transition:all .18s;line-height:1}
.btn:disabled{opacity:.4;pointer-events:none}
.primary{background:var(--aps);color:#fff;padding:10px 22px}
.primary:hover{background:var(--aps-h);transform:translateY(-1px);box-shadow:0 8px 24px var(--aps-g)}
.ghost{background:transparent;border:1px solid var(--bd2);color:var(--t2);padding:9px 18px}
.ghost:hover{border-color:var(--aps);color:var(--aps)}
.danger{background:rgba(239,68,68,.09);border:1px solid rgba(239,68,68,.32);color:var(--red);padding:7px 13px;font-size:12px}
.danger:hover{background:rgba(239,68,68,.2)}
.edit-btn{background:rgba(139,92,246,.09);border:1px solid rgba(139,92,246,.32);color:var(--purple);padding:7px 13px;font-size:12px}
.edit-btn:hover{background:rgba(139,92,246,.2)}
.view-btn{background:rgba(6,150,215,.09);border:1px solid rgba(6,150,215,.3);color:var(--aps);padding:7px 13px;font-size:12px}
.view-btn:hover{background:rgba(6,150,215,.2)}

/* form */
.field{width:100%;background:var(--bg3);border:1px solid var(--bd);border-radius:var(--r);color:var(--t1);padding:10px 14px;font-size:13px;outline:none;transition:border .2s}
.field:focus{border-color:var(--aps)}
.field::placeholder{color:var(--t3)}
.lbl{display:block;font-size:11px;font-weight:600;color:var(--t3);letter-spacing:.08em;text-transform:uppercase;margin-bottom:6px}

/* badges */
.badge{display:inline-block;padding:2px 9px;border-radius:4px;font-size:10px;font-weight:700;letter-spacing:.05em;text-transform:uppercase;border:1px solid}
.b-obj{color:#00d2be;border-color:rgba(0,210,190,.4);background:rgba(0,210,190,.08)}
.b-stl{color:#8b5cf6;border-color:rgba(139,92,246,.4);background:rgba(139,92,246,.08)}
.b-rvt{color:#f59e0b;border-color:rgba(245,158,11,.4);background:rgba(245,158,11,.08)}
.b-dwg{color:#ef4444;border-color:rgba(239,68,68,.4);background:rgba(239,68,68,.08)}
.b-fbx{color:#0696d7;border-color:rgba(6,150,215,.4);background:rgba(6,150,215,.08)}
.b-ifc{color:#22c55e;border-color:rgba(34,197,94,.4);background:rgba(34,197,94,.08)}
.b-builtin{color:#f59e0b;border-color:rgba(245,158,11,.3);background:rgba(245,158,11,.07)}
.b-admin{color:#8b5cf6;border-color:rgba(139,92,246,.35);background:rgba(139,92,246,.09)}
.b-viewer{color:#0696d7;border-color:rgba(6,150,215,.35);background:rgba(6,150,215,.09)}

/* cards */
.mcard{background:var(--bg2);border:1px solid var(--bd);border-radius:12px;overflow:hidden;cursor:pointer;transition:border-color .22s,transform .22s,box-shadow .22s;animation:fadeUp .4s ease both}
.mcard:hover{border-color:var(--aps);transform:translateY(-5px);box-shadow:0 20px 44px rgba(6,150,215,.18)}
.trow{transition:background .14s}
.trow:hover{background:rgba(6,150,215,.05)}

/* APS Viewer dark overrides */
.adsk-viewing-viewer .adsk-toolbar{background:rgba(8,17,31,.9)!important;border-color:var(--bd)!important;backdrop-filter:blur(10px)}
.adsk-viewing-viewer .adsk-button{color:var(--t2)!important}
.adsk-viewing-viewer .adsk-button:hover,.adsk-viewing-viewer .adsk-button.active{color:var(--aps)!important;background:rgba(6,150,215,.12)!important}
.adsk-viewing-viewer .docking-panel{background:var(--bg2)!important;border-color:var(--bd)!important}
.adsk-viewing-viewer .docking-panel-title-bar{background:var(--bg1)!important;color:var(--t1)!important;border-color:var(--bd)!important}
    `
    document.head.appendChild(s)
    return () => { try { document.head.removeChild(s) } catch {} }
  }, [])
  return null
}

/* ════════════════════════════════════════════════════
   AUTH
════════════════════════════════════════════════════ */
const AuthCtx = createContext(null)
const USERS = [
  { id:1, username:"admin",  password:"admin123",  role:"admin",  name:"Alex Admin"  },
  { id:2, username:"viewer", password:"viewer123", role:"viewer", name:"Val Viewer"  },
]
const mkTok = u  => btoa(JSON.stringify({ ...u, exp: Date.now() + 7200000 }))
const rdTok = t  => { try { const p = JSON.parse(atob(t)); return p.exp > Date.now() ? p : null } catch { return null } }

function AuthProvider({ children }) {
  const [user,  setUser]  = useState(null)
  const [ready, setReady] = useState(false)
  useEffect(() => {
    try {
      const t = sessionStorage.getItem("v_tok")
      const u = sessionStorage.getItem("v_usr")
      if (t && u && rdTok(t)) setUser(JSON.parse(u))
    } catch {}
    setReady(true)
  }, [])
  const login = (username, password) => {
    const found = USERS.find(u => u.username === username && u.password === password)
    if (!found) return { ok: false, err: "Invalid username or password" }
    const { password: _, ...safe } = found
    try { sessionStorage.setItem("v_tok", mkTok(safe)); sessionStorage.setItem("v_usr", JSON.stringify(safe)) } catch {}
    setUser(safe); return { ok: true }
  }
  const logout = () => {
    try { sessionStorage.removeItem("v_tok"); sessionStorage.removeItem("v_usr") } catch {}
    setUser(null)
  }
  return <AuthCtx.Provider value={{ user, ready, login, logout }}>{children}</AuthCtx.Provider>
}
const useAuth = () => useContext(AuthCtx)

/* ════════════════════════════════════════════════════
   MODEL STORE  (shared between admin & viewer via context)
════════════════════════════════════════════════════ */
const StoreCtx = createContext(null)
const DEMO_MODELS = [
  { id:"d1", name:"Torus Knot",     desc:"Parametric torus-knot — complex surface topology study", cat:"Engineering",  fmt:"builtin", geo:"torusknot",  color:"#0696d7", size:"—", date:"2025-03-10", author:"admin" },
  { id:"d2", name:"CFD Sphere",     desc:"High-resolution sphere mesh for fluid dynamics analysis",  cat:"Simulation",   fmt:"builtin", geo:"sphere",     color:"#22c55e", size:"—", date:"2025-03-18", author:"admin" },
  { id:"d3", name:"Hex Lattice",    desc:"Structural cubic lattice — load distribution modelling",  cat:"Architecture", fmt:"builtin", geo:"box",        color:"#8b5cf6", size:"—", date:"2025-04-01", author:"admin" },
  { id:"d4", name:"Turbine Ring",   desc:"Annular cross-section for rotational flow simulation",    cat:"Mechanical",   fmt:"builtin", geo:"torus",      color:"#f59e0b", size:"—", date:"2025-04-08", author:"admin" },
]
function StoreProvider({ children }) {
  const [models, setModels] = useState(DEMO_MODELS)
  const add    = m  => setModels(p => [...p, { ...m, id:`m${Date.now()}`, date: new Date().toISOString().slice(0,10), author:"admin" }])
  const update = m  => setModels(p => p.map(x => x.id === m.id ? m : x))
  const remove = id => setModels(p => p.filter(x => x.id !== id))
  return <StoreCtx.Provider value={{ models, add, update, remove }}>{children}</StoreCtx.Provider>
}
const useStore = () => useContext(StoreCtx)

/* ════════════════════════════════════════════════════
   OBJ / STL PARSERS
════════════════════════════════════════════════════ */
function parseOBJ(text) {
  const v=[], idx=[]
  for (const ln of text.split("\n")) {
    const p = ln.trim().split(/\s+/)
    if (p[0]==="v") v.push(+p[1],+p[2],+p[3])
    else if (p[0]==="f") {
      const fv = p.slice(1).map(x=>+x.split("/")[0]-1)
      for (let i=1;i<fv.length-1;i++) idx.push(fv[0],fv[i],fv[i+1])
    }
  }
  if (!v.length) return null
  const g=new THREE.BufferGeometry()
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(v),3))
  g.setIndex(idx); g.computeVertexNormals(); return g
}
function parseSTL(text) {
  const v=[]
  for (const ln of text.split("\n")) {
    const p=ln.trim().split(/\s+/)
    if (p[0]==="vertex") v.push(+p[1],+p[2],+p[3])
  }
  if (!v.length) return null
  const g=new THREE.BufferGeometry()
  g.setAttribute("position",new THREE.BufferAttribute(new Float32Array(v),3))
  g.computeVertexNormals(); return g
}
const BUILTINS = {
  box:        () => new THREE.BoxGeometry(1.6,1.6,1.6),
  sphere:     () => new THREE.SphereGeometry(1.3,52,52),
  torus:      () => new THREE.TorusGeometry(1,.42,24,100),
  cylinder:   () => new THREE.CylinderGeometry(.85,.85,2.2,36),
  cone:       () => new THREE.ConeGeometry(1.1,2.2,36),
  octahedron: () => new THREE.OctahedronGeometry(1.5),
  torusknot:  () => new THREE.TorusKnotGeometry(.85,.3,160,22),
}

/* ════════════════════════════════════════════════════
   THREE.JS RENDERER
════════════════════════════════════════════════════ */
function ThreeCanvas({ model, mini=false }) {
  const ref = useRef()
  useEffect(() => {
    if (!model || !ref.current) return
    const el = ref.current
    const W = el.clientWidth  || (mini?220:700)
    const H = el.clientHeight || (mini?160:500)

    const scene = new THREE.Scene()
    scene.background = new THREE.Color(mini ? 0x0d1a2a : 0x08111f)
    if (!mini) scene.fog = new THREE.FogExp2(0x08111f, .038)

    const cam = new THREE.PerspectiveCamera(mini?50:42, W/H, .01,400)
    cam.position.set(0, mini?.9:1.6, mini?3.8:7.2)

    const renderer = new THREE.WebGLRenderer({ antialias:true })
    renderer.setSize(W,H); renderer.setPixelRatio(Math.min(devicePixelRatio,2))
    if (!mini){ renderer.shadowMap.enabled=true; renderer.shadowMap.type=THREE.PCFSoftShadowMap }
    el.appendChild(renderer.domElement)

    const col = parseInt((model.color||"#0696d7").replace("#",""),16)
    scene.add(new THREE.AmbientLight(0x182840, mini?2.5:1.2))
    const key=new THREE.DirectionalLight(0x0696d7,mini?2:3); key.position.set(4,7,5)
    if(!mini) key.castShadow=true; scene.add(key)
    scene.add(Object.assign(new THREE.DirectionalLight(0x003060,.8),{position:new THREE.Vector3(-5,2,-5)}))
    scene.add(Object.assign(new THREE.PointLight(col,mini?3.5:5,mini?16:24),{position:new THREE.Vector3(0,-4,-5)}))
    if(!mini) scene.add(Object.assign(new THREE.PointLight(0xffffff,.55,16),{position:new THREE.Vector3(0,9,0)}))
    if(!mini){ const grid=new THREE.GridHelper(30,38,0x0e2036,0x060e1a); grid.position.y=-2.9; scene.add(grid) }

    let geo=null
    if(model.fileData){
      geo = model.fmt==="obj" ? parseOBJ(model.fileData)
          : model.fmt==="stl" ? parseSTL(model.fileData) : null
    }
    if(!geo && BUILTINS[model.geo]) geo=BUILTINS[model.geo]()
    if(!geo) geo=new THREE.BoxGeometry(1.5,1.5,1.5)

    geo.computeBoundingBox()
    const bb=geo.boundingBox,ctr=new THREE.Vector3(),sz=new THREE.Vector3()
    bb.getCenter(ctr); bb.getSize(sz)
    const sc=(mini?2.6:4.2)/Math.max(sz.x,sz.y,sz.z)
    geo.translate(-ctr.x,-ctr.y,-ctr.z)

    const mesh=new THREE.Mesh(geo,new THREE.MeshPhongMaterial({color:col,emissive:new THREE.Color(col).multiplyScalar(.07),specular:0x80d0ff,shininess:90}))
    mesh.scale.setScalar(sc); if(!mini) mesh.castShadow=true; scene.add(mesh)
    const wire=new THREE.Mesh(geo,new THREE.MeshBasicMaterial({color:col,wireframe:true,transparent:true,opacity:.06}))
    wire.scale.setScalar(sc*1.005); scene.add(wire)

    let drag=false,last={x:0,y:0}
    const dn=e=>{drag=true;last={x:e.clientX,y:e.clientY}}
    const mv=e=>{if(!drag)return;const dx=e.clientX-last.x,dy=e.clientY-last.y;mesh.rotation.y+=dx*.007;mesh.rotation.x+=dy*.007;wire.rotation.y+=dx*.007;wire.rotation.x+=dy*.007;last={x:e.clientX,y:e.clientY}}
    const up=()=>{drag=false}
    const wh=e=>{cam.position.z=Math.max(1.5,Math.min(20,cam.position.z+e.deltaY*.013))}
    if(!mini){el.addEventListener("mousedown",dn);el.addEventListener("wheel",wh,{passive:true});window.addEventListener("mousemove",mv);window.addEventListener("mouseup",up)}

    let raf
    const tick=()=>{raf=requestAnimationFrame(tick);if(!drag){mesh.rotation.y+=mini?.009:.004;wire.rotation.y+=mini?.009:.004}renderer.render(scene,cam)}
    tick()
    const rs=()=>{const w=el.clientWidth,h=el.clientHeight;cam.aspect=w/h;cam.updateProjectionMatrix();renderer.setSize(w,h)}
    window.addEventListener("resize",rs)

    return()=>{
      cancelAnimationFrame(raf);window.removeEventListener("resize",rs)
      if(!mini){el.removeEventListener("mousedown",dn);el.removeEventListener("wheel",wh);window.removeEventListener("mousemove",mv);window.removeEventListener("mouseup",up)}
      renderer.dispose();try{el.removeChild(renderer.domElement)}catch{}
    }
  },[model?.id,model?.fileData,model?.geo,model?.color,mini])
  return <div ref={ref} style={{width:"100%",height:"100%",cursor:mini?"default":"grab"}} />
}

/* ════════════════════════════════════════════════════
   AUTODESK APS VIEWER  (dynamic SDK load → fallback to Three.js)
════════════════════════════════════════════════════ */
let _aps=null
function loadAPS(){
  if(_aps) return _aps
  if(window.Autodesk?.Viewing){_aps=Promise.resolve(window.Autodesk.Viewing);return _aps}
  _aps=new Promise((res,rej)=>{
    if(!document.querySelector("[data-aps-css]")){const l=document.createElement("link");l.rel="stylesheet";l.setAttribute("data-aps-css","1");l.href="https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/style.min.css";document.head.appendChild(l)}
    const js=document.createElement("script");js.setAttribute("data-aps-js","1")
    js.src="https://developer.api.autodesk.com/modelderivative/v2/viewers/7.*/viewer3D.min.js"
    js.onload=()=>window.Autodesk?.Viewing?res(window.Autodesk.Viewing):rej(new Error("APS missing"))
    js.onerror=()=>rej(new Error("APS load failed"))
    document.head.appendChild(js)
  })
  return _aps
}

function APSViewer({ model, onEngine }) {
  const domRef=useRef(); const viewRef=useRef(null)
  const [phase,setPhase]=useState("boot")

  useEffect(()=>{
    if(!model) return
    const hasFile = model.fileData && ["obj","stl"].includes(model.fmt)
    if(!hasFile){setPhase("three");onEngine?.("three");return}
    let cancelled=false; setPhase("loading")
    loadAPS().then(AV=>{
      if(cancelled) return
      AV.Initializer({env:"Local",api:"derivativeV2",useADP:false},()=>{
        if(cancelled) return
        const viewer=new AV.GuiViewer3D(domRef.current,{theme:"dark-theme",extensions:["Autodesk.Viewing.FusionOrbit"]})
        if(viewer.start()>0){if(!cancelled){setPhase("three");onEngine?.("three")}return}
        viewRef.current=viewer
        const blob=new Blob([model.fileData],{type:"text/plain"})
        const url=URL.createObjectURL(blob)
        viewer.loadModel(url,{},
          ()=>{URL.revokeObjectURL(url);if(!cancelled){setPhase("ready");onEngine?.("autodesk")}},
          (c,m)=>{console.warn("APS fail:",c,m);URL.revokeObjectURL(url);if(!cancelled){setPhase("three");onEngine?.("three")}}
        )
      })
    }).catch(e=>{console.warn("APS SDK:",e.message);if(!cancelled){setPhase("three");onEngine?.("three")}})
    return()=>{cancelled=true;try{viewRef.current?.finish()}catch{};viewRef.current=null}
  },[model?.id,model?.fileData])

  return(
    <div style={{width:"100%",height:"100%",position:"relative",background:"var(--bg0)"}}>
      <div ref={domRef} style={{width:"100%",height:"100%",display:phase==="ready"?"block":"none"}} />
      {phase==="three" && <ThreeCanvas model={model} />}
      {phase==="loading" && (
        <div style={{position:"absolute",inset:0,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"var(--bg0)",gap:18}}>
          <div style={{position:"relative",width:56,height:56}}>
            <div style={{position:"absolute",inset:0,border:"2.5px solid var(--bd)",borderTopColor:"var(--aps)",borderRadius:"50%",animation:"spin 1s linear infinite"}} />
            <div style={{position:"absolute",inset:9,border:"2px solid var(--bd)",borderBottomColor:"var(--teal)",borderRadius:"50%",animation:"spin 1.6s linear infinite reverse"}} />
          </div>
          <div style={{textAlign:"center"}}>
            <p style={{fontSize:14,fontWeight:600,color:"var(--t1)",marginBottom:5}}>Loading Autodesk Viewer</p>
            <p style={{fontSize:12,color:"var(--t3)"}}>Connecting to APS Platform Services…</p>
          </div>
        </div>
      )}
      {(phase==="ready"||phase==="three") && (
        <div style={{position:"absolute",top:12,right:14,display:"flex",alignItems:"center",gap:7,padding:"5px 13px",background:"rgba(8,17,31,.88)",border:"1px solid var(--bd)",borderRadius:20,backdropFilter:"blur(8px)",zIndex:200}}>
          <div style={{width:6,height:6,borderRadius:"50%",background:phase==="ready"?"var(--aps)":"var(--teal)",animation:"pulse 2s infinite"}} />
          <span style={{fontSize:10,fontWeight:700,letterSpacing:".06em",color:phase==="ready"?"var(--aps)":"var(--teal)"}}>
            {phase==="ready"?"AUTODESK APS VIEWER":"THREE.JS ENGINE"}
          </span>
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════
   LOGIN PAGE
════════════════════════════════════════════════════ */
function LoginPage() {
  const { login }        = useAuth()
  const [u, setU]        = useState("")
  const [p, setP]        = useState("")
  const [err, setErr]    = useState("")
  const [busy, setBusy]  = useState(false)
  const [show, setShow]  = useState(false)

  const submit = async e => {
    e.preventDefault(); setBusy(true); setErr("")
    await new Promise(r=>setTimeout(r,650))
    const res = login(u, p)
    if (!res.ok) setErr(res.err)
    setBusy(false)
  }

  return (
    <div style={{minHeight:"100vh",display:"flex",alignItems:"center",justifyContent:"center",background:"var(--bg0)",position:"relative",overflow:"hidden"}}>
      {/* grid bg */}
      <div style={{position:"absolute",inset:0,backgroundImage:"linear-gradient(rgba(6,150,215,.055) 1px,transparent 1px),linear-gradient(90deg,rgba(6,150,215,.055) 1px,transparent 1px)",backgroundSize:"52px 52px",pointerEvents:"none"}} />
      <div style={{position:"absolute",top:"10%",left:"5%",width:560,height:560,borderRadius:"50%",background:"radial-gradient(circle,rgba(6,150,215,.08) 0%,transparent 65%)",pointerEvents:"none"}} />
      <div style={{position:"absolute",bottom:"10%",right:"5%",width:440,height:440,borderRadius:"50%",background:"radial-gradient(circle,rgba(0,210,190,.06) 0%,transparent 65%)",pointerEvents:"none"}} />

      <div style={{width:"100%",maxWidth:480,padding:"0 24px",animation:"fadeUp .5s ease",position:"relative",zIndex:1}}>

        {/* brand */}
        <div style={{textAlign:"center",marginBottom:40}}>
          <div style={{display:"inline-flex",alignItems:"center",gap:16,marginBottom:18}}>
            <div style={{width:58,height:58,background:"var(--aps)",borderRadius:13,display:"flex",alignItems:"center",justifyContent:"center",animation:"glow 3s ease-in-out infinite",flexShrink:0}}>
              <svg width="32" height="32" viewBox="0 0 32 32" fill="none">
                <path d="M16 2L29 9V23L16 30L3 23V9Z" stroke="white" strokeWidth="1.6" fill="none"/>
                <path d="M16 8L23 12V20L16 24L9 20V12Z" fill="rgba(255,255,255,.2)" stroke="white" strokeWidth="1.1"/>
                <circle cx="16" cy="16" r="3" fill="white"/>
              </svg>
            </div>
            <div style={{textAlign:"left"}}>
              <div style={{fontFamily:"Orbitron,sans-serif",fontSize:22,fontWeight:700,letterSpacing:".13em",color:"var(--t1)",lineHeight:1}}>AUTODESK</div>
              <div style={{fontFamily:"Orbitron,sans-serif",fontSize:10,fontWeight:500,letterSpacing:".28em",color:"var(--aps)",marginTop:5}}>3D MODEL VAULT</div>
            </div>
          </div>
          <p style={{fontSize:12,color:"var(--t3)",letterSpacing:".1em"}}>SECURE PLATFORM · APS VIEWER SDK 7.x</p>
        </div>

        {/* card */}
        <div style={{background:"var(--bg2)",border:"1px solid var(--bd)",borderRadius:12,padding:32,boxShadow:"var(--sh)"}}>
          <div style={{display:"flex",alignItems:"center",gap:9,marginBottom:24,paddingBottom:18,borderBottom:"1px solid var(--bd)"}}>
            <div style={{width:3,height:20,background:"var(--aps)",borderRadius:2}} />
            <span style={{fontSize:11,fontWeight:700,color:"var(--t3)",letterSpacing:".1em"}}>SIGN IN</span>
          </div>
          <form onSubmit={submit}>
            <div style={{marginBottom:14}}>
              <label className="lbl">Username</label>
              <input className="field" value={u} onChange={e=>setU(e.target.value)} placeholder="Enter username" required />
            </div>
            <div style={{marginBottom:20}}>
              <label className="lbl">Password</label>
              <div style={{position:"relative"}}>
                <input className="field" type={show?"text":"password"} value={p} onChange={e=>setP(e.target.value)} placeholder="Enter password" required style={{paddingRight:42}} />
                <button type="button" onClick={()=>setShow(x=>!x)} style={{position:"absolute",right:13,top:"50%",transform:"translateY(-50%)",background:"none",border:"none",color:"var(--t3)",cursor:"pointer",fontSize:18}}>
                  {show?"●":"○"}
                </button>
              </div>
            </div>
            {err && <div style={{marginBottom:16,padding:"10px 14px",background:"rgba(239,68,68,.09)",border:"1px solid rgba(239,68,68,.3)",borderRadius:7,color:"var(--red)",fontSize:12}}>⚠  {err}</div>}
            <button type="submit" className="btn primary" disabled={busy} style={{width:"100%",padding:"13px",fontSize:14,borderRadius:9}}>
              {busy
                ? <><span style={{width:14,height:14,border:"2px solid rgba(255,255,255,.3)",borderTopColor:"#fff",borderRadius:"50%",animation:"spin .8s linear infinite",display:"inline-block"}} /> Authenticating…</>
                : "Sign in to APS Vault →"}
            </button>
          </form>
        </div>

        {/* demo creds */}
        <div style={{marginTop:14,display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
          {[{role:"Admin",u:"admin",p:"admin123",c:"var(--purple)",desc:"Upload · Edit · Delete"},
            {role:"Viewer",u:"viewer",p:"viewer123",c:"var(--aps)",desc:"Browse · View 3D"}].map(({role,u:du,p:dp,c,desc})=>(
            <button key={role} onClick={()=>{setU(du);setP(dp)}}
              style={{padding:"13px 15px",background:"var(--bg3)",border:`1px solid ${c}40`,borderRadius:10,cursor:"pointer",textAlign:"left",transition:"all .2s"}}
              onMouseEnter={e=>{e.currentTarget.style.borderColor=c;e.currentTarget.style.background=`${c}12`}}
              onMouseLeave={e=>{e.currentTarget.style.borderColor=`${c}40`;e.currentTarget.style.background="var(--bg3)"}}>
              <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:5}}>
                <span style={{fontSize:13,fontWeight:600,color:c}}>{role}</span>
                <span className={`badge b-${role.toLowerCase()}`}>{role}</span>
              </div>
              <div style={{fontSize:11,color:"var(--t2)",marginBottom:3}}>{du} / {dp}</div>
              <div style={{fontSize:10,color:"var(--t3)"}}>{desc}</div>
            </button>
          ))}
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   NAVBAR  (with visible logout button for all roles)
════════════════════════════════════════════════════ */
function Navbar({ page, navigate }) {
  const { user, logout } = useAuth()
  const isAdmin = user?.role === "admin"
  return (
    <header style={{background:"var(--bg0)",borderBottom:"1px solid var(--bd)",height:58,display:"flex",alignItems:"center",justifyContent:"space-between",padding:"0 24px",flexShrink:0,position:"sticky",top:0,zIndex:999}}>
      {/* left */}
      <div style={{display:"flex",alignItems:"center",gap:20}}>
        <div style={{display:"flex",alignItems:"center",gap:10,paddingRight:20,borderRight:"1px solid var(--bd)"}}>
          <div style={{width:34,height:34,background:"var(--aps)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
            <svg width="18" height="18" viewBox="0 0 18 18" fill="none">
              <path d="M9 1.5L16 5.5V12.5L9 16.5L2 12.5V5.5Z" stroke="white" strokeWidth="1.3" fill="none"/>
              <circle cx="9" cy="9" r="2.5" fill="white"/>
            </svg>
          </div>
          <div>
            <div style={{fontFamily:"Orbitron,sans-serif",fontSize:13,fontWeight:700,letterSpacing:".13em",color:"var(--t1)",lineHeight:1}}>AUTODESK</div>
            <div style={{fontSize:9,color:"var(--aps)",letterSpacing:".2em",marginTop:3}}>3D VAULT</div>
          </div>
        </div>
        <nav style={{display:"flex",gap:4}}>
          {isAdmin && <NavBtn active={page==="admin"}   col="var(--purple)" onClick={()=>navigate("admin")}>⬡ Dashboard</NavBtn>}
          <NavBtn active={page==="gallery"} col="var(--aps)"    onClick={()=>navigate("gallery")}>◈ Gallery</NavBtn>
        </nav>
      </div>

      {/* right — user info + LOGOUT */}
      <div style={{display:"flex",alignItems:"center",gap:12}}>
        {/* user pill */}
        <div style={{display:"flex",alignItems:"center",gap:8,padding:"6px 14px",background:"var(--bg2)",border:"1px solid var(--bd)",borderRadius:20}}>
          <div style={{width:7,height:7,borderRadius:"50%",background:isAdmin?"var(--purple)":"var(--aps)",boxShadow:`0 0 7px ${isAdmin?"var(--purple)":"var(--aps)"}`}} />
          <span style={{fontSize:13,fontWeight:500,color:"var(--t2)"}}>{user?.name}</span>
          <span className={`badge b-${user?.role}`}>{user?.role}</span>
        </div>
        {/* LOGOUT — always visible */}
        <button onClick={logout} className="btn" style={{background:"rgba(239,68,68,.1)",border:"1px solid rgba(239,68,68,.3)",color:"var(--red)",padding:"8px 16px",borderRadius:8,gap:7}}>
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
    <button onClick={onClick}
      style={{padding:"6px 15px",borderRadius:7,background:active?`${col}18`:"transparent",border:`1px solid ${active?`${col}55`:"transparent"}`,color:active?col:"var(--t3)",fontSize:13,fontWeight:active?500:400,cursor:"pointer",transition:"all .18s"}}
      onMouseEnter={e=>{if(!active){e.currentTarget.style.color="var(--t2)";e.currentTarget.style.background="rgba(255,255,255,.03)"}}}
      onMouseLeave={e=>{if(!active){e.currentTarget.style.color="var(--t3)";e.currentTarget.style.background="transparent"}}}>
      {children}
    </button>
  )
}

/* ════════════════════════════════════════════════════
   VIEWER PAGE  (full 3D view)
════════════════════════════════════════════════════ */
function ViewerPage({ model, onBack }) {
  const [engine, setEngine] = useState(null)
  const col = model.color || "#0696d7"
  return (
    <div style={{display:"flex",flexDirection:"column",height:"calc(100vh - 58px)"}}>
      {/* topbar */}
      <div style={{background:"var(--bg0)",borderBottom:"1px solid var(--bd)",padding:"0 20px",height:50,display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <button onClick={onBack} className="btn ghost" style={{padding:"6px 13px",fontSize:12}}>← Back</button>
          <div style={{width:1,height:20,background:"var(--bd)"}} />
          <div style={{display:"flex",alignItems:"center",gap:9}}>
            <div style={{width:9,height:9,borderRadius:"50%",background:col,boxShadow:`0 0 8px ${col}`}} />
            <span style={{fontSize:15,fontWeight:600}}>{model.name}</span>
            <span className={`badge b-${model.fmt}`}>{model.fmt}</span>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:14}}>
          <span style={{fontSize:11,color:"var(--t3)"}}>Drag to rotate · Scroll to zoom</span>
          {engine && (
            <div style={{display:"flex",alignItems:"center",gap:7,padding:"5px 12px",background:engine==="autodesk"?"rgba(6,150,215,.1)":"rgba(0,210,190,.07)",border:`1px solid ${engine==="autodesk"?"rgba(6,150,215,.3)":"rgba(0,210,190,.22)"}`,borderRadius:20}}>
              <div style={{width:6,height:6,borderRadius:"50%",background:engine==="autodesk"?"var(--aps)":"var(--teal)",animation:"pulse 2s infinite"}} />
              <span style={{fontSize:10,fontWeight:700,color:engine==="autodesk"?"var(--aps)":"var(--teal)"}}>
                {engine==="autodesk"?"Autodesk APS Viewer":"Three.js Engine"}
              </span>
            </div>
          )}
        </div>
      </div>

      {/* viewer + sidebar */}
      <div style={{display:"flex",flex:1,overflow:"hidden"}}>
        <div style={{flex:1,position:"relative"}}>
          <APSViewer model={model} onEngine={setEngine} />
        </div>
        {/* info panel */}
        <div style={{width:240,background:"var(--bg1)",borderLeft:"1px solid var(--bd)",display:"flex",flexDirection:"column",overflowY:"auto",flexShrink:0}}>
          <div style={{padding:"18px 20px",borderBottom:"1px solid var(--bd)",display:"flex",alignItems:"center",gap:10}}>
            <div style={{width:32,height:32,background:"var(--aps)",borderRadius:7,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0}}>
              <svg width="16" height="16" viewBox="0 0 16 16" fill="none"><path d="M8 1L14 4.5V11.5L8 15L2 11.5V4.5Z" stroke="white" strokeWidth="1.2" fill="none"/><circle cx="8" cy="8" r="2.2" fill="white"/></svg>
            </div>
            <div>
              <div style={{fontSize:11,fontWeight:700,color:"var(--aps)",letterSpacing:".1em"}}>AUTODESK APS</div>
              <div style={{fontSize:10,color:"var(--t3)",marginTop:2}}>Platform Services Viewer</div>
            </div>
          </div>
          <div style={{padding:"18px 20px",borderBottom:"1px solid var(--bd)"}}>
            <p style={{fontSize:10,fontWeight:700,color:"var(--t3)",letterSpacing:".1em",marginBottom:14}}>MODEL INFO</p>
            {[["Name",model.name],["Format",model.fmt?.toUpperCase()],["Category",model.cat||"—"],["File Size",model.size||"—"],["Uploaded",model.date],["Author",model.author||"admin"]].map(([k,v])=>(
              <div key={k} style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:8,marginBottom:10}}>
                <span style={{fontSize:11,color:"var(--t3)",flexShrink:0}}>{k}</span>
                <span style={{fontSize:11,color:k==="Format"?"var(--teal)":"var(--t2)",textAlign:"right",wordBreak:"break-all"}}>{v}</span>
              </div>
            ))}
          </div>
          {model.desc&&<div style={{padding:"18px 20px",borderBottom:"1px solid var(--bd)"}}>
            <p style={{fontSize:10,fontWeight:700,color:"var(--t3)",letterSpacing:".1em",marginBottom:9}}>DESCRIPTION</p>
            <p style={{fontSize:12,color:"var(--t2)",lineHeight:1.75}}>{model.desc}</p>
          </div>}
          <div style={{padding:"18px 20px"}}>
            <p style={{fontSize:10,fontWeight:700,color:"var(--t3)",letterSpacing:".1em",marginBottom:12}}>APS FORMATS</p>
            {[["OBJ","obj","Local"],["STL","stl","Local"],["RVT","rvt","APS Cloud"],["DWG","dwg","APS Cloud"],["FBX","fbx","APS Cloud"],["IFC","ifc","APS Cloud"]].map(([l,c,n])=>(
              <div key={l} style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:9}}>
                <span className={`badge b-${c}`}>{l}</span>
                <span style={{fontSize:10,color:n==="Local"?"var(--green)":"var(--aps)",fontWeight:500}}>{n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   GALLERY PAGE  (viewers see this after login — NOT blank)
════════════════════════════════════════════════════ */
function GalleryPage({ onView }) {
  const { models }          = useStore()
  const { user }            = useAuth()
  const [search, setSearch] = useState("")
  const [cat, setCat]       = useState("all")
  const cats    = ["all",...new Set(models.map(m=>m.cat).filter(Boolean))]
  const visible = models.filter(m =>
    (!search || m.name.toLowerCase().includes(search.toLowerCase()) || (m.desc||"").toLowerCase().includes(search.toLowerCase())) &&
    (cat==="all" || m.cat===cat)
  )
  return (
    <div style={{padding:"28px 28px"}}>
      {/* welcome banner */}
      <div style={{marginBottom:28,padding:"20px 24px",background:"linear-gradient(135deg,rgba(6,150,215,.12) 0%,rgba(0,210,190,.08) 100%)",border:"1px solid rgba(6,150,215,.25)",borderRadius:12,display:"flex",alignItems:"center",justifyContent:"space-between",flexWrap:"wrap",gap:12}}>
        <div>
          <h1 style={{fontFamily:"Orbitron,sans-serif",fontSize:18,fontWeight:700,letterSpacing:".1em",marginBottom:6}}>
            Welcome back, {user?.name} 👋
          </h1>
          <p style={{fontSize:13,color:"var(--t2)"}}>Browse and explore 3D models uploaded to the Autodesk Vault</p>
        </div>
        <div style={{display:"flex",gap:16}}>
          {[["Total Models",models.length,"var(--aps)"],["Categories",cats.length-1,"var(--teal)"],["Your Role","Viewer","var(--purple)"]].map(([l,v,c])=>(
            <div key={l} style={{textAlign:"center",padding:"12px 18px",background:"rgba(0,0,0,.3)",borderRadius:9,border:`1px solid ${c}30`}}>
              <div style={{fontFamily:"Orbitron,sans-serif",fontSize:22,fontWeight:700,color:c,lineHeight:1}}>{v}</div>
              <div style={{fontSize:10,color:"var(--t3)",marginTop:4,letterSpacing:".06em"}}>{l.toUpperCase()}</div>
            </div>
          ))}
        </div>
      </div>

      {/* filters */}
      <div style={{display:"flex",gap:12,marginBottom:24,flexWrap:"wrap",alignItems:"center"}}>
        <div style={{position:"relative"}}>
          <input className="field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search models…"
            style={{paddingLeft:36,width:240,padding:"9px 14px 9px 36px"}} />
          <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"var(--t3)",fontSize:15,pointerEvents:"none"}}>⌕</span>
        </div>
        <div style={{display:"flex",gap:6,flexWrap:"wrap"}}>
          {cats.map(c=>(
            <button key={c} onClick={()=>setCat(c)}
              style={{padding:"7px 15px",borderRadius:20,border:`1px solid ${cat===c?"var(--aps)":"var(--bd)"}`,background:cat===c?"rgba(6,150,215,.12)":"transparent",color:cat===c?"var(--aps)":"var(--t3)",fontSize:12,fontWeight:cat===c?500:400,cursor:"pointer",transition:"all .18s"}}
              onMouseEnter={e=>{if(cat!==c){e.currentTarget.style.borderColor="var(--bd2)";e.currentTarget.style.color="var(--t2)"}}}
              onMouseLeave={e=>{if(cat!==c){e.currentTarget.style.borderColor="var(--bd)";e.currentTarget.style.color="var(--t3)"}}}>
              {c==="all"?`All (${models.length})`:c}
            </button>
          ))}
        </div>
      </div>

      {/* model grid */}
      {visible.length > 0 ? (
        <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:18}}>
          {visible.map((m,i)=><ModelCard key={m.id} model={m} idx={i} onClick={()=>onView(m)} />)}
        </div>
      ) : (
        <div style={{textAlign:"center",padding:"80px 0"}}>
          <div style={{fontSize:52,marginBottom:16,animation:"float 3s ease-in-out infinite"}}>⬡</div>
          <p style={{fontSize:15,fontWeight:500,color:"var(--t2)",marginBottom:6}}>No models found</p>
          <p style={{fontSize:13,color:"var(--t3)"}}>Try a different search or category</p>
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════
   MODEL CARD
════════════════════════════════════════════════════ */
function ModelCard({ model, idx, onClick }) {
  const [hov, setHov] = useState(false)
  const col = model.color||"#0696d7"
  return (
    <div className="mcard" onClick={onClick}
      onMouseEnter={()=>setHov(true)} onMouseLeave={()=>setHov(false)}
      style={{animationDelay:`${idx*.045}s`,borderColor:hov?col:"var(--bd)",boxShadow:hov?`0 20px 44px ${col}22`:"0 2px 10px rgba(0,0,0,.35)"}}>
      {/* 3D preview */}
      <div style={{height:160,position:"relative",overflow:"hidden",background:`radial-gradient(circle at 50% 65%,${col}22 0%,var(--bg0) 68%)`}}>
        <ThreeCanvas model={model} mini />
        <div style={{position:"absolute",top:10,left:10}}><span className={`badge b-${model.fmt}`}>{model.fmt}</span></div>
        {hov && (
          <div style={{position:"absolute",inset:0,display:"flex",alignItems:"center",justifyContent:"center",background:`${col}0f`,animation:"fadeUp .15s ease"}}>
            <div style={{padding:"9px 20px",background:`${col}2a`,border:`1px solid ${col}66`,borderRadius:24,fontSize:12,fontWeight:600,color:col,letterSpacing:".05em"}}>▶ Open in Viewer</div>
          </div>
        )}
      </div>
      {/* info */}
      <div style={{padding:"15px 17px"}}>
        <div style={{fontSize:14,fontWeight:600,color:"var(--t1)",marginBottom:5,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{model.name}</div>
        <p style={{fontSize:11,color:"var(--t3)",lineHeight:1.65,height:36,overflow:"hidden",marginBottom:12}}>{model.desc||"No description"}</p>
        <div style={{display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <span style={{fontSize:11,fontWeight:500,color:col,background:`${col}16`,padding:"3px 10px",borderRadius:5}}>{model.cat||"General"}</span>
          <span style={{fontSize:10,color:"var(--t3)"}}>{model.date}</span>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   ADMIN DASHBOARD
════════════════════════════════════════════════════ */
function AdminDash({ onView }) {
  const { models, remove } = useStore()
  const [sub, setSub]       = useState("list")
  const [editing, setEditing] = useState(null)
  const [search, setSearch]   = useState("")
  const [toast, setToast]     = useState(null)
  const [confirm, setConfirm] = useState(null)

  const toast$ = (msg,type="ok")=>{ setToast({msg,type}); setTimeout(()=>setToast(null),3200) }
  const handleDel = id => { remove(id); setConfirm(null); toast$("Model deleted","warn") }
  const handleSave = () => { toast$(editing?"Model updated ✓":"Model uploaded to vault ✓"); setSub("list"); setEditing(null) }

  if (sub==="form") return <ModelForm model={editing} onSave={handleSave} onCancel={()=>{setSub("list");setEditing(null)}} />

  const fc = f => models.filter(m=>m.fmt===f).length
  const rows = models.filter(m=>!search||m.name.toLowerCase().includes(search.toLowerCase())||(m.cat||"").toLowerCase().includes(search.toLowerCase()))

  return (
    <div style={{padding:"28px 28px",position:"relative"}}>
      {/* header */}
      <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:28}}>
        <div>
          <h1 style={{fontFamily:"Orbitron,sans-serif",fontSize:18,fontWeight:700,letterSpacing:".1em",marginBottom:6}}>MODEL LIBRARY</h1>
          <p style={{fontSize:12,color:"var(--t3)"}}>{models.length} models indexed · Admin control panel</p>
        </div>
        <button onClick={()=>{setEditing(null);setSub("form")}} className="btn primary" style={{gap:8,padding:"11px 22px"}}>
          <span style={{fontSize:18,lineHeight:1,marginTop:-1}}>+</span> Upload Model
        </button>
      </div>

      {/* stats */}
      <div style={{display:"grid",gridTemplateColumns:"repeat(5,1fr)",gap:14,marginBottom:28}}>
        {[["Total",models.length,"var(--aps)"],["OBJ",fc("obj"),"var(--teal)"],["STL",fc("stl"),"var(--purple)"],["Built-in",fc("builtin"),"var(--warn)"],["APS Files",fc("rvt")+fc("dwg")+fc("fbx"),"var(--green)"]].map(([l,v,c])=>(
          <div key={l} style={{background:"var(--bg2)",border:"1px solid var(--bd)",borderRadius:10,padding:"18px 20px"}}>
            <div style={{fontFamily:"Orbitron,sans-serif",fontSize:26,fontWeight:700,color:c,marginBottom:5,lineHeight:1}}>{v}</div>
            <div style={{fontSize:11,fontWeight:600,color:"var(--t3)",letterSpacing:".1em"}}>{l.toUpperCase()}</div>
          </div>
        ))}
      </div>

      {/* search */}
      <div style={{marginBottom:16,position:"relative",maxWidth:380}}>
        <input className="field" value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search models…" style={{paddingLeft:36}} />
        <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:"var(--t3)",fontSize:15,pointerEvents:"none"}}>⌕</span>
      </div>

      {/* table */}
      <div style={{background:"var(--bg2)",border:"1px solid var(--bd)",borderRadius:11,overflow:"hidden"}}>
        <div style={{display:"grid",gridTemplateColumns:"1fr 82px 115px 80px 110px 185px",padding:"11px 20px",background:"var(--bg3)",borderBottom:"1px solid var(--bd)"}}>
          {["MODEL","FORMAT","CATEGORY","SIZE","DATE","ACTIONS"].map(h=><span key={h} style={{fontSize:10,fontWeight:700,color:"var(--t3)",letterSpacing:".1em"}}>{h}</span>)}
        </div>
        {!rows.length && <div style={{padding:44,textAlign:"center",color:"var(--t3)"}}>No models found</div>}
        {rows.map((m,i)=>(
          <div key={m.id} className="trow" style={{display:"grid",gridTemplateColumns:"1fr 82px 115px 80px 110px 185px",padding:"14px 20px",borderBottom:i<rows.length-1?"1px solid var(--bd)":"none",alignItems:"center",gap:8}}>
            <div style={{display:"flex",alignItems:"center",gap:12,minWidth:0}}>
              <div style={{width:36,height:36,borderRadius:8,background:`${m.color||"#0696d7"}18`,border:`1px solid ${m.color||"#0696d7"}44`,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,fontSize:16,color:m.color||"#0696d7"}}>⬡</div>
              <div style={{minWidth:0}}>
                <div style={{fontSize:13,fontWeight:500,color:"var(--t1)",marginBottom:2,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.name}</div>
                <div style={{fontSize:11,color:"var(--t3)",whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{m.desc}</div>
              </div>
            </div>
            <div><span className={`badge b-${m.fmt}`}>{m.fmt}</span></div>
            <div style={{fontSize:12,color:"var(--t2)"}}>{m.cat||"—"}</div>
            <div style={{fontSize:12,color:"var(--t2)"}}>{m.size||"—"}</div>
            <div style={{fontSize:11,color:"var(--t3)"}}>{m.date}</div>
            <div style={{display:"flex",gap:6}}>
              <button onClick={()=>onView(m)} className="btn view-btn" style={{borderRadius:6}}>View</button>
              <button onClick={()=>{setEditing(m);setSub("form")}} className="btn edit-btn" style={{borderRadius:6}}>Edit</button>
              <button onClick={()=>setConfirm(m.id)} className="btn danger" style={{borderRadius:6}}>Del</button>
            </div>
          </div>
        ))}
      </div>

      {/* confirm delete */}
      {confirm && (
        <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,.65)",display:"flex",alignItems:"center",justifyContent:"center",zIndex:1000,backdropFilter:"blur(4px)"}}>
          <div style={{background:"var(--bg2)",border:"1px solid var(--bd)",borderRadius:12,padding:28,maxWidth:380,width:"90%",animation:"fadeUp .22s ease",boxShadow:"var(--sh)"}}>
            <div style={{fontSize:15,fontWeight:600,marginBottom:10}}>Delete this model?</div>
            <p style={{fontSize:12,color:"var(--t3)",marginBottom:22,lineHeight:1.65}}>This action cannot be undone. The model will be permanently removed from the vault.</p>
            <div style={{display:"flex",gap:10,justifyContent:"flex-end"}}>
              <button onClick={()=>setConfirm(null)} className="btn ghost" style={{padding:"8px 18px"}}>Cancel</button>
              <button onClick={()=>handleDel(confirm)} className="btn danger" style={{padding:"8px 18px",fontSize:13}}>Yes, Delete</button>
            </div>
          </div>
        </div>
      )}

      {/* toast */}
      {toast && (
        <div style={{position:"fixed",bottom:28,right:28,padding:"13px 20px",background:toast.type==="ok"?"rgba(34,197,94,.1)":"rgba(245,158,11,.1)",border:`1px solid ${toast.type==="ok"?"rgba(34,197,94,.3)":"rgba(245,158,11,.3)"}`,borderRadius:9,color:toast.type==="ok"?"var(--green)":"var(--warn)",fontSize:13,fontWeight:500,animation:"fadeUp .3s ease",display:"flex",gap:10,alignItems:"center",zIndex:500}}>
          {toast.type==="ok"?"✓":"⚠"} {toast.msg}
        </div>
      )}
    </div>
  )
}

/* ════════════════════════════════════════════════════
   MODEL FORM  (admin upload / edit)
════════════════════════════════════════════════════ */
const FMT_OPTS   = [{v:"obj",l:"OBJ — Wavefront 3D Object (local render)",aps:false},{v:"stl",l:"STL — Stereolithography (local render)",aps:false},{v:"rvt",l:"RVT — Revit (APS cloud required)",aps:true},{v:"dwg",l:"DWG — AutoCAD (APS cloud required)",aps:true},{v:"fbx",l:"FBX — Filmbox (APS cloud required)",aps:true},{v:"ifc",l:"IFC — Industry Foundation (APS cloud)",aps:true}]
const GEO_OPTS   = ["box","sphere","torus","cylinder","cone","octahedron","torusknot"]
const COLOR_OPTS = ["#0696d7","#00d2be","#8b5cf6","#22c55e","#f59e0b","#ef4444","#ffd700","#e040fb"]

function ModelForm({ model, onSave, onCancel }) {
  const { add, update } = useStore()
  const isEdit = !!model
  const [f, setF] = useState({
    id:model?.id||null, name:model?.name||"", desc:model?.desc||"", cat:model?.cat||"",
    fmt:(model?.fmt==="builtin"?"obj":model?.fmt)||"obj", geo:model?.geo||"torusknot",
    color:model?.color||"#0696d7", fileData:model?.fileData||null,
    fileName:model?.fileName||"", size:model?.size||"—",
  })
  const [drag, setDrag]   = useState(false)
  const [apsWarn, setApsW] = useState(()=>FMT_OPTS.find(o=>o.v===f.fmt)?.aps||false)
  const fileRef = useRef()

  const set = (k,v) => setF(p=>({...p,[k]:v}))
  const setFmt = v => { set("fmt",v); setApsW(FMT_OPTS.find(o=>o.v===v)?.aps||false) }

  const ingest = file => {
    if (!file) return
    const ext = file.name.split(".").pop().toLowerCase()
    if (!FMT_OPTS.find(o=>o.v===ext)) { alert(`Unsupported: .${ext}`); return }
    const kb = (file.size/1024).toFixed(1)
    setF(p=>({...p,fmt:ext,size:`${kb} KB`,fileName:file.name}))
    if (["obj","stl"].includes(ext)) {
      const fr=new FileReader(); fr.onload=e=>setF(p=>({...p,fileData:e.target.result})); fr.readAsText(file)
    } else setF(p=>({...p,fileData:null}))
  }

  const submit = () => {
    if (!f.name.trim()) return
    const data={...f, fmt:f.fileData?f.fmt:(f.fileName?f.fmt:"builtin")}
    isEdit?update(data):add(data)
    onSave()
  }

  const preview = {...f, fileData:["obj","stl"].includes(f.fmt)?f.fileData:null}

  return (
    <div style={{padding:"28px 28px",animation:"fadeUp .3s ease",maxHeight:"calc(100vh - 58px)",overflowY:"auto"}}>
      <div style={{display:"flex",alignItems:"center",gap:14,marginBottom:28}}>
        <button onClick={onCancel} className="btn ghost" style={{padding:"7px 14px",fontSize:12}}>← Back</button>
        <div>
          <h2 style={{fontFamily:"Orbitron,sans-serif",fontSize:16,fontWeight:700,letterSpacing:".1em"}}>{isEdit?"EDIT MODEL":"UPLOAD MODEL"}</h2>
          <p style={{fontSize:12,color:"var(--t3)",marginTop:4}}>{isEdit?"Update metadata or replace the 3D file":"Add a new 3D model to the vault"}</p>
        </div>
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:28,maxWidth:980}}>
        {/* left */}
        <div style={{display:"flex",flexDirection:"column",gap:17}}>
          <div>
            <label className="lbl">Model Name <span style={{color:"var(--red)"}}>*</span></label>
            <input className="field" value={f.name} onChange={e=>set("name",e.target.value)} placeholder="e.g. Turbine Assembly Rev 3" />
          </div>
          <div>
            <label className="lbl">Description</label>
            <textarea className="field" value={f.desc} onChange={e=>set("desc",e.target.value)} rows={3} placeholder="Technical description of this model…" style={{resize:"vertical"}} />
          </div>
          <div>
            <label className="lbl">Category</label>
            <input className="field" value={f.cat} onChange={e=>set("cat",e.target.value)} placeholder="e.g. Engineering, Architecture, Simulation…" />
          </div>
          <div>
            <label className="lbl">File Format</label>
            <select className="field" value={f.fmt} onChange={e=>setFmt(e.target.value)} style={{cursor:"pointer"}}>
              {FMT_OPTS.map(o=><option key={o.v} value={o.v}>{o.l}</option>)}
            </select>
          </div>
          {apsWarn && (
            <div style={{padding:"13px 15px",background:"rgba(6,150,215,.07)",border:"1px solid rgba(6,150,215,.28)",borderRadius:8}}>
              <div style={{fontSize:12,fontWeight:600,color:"var(--aps)",marginBottom:5}}>ⓘ Autodesk APS Required</div>
              <p style={{fontSize:11,color:"var(--t3)",lineHeight:1.7}}>This format needs <strong style={{color:"var(--teal)"}}>Model Derivative API</strong> cloud translation. Set <code style={{fontSize:10,color:"var(--teal)"}}>APS_CLIENT_ID</code> &amp; <code style={{fontSize:10,color:"var(--teal)"}}>APS_CLIENT_SECRET</code> in your backend.</p>
            </div>
          )}
          <div>
            <label className="lbl">Accent Color</label>
            <div style={{display:"flex",gap:10,flexWrap:"wrap"}}>
              {COLOR_OPTS.map(c=>(
                <div key={c} onClick={()=>set("color",c)}
                  style={{width:28,height:28,borderRadius:"50%",background:c,cursor:"pointer",border:f.color===c?"3px solid white":"3px solid transparent",transition:"all .18s",boxShadow:f.color===c?`0 0 12px ${c}`:"none"}} />
              ))}
            </div>
          </div>
          {!f.fileData && (
            <div>
              <label className="lbl">Preview Geometry (when no file)</label>
              <div style={{display:"grid",gridTemplateColumns:"repeat(4,1fr)",gap:7}}>
                {GEO_OPTS.map(g=>(
                  <button key={g} onClick={()=>set("geo",g)}
                    style={{padding:"8px 4px",borderRadius:6,background:f.geo===g?"rgba(6,150,215,.14)":"var(--bg3)",border:`1px solid ${f.geo===g?"var(--aps)":"var(--bd)"}`,color:f.geo===g?"var(--aps)":"var(--t3)",fontSize:9,fontWeight:f.geo===g?700:400,cursor:"pointer",transition:"all .18s",textTransform:"uppercase",letterSpacing:".04em"}}>
                    {g}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* right */}
        <div style={{display:"flex",flexDirection:"column",gap:17}}>
          <div>
            <label className="lbl">Upload 3D File</label>
            <div
              onDragOver={e=>{e.preventDefault();setDrag(true)}} onDragLeave={()=>setDrag(false)}
              onDrop={e=>{e.preventDefault();setDrag(false);ingest(e.dataTransfer.files[0])}}
              onClick={()=>fileRef.current.click()}
              style={{border:`2px dashed ${drag?"var(--aps)":"var(--bd2)"}`,borderRadius:10,minHeight:165,padding:"26px 20px",textAlign:"center",cursor:"pointer",background:drag?"rgba(6,150,215,.06)":"var(--bg3)",transition:"all .2s",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:10}}>
              <input ref={fileRef} type="file" accept=".obj,.stl,.rvt,.dwg,.fbx,.ifc" style={{display:"none"}} onChange={e=>ingest(e.target.files[0])} />
              {f.fileName ? (
                <>
                  <div style={{fontSize:32,color:"var(--green)"}}>✓</div>
                  <div style={{fontSize:13,fontWeight:600,color:"var(--green)"}}>{f.fileName}</div>
                  <div style={{fontSize:11,color:"var(--t3)"}}>{f.size}</div>
                  <button onClick={e=>{e.stopPropagation();setF(p=>({...p,fileData:null,fileName:"",size:"—",fmt:"obj"}))}} style={{background:"none",border:"none",color:"var(--red)",fontSize:11,cursor:"pointer",textDecoration:"underline"}}>Remove file</button>
                </>
              ) : (
                <>
                  <div style={{width:50,height:50,background:"rgba(6,150,215,.1)",border:"1px solid rgba(6,150,215,.3)",borderRadius:10,display:"flex",alignItems:"center",justifyContent:"center",fontSize:22,color:"var(--aps)"}}>⬡</div>
                  <div style={{fontSize:14,fontWeight:500,color:"var(--t2)"}}>Drop your 3D file here</div>
                  <div style={{fontSize:12,color:"var(--t3)"}}>or click to browse</div>
                  <div style={{fontSize:11,color:"var(--t3)",lineHeight:1.75,maxWidth:260,marginTop:4}}>
                    <strong style={{color:"var(--green)"}}>OBJ · STL</strong> — rendered locally via Three.js<br/>
                    <strong style={{color:"var(--aps)"}}>RVT · DWG · FBX · IFC</strong> — via APS cloud API
                  </div>
                </>
              )}
            </div>
            <p style={{fontSize:11,color:"var(--t3)",marginTop:8}}>💡 Try the dummy files included in the zip: <code style={{color:"var(--teal)",fontSize:10}}>gear.obj · house.obj · bolt.obj · rocket.obj · pyramid.stl · diamond.stl</code></p>
          </div>

          <div>
            <label className="lbl">Live Preview</label>
            <div style={{height:225,background:"var(--bg0)",border:"1px solid var(--bd)",borderRadius:9,overflow:"hidden"}}>
              <ThreeCanvas model={preview} />
            </div>
          </div>

          <div style={{display:"flex",gap:12}}>
            <button onClick={onCancel} className="btn ghost" style={{flex:1,padding:"12px"}}>Cancel</button>
            <button onClick={submit} className="btn primary" disabled={!f.name.trim()} style={{flex:2,padding:"12px",fontSize:14}}>
              {isEdit?"✓ Save Changes":"↑ Upload to Vault"}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   APP SHELL  (routing + page management)
════════════════════════════════════════════════════ */
function AppShell() {
  const { user, ready }                  = useAuth()
  const [page, setPage]                  = useState(null)
  const [activeModel, setActiveModel]    = useState(null)

  // Route user to correct page after login
  useEffect(() => {
    if (user) setPage(user.role==="admin" ? "admin" : "gallery")
  }, [user])

  // Splash screen
  if (!ready) return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",background:"var(--bg0)",gap:20}}>
      <div style={{position:"relative",width:52,height:52}}>
        <div style={{position:"absolute",inset:0,border:"2.5px solid var(--bd)",borderTopColor:"var(--aps)",borderRadius:"50%",animation:"spin .9s linear infinite"}} />
        <div style={{position:"absolute",inset:10,border:"2px solid var(--bd)",borderBottomColor:"var(--teal)",borderRadius:"50%",animation:"spin 1.5s linear infinite reverse"}} />
      </div>
      <p style={{fontSize:14,fontWeight:500,color:"var(--t2)"}}>Initialising Autodesk Vault…</p>
    </div>
  )

  if (!user) return <LoginPage />

  const openViewer  = m  => { setActiveModel(m);    setPage("viewer")  }
  const closeViewer = () => { setActiveModel(null); setPage(user.role==="admin"?"admin":"gallery") }
  const navigate    = p  => { setActiveModel(null); setPage(p) }

  return (
    <div style={{minHeight:"100vh",display:"flex",flexDirection:"column"}}>
      <Navbar page={page} navigate={navigate} />
      <main style={{flex:1,overflowY:"auto"}}>
        {page==="viewer"  && activeModel                 && <ViewerPage model={activeModel} onBack={closeViewer} />}
        {page==="gallery"                                && <GalleryPage onView={openViewer} />}
        {page==="admin"   && user.role==="admin"         && <AdminDash  onView={openViewer} />}
      </main>
    </div>
  )
}

/* ════════════════════════════════════════════════════
   ROOT
════════════════════════════════════════════════════ */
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
