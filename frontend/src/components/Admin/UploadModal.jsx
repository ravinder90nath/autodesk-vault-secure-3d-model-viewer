import { useState, useRef, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import { CATEGORIES } from '../../utils/categories'

const FORMATS = {
  local: [
    { ext: 'obj', label: 'OBJ — Wavefront 3D Object',       color: '#00d2be', note: 'Renders instantly (no auth needed)' },
    { ext: 'stl', label: 'STL — Stereolithography (ASCII)',  color: '#8b5cf6', note: 'Renders instantly (no auth needed)' },
  ],
  cloud: [
    { ext: 'f3d', label: 'F3D — Fusion 360',                color: '#0696d7', note: 'Requires APS credentials' },
    { ext: 'dwg', label: 'DWG — AutoCAD Drawing',           color: '#ef4444', note: 'Requires APS credentials' },
    { ext: 'rvt', label: 'RVT — Autodesk Revit',            color: '#f59e0b', note: 'Requires APS credentials' },
    { ext: 'zip', label: 'ZIP — Packaged model (CAD files)', color: '#22c55e', note: 'Requires APS credentials' },
  ],
}
const ACCEPT = [...FORMATS.local, ...FORMATS.cloud].map(f => `.${f.ext}`).join(',')

export default function UploadModal({ model, onClose, onSuccess }) {
  const isEdit = !!model
  const fileRef = useRef()

  const [form, setForm] = useState({
    name:        model?.name        || '',
    description: model?.description || '',
    category:    model?.category    || '',
  })
  const [file,    setFile]    = useState(null)
  const [drag,    setDrag]    = useState(false)
  const [loading, setLoading] = useState(false)
  const [error,   setError]   = useState('')

  // Lock body scroll
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    const allowed = [...FORMATS.local, ...FORMATS.cloud].map(x => x.ext)
    if (!allowed.includes(ext)) {
      setError(`Unsupported format: .${ext}. Allowed: ${allowed.map(e => '.' + e).join(', ')}`)
      return
    }
    setError('')
    setFile(f)
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name.trim()) return setError('Model name is required.')
    if (!form.category)    return setError('Please select a category.')
    if (!isEdit && !file)  return setError('Please upload a 3D file.')

    setLoading(true); setError('')
    try {
      if (isEdit) {
        await modelsApi.update(model.id, form)
      } else {
        const fd = new FormData()
        fd.append('name',        form.name)
        fd.append('description', form.description)
        fd.append('category',    form.category)
        fd.append('model_file',  file)
        await modelsApi.create(fd)
      }
      onSuccess()
    } catch (err) {
      setError(err.message || 'Upload failed. Check the backend is running.')
    } finally {
      setLoading(false)
    }
  }

  const detectedFmt = file ? file.name.split('.').pop().toLowerCase() : null
  const fmtInfo = [...FORMATS.local, ...FORMATS.cloud].find(f => f.ext === detectedFmt)

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 620, maxHeight: '92vh', overflowY: 'auto',
          background: 'var(--bg2)', border: '1px solid var(--bd)',
          borderRadius: 14, boxShadow: '0 32px 80px rgba(0,0,0,.7)',
          animation: 'fadeUp .25s ease',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--bd)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          position: 'sticky', top: 0, background: 'var(--bg2)', zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 3, height: 22, background: 'var(--aps)', borderRadius: 2 }} />
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>{isEdit ? 'Edit Model' : 'Upload 3D Model'}</h2>
              <p style={{ fontSize: 11, color: 'var(--t3)', marginTop: 2 }}>
                {isEdit ? 'Update metadata' : 'OBJ/STL render locally · F3D/DWG/RVT/ZIP need APS credentials'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--t3)', fontSize: 22, cursor: 'pointer', lineHeight: 1, padding: '4px 8px' }}>✕</button>
        </div>

        <form onSubmit={submit} style={{ padding: '24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Name */}
            <div>
              <label style={lbl}>Model Name <span style={{ color: 'var(--red)' }}>*</span></label>
              <input style={inp} value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="e.g. Turbine Assembly Rev 3" required
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              />
            </div>

            {/* Description */}
            <div>
              <label style={lbl}>Description</label>
              <textarea style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }} rows={3}
                value={form.description} onChange={e => set('description', e.target.value)}
                placeholder="Technical description…"
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              />
            </div>

            {/* Category */}
            <div>
              <label style={lbl}>Category <span style={{ color: 'var(--red)' }}>*</span></label>
              <select style={{ ...inp, cursor: 'pointer' }} value={form.category}
                onChange={e => set('category', e.target.value)} required
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              >
                <option value="" disabled>Select a category…</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>

            {/* File upload */}
            {!isEdit && (
              <div>
                <label style={lbl}>3D File <span style={{ color: 'var(--red)' }}>*</span></label>
                <div
                  onDragOver={e  => { e.preventDefault(); setDrag(true) }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={e   => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
                  onClick={() => fileRef.current.click()}
                  style={{
                    border:   `2px dashed ${drag ? 'var(--aps)' : 'var(--bd2)'}`,
                    borderRadius: 9, minHeight: 120, padding: '20px',
                    textAlign: 'center', cursor: 'pointer',
                    background: drag ? 'rgba(6,150,215,.06)' : 'var(--bg3)', transition: 'all .2s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <input ref={fileRef} type="file" accept={ACCEPT} style={{ display: 'none' }}
                    onChange={e => handleFile(e.target.files[0])} />

                  {file ? (
                    <>
                      <div style={{ fontSize: 28, color: 'var(--green)' }}>✓</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>{file.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--t3)' }}>{(file.size / 1024).toFixed(1)} KB</div>
                      {fmtInfo && (
                        <div style={{ fontSize: 11, color: fmtInfo.color, background: `${fmtInfo.color}14`, border: `1px solid ${fmtInfo.color}44`, borderRadius: 4, padding: '3px 10px' }}>
                          {fmtInfo.note}
                        </div>
                      )}
                      <button type="button" onClick={e => { e.stopPropagation(); setFile(null) }}
                        style={{ background: 'none', border: 'none', color: 'var(--red)', fontSize: 11, cursor: 'pointer', textDecoration: 'underline' }}>
                        Remove
                      </button>
                    </>
                  ) : (
                    <>
                      <div style={{ width: 44, height: 44, background: 'rgba(6,150,215,.1)', border: '1px solid rgba(6,150,215,.3)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'var(--aps)' }}>⬡</div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--t2)' }}>Drop your 3D file here</div>
                      <div style={{ fontSize: 11, color: 'var(--t3)' }}>or click to browse</div>
                    </>
                  )}
                </div>

                {/* Format reference */}
                <div style={{ marginTop: 12, display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
                  <div style={{ padding: '10px 12px', background: 'rgba(34,197,94,.06)', border: '1px solid rgba(34,197,94,.2)', borderRadius: 7 }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--green)', marginBottom: 6 }}>✅ INSTANT (no auth)</p>
                    {FORMATS.local.map(f => (
                      <p key={f.ext} style={{ fontSize: 11, color: 'var(--t3)', marginBottom: 3 }}>
                        <span style={{ color: f.color, fontWeight: 600 }}>.{f.ext.toUpperCase()}</span> — {f.label.split('—')[0].trim()}
                      </p>
                    ))}
                  </div>
                  <div style={{ padding: '10px 12px', background: 'rgba(245,158,11,.06)', border: '1px solid rgba(245,158,11,.2)', borderRadius: 7 }}>
                    <p style={{ fontSize: 10, fontWeight: 700, color: 'var(--warn)', marginBottom: 6 }}>⚡ APS CLOUD</p>
                    {FORMATS.cloud.map(f => (
                      <p key={f.ext} style={{ fontSize: 11, color: 'var(--t3)', marginBottom: 3 }}>
                        <span style={{ color: f.color, fontWeight: 600 }}>.{f.ext.toUpperCase()}</span> — {f.label.split('—')[0].trim()}
                      </p>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Error */}
            {error && (
              <div style={{ padding: '11px 14px', background: 'rgba(239,68,68,.09)', border: '1px solid rgba(239,68,68,.3)', borderRadius: 7, color: 'var(--red)', fontSize: 12 }}>
                ⚠ {error}
              </div>
            )}

            {/* Actions */}
            <div style={{ display: 'flex', gap: 12, paddingTop: 4 }}>
              <button type="button" onClick={onClose}
                style={{ flex: 1, padding: '12px', background: 'transparent', border: '1px solid var(--bd2)', color: 'var(--t2)', borderRadius: 8, fontSize: 13, cursor: 'pointer' }}>
                Cancel
              </button>
              <button type="submit" disabled={loading}
                style={{ flex: 2, padding: '12px', background: loading ? 'var(--bd2)' : 'var(--aps)', color: '#fff', border: 'none', borderRadius: 8, fontSize: 14, fontWeight: 600, cursor: loading ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                {loading
                  ? <><span style={{ width: 14, height: 14, border: '2px solid rgba(255,255,255,.3)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin .8s linear infinite', display: 'inline-block' }} /> Processing…</>
                  : isEdit ? '✓ Save Changes' : '↑ Upload to Vault'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  )
}

const lbl = { display: 'block', fontSize: 11, fontWeight: 600, color: 'var(--t3)', letterSpacing: '.08em', textTransform: 'uppercase', marginBottom: 6 }
const inp = { width: '100%', background: 'var(--bg3)', border: '1px solid var(--bd)', borderRadius: 8, color: 'var(--t1)', padding: '10px 14px', fontSize: 13, outline: 'none', transition: 'border .2s' }
