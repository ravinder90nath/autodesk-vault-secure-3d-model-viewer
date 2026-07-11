import { useState, useRef, useEffect } from 'react'
import { modelsApi } from '../../utils/api'
import { CATEGORIES } from '../../utils/categories'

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

  // Lock body scroll while modal open
  useEffect(() => {
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = '' }
  }, [])

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const handleFile = (f) => {
    if (!f) return
    const ext = f.name.split('.').pop().toLowerCase()
    if (!['obj', 'stl'].includes(ext)) {
      setError('Only OBJ and STL (ASCII) files are supported for Autodesk Viewer local rendering.')
      return
    }
    setError('')
    setFile(f)
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.name.trim())     return setError('Model name is required.')
    if (!form.category)        return setError('Please select a category.')
    if (!isEdit && !file)      return setError('Please upload an OBJ or STL file.')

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
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    /* Backdrop */
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, zIndex: 1000,
        background: 'rgba(0,0,0,.72)', backdropFilter: 'blur(4px)',
        display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24,
      }}
    >
      {/* Panel */}
      <div
        onClick={e => e.stopPropagation()}
        style={{
          width: '100%', maxWidth: 600, maxHeight: '90vh', overflowY: 'auto',
          background: 'var(--bg2)', border: '1px solid var(--bd)',
          borderRadius: 14, boxShadow: '0 32px 80px rgba(0,0,0,.7)',
          animation: 'fadeUp .25s ease',
        }}
      >
        {/* Header */}
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid var(--bd)',
          display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, background: 'var(--bg2)', zIndex: 1,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <div style={{ width: 3, height: 22, background: 'var(--aps)', borderRadius: 2 }} />
            <div>
              <h2 style={{ fontSize: 15, fontWeight: 700 }}>{isEdit ? 'Edit Model' : 'Upload 3D Model'}</h2>
              <p style={{ fontSize: 11, color: 'var(--t3)', marginTop: 2 }}>
                {isEdit ? 'Update metadata' : 'OBJ or STL file · max 50 MB'}
              </p>
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', border: 'none', color: 'var(--t3)', fontSize: 22, cursor: 'pointer', lineHeight: 1, padding: '4px 8px' }}>✕</button>
        </div>

        {/* Form */}
        <form onSubmit={handleSubmit} style={{ padding: '24px 24px' }}>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>

            {/* Name */}
            <div>
              <label style={lbl}>Model Name <span style={{ color: 'var(--red)' }}>*</span></label>
              <input
                style={inp}
                value={form.name} onChange={e => set('name', e.target.value)}
                placeholder="e.g. Turbine Assembly Rev 3"
                required
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              />
            </div>

            {/* Description */}
            <div>
              <label style={lbl}>Description</label>
              <textarea
                style={{ ...inp, resize: 'vertical', lineHeight: 1.6 }}
                rows={3}
                value={form.description} onChange={e => set('description', e.target.value)}
                placeholder="Technical description of the 3D model…"
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              />
            </div>

            {/* Category dropdown */}
            <div>
              <label style={lbl}>Category <span style={{ color: 'var(--red)' }}>*</span></label>
              <select
                style={{ ...inp, cursor: 'pointer' }}
                value={form.category} onChange={e => set('category', e.target.value)}
                required
                onFocus={e => e.target.style.borderColor = 'var(--aps)'}
                onBlur={e  => e.target.style.borderColor = 'var(--bd)'}
              >
                <option value="" disabled>Select a category…</option>
                {CATEGORIES.map(cat => (
                  <option key={cat} value={cat}>{cat}</option>
                ))}
              </select>
            </div>

            {/* File upload (upload only, not shown on edit) */}
            {!isEdit && (
              <div>
                <label style={lbl}>3D File (OBJ or STL) <span style={{ color: 'var(--red)' }}>*</span></label>
                <div
                  onDragOver={e  => { e.preventDefault(); setDrag(true)  }}
                  onDragLeave={() => setDrag(false)}
                  onDrop={e   => { e.preventDefault(); setDrag(false); handleFile(e.dataTransfer.files[0]) }}
                  onClick={() => fileRef.current.click()}
                  style={{
                    border: `2px dashed ${drag ? 'var(--aps)' : 'var(--bd2)'}`,
                    borderRadius: 9, minHeight: 120, padding: '20px',
                    textAlign: 'center', cursor: 'pointer',
                    background: drag ? 'rgba(6,150,215,.06)' : 'var(--bg3)',
                    transition: 'all .2s',
                    display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 8,
                  }}
                >
                  <input ref={fileRef} type="file" accept=".obj,.stl" style={{ display: 'none' }} onChange={e => handleFile(e.target.files[0])} />
                  {file ? (
                    <>
                      <div style={{ fontSize: 28, color: 'var(--green)' }}>✓</div>
                      <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--green)' }}>{file.name}</div>
                      <div style={{ fontSize: 11, color: 'var(--t3)' }}>{(file.size / 1024).toFixed(1)} KB</div>
                      <button type="button" onClick={e => { e.stopPropagation(); setFile(null) }}
                        style={{ background: 'none', border: 'none', color: 'var(--red)', fontSize: 11, cursor: 'pointer', textDecoration: 'underline' }}>
                        Remove
                      </button>
                    </>
                  ) : (
                    <>
                      <div style={{ width: 44, height: 44, background: 'rgba(6,150,215,.1)', border: '1px solid rgba(6,150,215,.3)', borderRadius: 9, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20, color: 'var(--aps)' }}>⬡</div>
                      <div style={{ fontSize: 13, fontWeight: 500, color: 'var(--t2)' }}>Drop your OBJ or STL file here</div>
                      <div style={{ fontSize: 11, color: 'var(--t3)' }}>or click to browse</div>
                    </>
                  )}
                </div>
                <p style={{ fontSize: 11, color: 'var(--t3)', marginTop: 8, lineHeight: 1.65 }}>
                  ✅ <strong style={{ color: 'var(--teal)' }}>OBJ</strong> · <strong style={{ color: 'var(--purple)' }}>STL (ASCII)</strong> — rendered locally by Autodesk GuiViewer3D without cloud credentials.
                </p>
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

const lbl = {
  display: 'block', fontSize: 11, fontWeight: 600,
  color: 'var(--t3)', letterSpacing: '.08em',
  textTransform: 'uppercase', marginBottom: 6,
}
const inp = {
  width: '100%', background: 'var(--bg3)', border: '1px solid var(--bd)',
  borderRadius: 8, color: 'var(--t1)', padding: '10px 14px',
  fontSize: 13, outline: 'none', transition: 'border .2s',
}
