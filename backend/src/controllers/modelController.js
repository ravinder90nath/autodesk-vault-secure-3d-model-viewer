const path  = require('path')
const fs    = require('fs')
const Model = require('../models/Model')
const { CATEGORIES } = require('../utils/categories')

// Cloud formats that need APS Model Derivative translation
const CLOUD_FORMATS = ['f3d', 'dwg', 'rvt', 'zip', 'nwd', 'ifc', 'fbx']
const LOCAL_FORMATS = ['obj', 'stl']

/** GET /api/models */
async function getAll(req, res) {
  try {
    const { category } = req.query
    const models = await Model.findAll(category ? { category } : {})
    const base   = `${req.protocol}://${req.get('host')}/uploads/`
    const result = models.map(m => formatModel(m, base))
    res.json({ models: result })
  } catch (err) {
    console.error('getAll error:', err)
    res.status(500).json({ message: 'Failed to fetch models' })
  }
}

/** GET /api/models/:id */
async function getOne(req, res) {
  try {
    const model = await Model.findById(req.params.id)
    if (!model) return res.status(404).json({ message: 'Model not found' })
    const base = `${req.protocol}://${req.get('host')}/uploads/`
    res.json({ model: formatModel(model, base) })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch model' })
  }
}

/** POST /api/models — upload (admin only) */
async function create(req, res) {
  try {
    if (!req.file) return res.status(400).json({ message: 'No file uploaded' })

    const { name, description, category } = req.body
    if (!name)     return res.status(400).json({ message: 'Name is required' })
    if (!category) return res.status(400).json({ message: 'Category is required' })
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Invalid category: ${category}` })
    }

    const ext        = path.extname(req.file.originalname).toLowerCase().replace('.', '')
    const file_size  = formatSize(req.file.size)
    const isCloud    = CLOUD_FORMATS.includes(ext)

    // For cloud formats: trigger APS translation if credentials present
    let urn = null
    if (isCloud && process.env.APS_CLIENT_ID && process.env.APS_CLIENT_SECRET) {
      try {
        urn = await translateWithAPS(req.file.path, req.file.filename)
      } catch (e) {
        console.warn('APS translation failed (continuing without URN):', e.message)
      }
    }

    const model = await Model.create({
      name,
      description: description || '',
      category,
      file_name:   req.file.filename,
      file_path:   req.file.path,
      file_format: ext,
      file_size,
      urn:         urn || null,
      author_id:   req.user.id,
    })

    const base = `${req.protocol}://${req.get('host')}/uploads/`
    res.status(201).json({ model: formatModel(model, base) })
  } catch (err) {
    // Clean up uploaded file if DB save failed
    if (req.file?.path && fs.existsSync(req.file.path)) {
      try { fs.unlinkSync(req.file.path) } catch {}
    }
    console.error('Create model error:', err)
    res.status(500).json({ message: err.message || 'Failed to save model' })
  }
}

/** PUT /api/models/:id — update metadata */
async function update(req, res) {
  try {
    const existing = await Model.findById(req.params.id)
    if (!existing) return res.status(404).json({ message: 'Model not found' })

    const { name, description, category } = req.body
    if (!name)     return res.status(400).json({ message: 'Name is required' })
    if (!category) return res.status(400).json({ message: 'Category is required' })
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Invalid category: ${category}` })
    }

    const model = await Model.update(req.params.id, { name, description, category })
    const base  = `${req.protocol}://${req.get('host')}/uploads/`
    res.json({ model: formatModel(model, base) })
  } catch (err) {
    console.error('Update error:', err)
    res.status(500).json({ message: 'Failed to update model' })
  }
}

/** DELETE /api/models/:id */
async function remove(req, res) {
  try {
    const model = await Model.delete(req.params.id)
    if (!model) return res.status(404).json({ message: 'Model not found' })
    if (model.file_path && fs.existsSync(model.file_path)) {
      try { fs.unlinkSync(model.file_path) } catch {}
    }
    res.json({ message: 'Model deleted successfully' })
  } catch (err) {
    console.error('Delete error:', err)
    res.status(500).json({ message: 'Failed to delete model' })
  }
}

/** GET /api/models/categories/list */
async function getCategories(req, res) {
  try {
    const cats = await Model.getCategories()
    res.json({ categories: cats })
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' })
  }
}

/* ── Helpers ── */
function formatModel(m, baseUrl) {
  return {
    ...m,
    file_url: baseUrl + m.file_name,
    // urn is already on the model if translated
  }
}

function formatSize(bytes) {
  if (bytes < 1024) return `${bytes} B`
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`
}

/**
 * APS Model Derivative translation stub.
 * Returns URN string if translation succeeds.
 * Requires APS_CLIENT_ID + APS_CLIENT_SECRET in .env
 */
async function translateWithAPS(filePath, fileName) {
  // Step 1: Get 2-legged access token
  const tokenRes = await fetch('https://developer.api.autodesk.com/authentication/v2/token', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: new URLSearchParams({
      client_id:     process.env.APS_CLIENT_ID,
      client_secret: process.env.APS_CLIENT_SECRET,
      grant_type:    'client_credentials',
      scope:         'data:read data:write data:create bucket:read bucket:create',
    }),
  })
  if (!tokenRes.ok) throw new Error('APS auth failed')
  const { access_token } = await tokenRes.json()

  const BUCKET = (process.env.APS_BUCKET_KEY || 'autodesk-vault-models').toLowerCase()

  // Step 2: Ensure bucket exists
  await fetch(`https://developer.api.autodesk.com/oss/v2/buckets`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({ bucketKey: BUCKET, access: 'transient', policyKey: 'transient' }),
  }) // ignore 409 (already exists)

  // Step 3: Upload file to OSS
  const fileData   = fs.readFileSync(filePath)
  const uploadRes  = await fetch(`https://developer.api.autodesk.com/oss/v2/buckets/${BUCKET}/objects/${encodeURIComponent(fileName)}`, {
    method:  'PUT',
    headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/octet-stream' },
    body:    fileData,
  })
  if (!uploadRes.ok) throw new Error('APS upload failed')
  const { objectId } = await uploadRes.json()

  // Step 4: Submit translation job
  const urn      = Buffer.from(objectId).toString('base64').replace(/=/g, '')
  const transRes = await fetch('https://developer.api.autodesk.com/modelderivative/v2/designdata/job', {
    method:  'POST',
    headers: { Authorization: `Bearer ${access_token}`, 'Content-Type': 'application/json', 'x-ads-force': 'true' },
    body: JSON.stringify({
      input:  { urn },
      output: { formats: [{ type: 'svf2', views: ['2d', '3d'] }] },
    }),
  })
  if (!transRes.ok) throw new Error('APS translation job failed')

  return urn
}

module.exports = { getAll, getOne, create, update, remove, getCategories }
