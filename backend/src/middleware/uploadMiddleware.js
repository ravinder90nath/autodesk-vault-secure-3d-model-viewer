const multer = require('multer')
const path   = require('path')
const fs     = require('fs')

const UPLOAD_DIR = path.join(__dirname, '..', '..', process.env.UPLOAD_DIR || 'uploads')

// Ensure upload dir exists
if (!fs.existsSync(UPLOAD_DIR)) {
  fs.mkdirSync(UPLOAD_DIR, { recursive: true })
}

const ALLOWED = ['.obj', '.stl', '.f3d', '.dwg', '.rvt', '.zip', '.nwd', '.ifc', '.fbx', '.step', '.stp']

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename:    (req, file, cb) => {
    const ext  = path.extname(file.originalname).toLowerCase()
    const base = path.basename(file.originalname, ext).replace(/[^a-zA-Z0-9_-]/g, '_').slice(0, 40)
    cb(null, `${base}_${Date.now()}${ext}`)
  },
})

const fileFilter = (req, file, cb) => {
  const ext = path.extname(file.originalname).toLowerCase()
  if (ALLOWED.includes(ext)) {
    cb(null, true)
  } else {
    cb(new Error(`Unsupported format: ${ext}. Allowed: ${ALLOWED.join(', ')}`), false)
  }
}

const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: parseInt(process.env.MAX_FILE_SIZE) || 104857600 }, // 100 MB
})

module.exports = { upload, UPLOAD_DIR, ALLOWED }
