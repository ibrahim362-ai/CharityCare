const express = require('express');
const router = express.Router();
const userController = require('../controllers/userController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { userValidation, validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');
const multer = require('multer');

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 } // 5MB
});

// Current user routes
router.get('/profile', authenticate, userController.getProfile);
router.get('/staff/username/:username', authenticate, userController.getStaffProfileByUsername);
router.put(
  '/profile',
  authenticate,
  upload.single('profile_photo'),
  userValidation.updateProfile,
  validate,
  userController.updateProfile
);
router.post('/change-password', authenticate, userController.changePassword);

// Admin routes
router.get(
  '/',
  authenticate,
  authorize(ROLES.ADMIN),
  userController.getAllUsers
);

router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN),
  userValidation.createUser,
  validate,
  auditLog('CREATE_USER', 'users'),
  userController.createUser
);

router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  userValidation.updateUser,
  validate,
  auditLog('UPDATE_USER', 'users'),
  userController.updateUser
);

router.get(
  '/statistics',
  authenticate,
  authorize(ROLES.ADMIN),
  userController.getUserStatistics
);

router.get(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  validate,
  userController.getUserById
);

router.put(
  '/:id/approve',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('APPROVE_USER', 'users'),
  userController.approveUser
);

router.put(
  '/:id/block',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('BLOCK_USER', 'users'),
  userController.blockUser
);

router.put(
  '/:id/unblock',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('UNBLOCK_USER', 'users'),
  userController.unblockUser
);

router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('DELETE_USER', 'users'),
  userController.deleteUser
);

module.exports = router;
