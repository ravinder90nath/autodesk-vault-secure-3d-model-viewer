const path  = require('path');
const fs    = require('fs');
const Model = require('../models/Model');
const { CATEGORIES } = require('../utils/categories');

/** GET /api/models — all models (viewer + admin) */
async function getAll(req, res) {
  try {
    const { category } = req.query;
    const models = await Model.findAll(category ? { category } : {});
    // Attach public URL for each model file
    const baseUrl = `${req.protocol}://${req.get('host')}/uploads/`;
    const result  = models.map(m => ({
      ...m,
      file_url: baseUrl + m.file_name,
    }));
    res.json({ models: result });
  } catch (err) {
    console.error('getAll error:', err);
    res.status(500).json({ message: 'Failed to fetch models' });
  }
}

/** GET /api/models/:id */
async function getOne(req, res) {
  try {
    const model = await Model.findById(req.params.id);
    if (!model) return res.status(404).json({ message: 'Model not found' });
    const baseUrl = `${req.protocol}://${req.get('host')}/uploads/`;
    res.json({ model: { ...model, file_url: baseUrl + model.file_name } });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch model' });
  }
}

/** POST /api/models — upload (admin only) */
async function create(req, res) {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }
    const { name, description, category } = req.body;
    if (!name)     return res.status(400).json({ message: 'Name is required' });
    if (!category) return res.status(400).json({ message: 'Category is required' });
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Invalid category: ${category}` });
    }

    const ext        = path.extname(req.file.originalname).toLowerCase().replace('.', '');
    const file_size  = `${(req.file.size / 1024).toFixed(1)} KB`;

    const model = await Model.create({
      name,
      description,
      category,
      file_name:   req.file.filename,
      file_path:   req.file.path,
      file_format: ext,
      file_size,
      author_id:   req.user.id,
    });

    const baseUrl = `${req.protocol}://${req.get('host')}/uploads/`;
    res.status(201).json({ model: { ...model, file_url: baseUrl + model.file_name } });
  } catch (err) {
    // Remove uploaded file if DB save failed
    if (req.file?.path && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }
    console.error('Create model error:', err);
    res.status(500).json({ message: 'Failed to save model' });
  }
}

/** PUT /api/models/:id — update metadata (admin only) */
async function update(req, res) {
  try {
    const existing = await Model.findById(req.params.id);
    if (!existing) return res.status(404).json({ message: 'Model not found' });

    const { name, description, category } = req.body;
    if (!name)     return res.status(400).json({ message: 'Name is required' });
    if (!category) return res.status(400).json({ message: 'Category is required' });
    if (!CATEGORIES.includes(category)) {
      return res.status(400).json({ message: `Invalid category: ${category}` });
    }

    const model   = await Model.update(req.params.id, { name, description, category });
    const baseUrl = `${req.protocol}://${req.get('host')}/uploads/`;
    res.json({ model: { ...model, file_url: baseUrl + model.file_name } });
  } catch (err) {
    console.error('Update model error:', err);
    res.status(500).json({ message: 'Failed to update model' });
  }
}

/** DELETE /api/models/:id (admin only) */
async function remove(req, res) {
  try {
    const model = await Model.delete(req.params.id);
    if (!model) return res.status(404).json({ message: 'Model not found' });

    // Delete physical file
    if (model.file_path && fs.existsSync(model.file_path)) {
      fs.unlinkSync(model.file_path);
    }
    res.json({ message: 'Model deleted successfully' });
  } catch (err) {
    console.error('Delete model error:', err);
    res.status(500).json({ message: 'Failed to delete model' });
  }
}

/** GET /api/models/categories/list */
async function getCategories(req, res) {
  try {
    const cats = await Model.getCategories();
    res.json({ categories: cats });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch categories' });
  }
}

module.exports = { getAll, getOne, create, update, remove, getCategories };
