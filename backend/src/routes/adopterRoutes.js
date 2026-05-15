const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/adopterController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { body } = require('express-validator');
const { validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');

const createVal = [
  body('full_name').trim().notEmpty().withMessage('Full name is required'),
  body('email').optional().isEmail().normalizeEmail(),
  body('marital_status').optional().isIn(['single','married','divorced','widowed']),
  body('background_check').optional().isIn(['not_started','in_progress','passed','failed']),
  body('documents_status').optional().isIn(['pending','verified','rejected']),
];

router.get('/', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), ctrl.getAllAdopters);
router.get('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), uuidParam, validate, ctrl.getAdopterById);
router.post('/', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), createVal, validate, auditLog('CREATE_ADOPTER','adopters'), ctrl.createAdopter);
router.put('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), uuidParam, validate, auditLog('UPDATE_ADOPTER','adopters'), ctrl.updateAdopter);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN), uuidParam, validate, auditLog('DELETE_ADOPTER','adopters'), ctrl.deleteAdopter);

module.exports = router;
