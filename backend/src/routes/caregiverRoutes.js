const express = require('express');
const router = express.Router();
const caregiverController = require('../controllers/caregiverController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { body } = require('express-validator');
const { validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');

const staffValidation = {
  create: [
    body('name').trim().notEmpty().withMessage('Name is required'),
    body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
    body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('phone').optional(),
    body('staff_role').optional().isIn(['caregiver', 'nurse', 'teacher', 'cook', 'admin', 'other']).withMessage('Invalid staff role'),
    body('employed_date').optional().isISO8601().withMessage('Valid date required'),
    body('address').optional().trim()
  ],
  update: [
    body('name').optional().trim().notEmpty().withMessage('Name cannot be empty'),
    body('email').optional().isEmail().normalizeEmail().withMessage('Valid email required'),
    body('phone').optional(),
    body('staff_role').optional().isIn(['caregiver', 'nurse', 'teacher', 'cook', 'admin', 'other']).withMessage('Invalid staff role'),
    body('employed_date').optional().isISO8601().withMessage('Valid date required'),
    body('status').optional().isIn(['active', 'pending', 'blocked']).withMessage('Invalid status'),
    body('address').optional().trim()
  ]
};

router.get('/', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), caregiverController.getAllStaff);
router.get('/:id', authenticate, authorize(ROLES.ADMIN, ROLES.STAFF), uuidParam, validate, caregiverController.getStaffById);
router.post('/', authenticate, authorize(ROLES.ADMIN), staffValidation.create, validate, auditLog('CREATE_STAFF', 'users'), caregiverController.createStaff);
router.put('/:id', authenticate, authorize(ROLES.ADMIN), uuidParam, staffValidation.update, validate, auditLog('UPDATE_STAFF', 'users'), caregiverController.updateStaff);
router.delete('/:id', authenticate, authorize(ROLES.ADMIN), uuidParam, validate, auditLog('DELETE_STAFF', 'users'), caregiverController.deleteStaff);

module.exports = router;
