const express = require('express');
const router = express.Router();
const contentController = require('../controllers/contentController');
const { authenticate, authorize, optionalAuth, ROLES } = require('../middlewares/auth');
const { contentValidation, validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 }
});

// Public routes (with optional auth)
router.get('/', optionalAuth, contentController.getAllContent);
router.get('/:id', optionalAuth, contentController.getContentById);

// Protected routes - Admin only
router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN),
  upload.single('featured_image'),
  contentValidation.create,
  validate,
  auditLog('CREATE_CONTENT', 'content'),
  contentController.createContent
);

router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  upload.single('featured_image'),
  contentValidation.update,
  validate,
  auditLog('UPDATE_CONTENT', 'content'),
  contentController.updateContent
);

router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('DELETE_CONTENT', 'content'),
  contentController.deleteContent
);

module.exports = router;
