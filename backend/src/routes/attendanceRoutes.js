const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { body } = require('express-validator');
const { validate, uuidParam } = require('../middlewares/validator');
const auditLog = require('../middlewares/auditLog');

// Validation rules
const attendanceValidation = {
  checkIn: [
    body('staff_id').isUUID().withMessage('Valid staff ID is required'),
    body('date').optional().isISO8601().withMessage('Valid date is required')
  ]
};

// Get attendance for date (Admin, Staff)
router.get(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  attendanceController.getAttendance
);

// Get attendance statistics (Admin, Staff)
router.get(
  '/statistics',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  attendanceController.getAttendanceStatistics
);

// Get attendance report (Admin only)
router.get(
  '/report',
  authenticate,
  authorize(ROLES.ADMIN),
  attendanceController.getAttendanceReport
);

// Get staff attendance history (Admin, Staff)
router.get(
  '/staff/:staffId',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  attendanceController.getStaffAttendanceHistory
);

// Check in (Admin, Staff)
router.post(
  '/check-in',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  attendanceValidation.checkIn,
  validate,
  auditLog('STAFF_CHECK_IN', 'attendance'),
  attendanceController.checkIn
);

// Check out (Admin, Staff)
router.put(
  '/:id/check-out',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  validate,
  auditLog('STAFF_CHECK_OUT', 'attendance'),
  attendanceController.checkOut
);

module.exports = router;