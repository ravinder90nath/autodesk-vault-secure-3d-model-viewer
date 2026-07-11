const router = require('express').Router();
const ctrl   = require('../controllers/modelController');
const { authenticate, requireAdmin } = require('../middleware/authMiddleware');
const { upload } = require('../middleware/uploadMiddleware');

// All model routes require authentication
router.use(authenticate);

// Public (viewer + admin)
router.get('/',                  ctrl.getAll);
router.get('/categories/list',   ctrl.getCategories);
router.get('/:id',               ctrl.getOne);

// Admin only
router.post('/',   requireAdmin, upload.single('model_file'), ctrl.create);
router.put('/:id', requireAdmin, ctrl.update);
router.delete('/:id', requireAdmin, ctrl.remove);

module.exports = router;
