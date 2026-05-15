const express = require('express');
const router = express.Router();
const childrenController = require('../controllers/childrenController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { childValidation, validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');
const multer = require('multer');

// Configure multer for file uploads
const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024
  }
});

// Public routes (read-only)
router.get('/', childrenController.getAllChildren);
router.get('/statistics', childrenController.getChildStatistics);
router.get('/:id', uuidParam, validate, childrenController.getChildById);

// Protected routes - Staff and Admin only
router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  upload.single('profile_photo'),
  childValidation.create,
  validate,
  auditLog('CREATE_CHILD', 'children'),
  childrenController.createChild
);

router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  upload.single('profile_photo'),
  childValidation.update,
  validate,
  auditLog('UPDATE_CHILD', 'children'),
  childrenController.updateChild
);

router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('DELETE_CHILD', 'children'),
  childrenController.deleteChild
);

router.post(
  '/:id/progress-notes',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  validate,
  auditLog('ADD_PROGRESS_NOTE', 'children'),
  childrenController.addProgressNote
);

module.exports = router;
