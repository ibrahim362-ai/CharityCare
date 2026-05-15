const express = require('express');
const router = express.Router();
const dailyReportController = require('../controllers/dailyReportController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { validate, uuidParam } = require('../middlewares/validator');
const { body } = require('express-validator');
const auditLog = require('../middlewares/auditLog');

// Validation rules
const reportValidation = {
  create: [
    body('child_id').isUUID().withMessage('Valid child ID is required'),
    body('report_date').isISO8601().withMessage('Valid date is required'),
    body('food').optional().trim(),
    body('health').optional().trim(),
    body('activities').optional().trim(),
    body('mood').isIn(['happy', 'neutral', 'sad']).withMessage('Invalid mood'),
    body('note').optional().trim()
  ],
  update: [
    body('food').optional().trim(),
    body('health').optional().trim(),
    body('activities').optional().trim(),
    body('mood').optional().isIn(['happy', 'neutral', 'sad']).withMessage('Invalid mood'),
    body('note').optional().trim()
  ]
};

// Get all reports (Admin, Staff)
router.get(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  dailyReportController.getAllReports
);

// Get statistics (Admin, Staff)
router.get(
  '/statistics',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  dailyReportController.getReportStatistics
);

// Get reports by child (Admin, Staff)
router.get(
  '/child/:childId',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  dailyReportController.getReportsByChild
);

// Get single report (Admin, Staff)
router.get(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  validate,
  dailyReportController.getReportById
);

// Create report (Admin, Staff)
router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  reportValidation.create,
  validate,
  auditLog('CREATE_DAILY_REPORT', 'daily_reports'),
  dailyReportController.createReport
);

// Update report (Admin, Staff)
router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  reportValidation.update,
  validate,
  auditLog('UPDATE_DAILY_REPORT', 'daily_reports'),
  dailyReportController.updateReport
);

// Delete report (Admin only)
router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  uuidParam,
  validate,
  auditLog('DELETE_DAILY_REPORT', 'daily_reports'),
  dailyReportController.deleteReport
);

module.exports = router;
