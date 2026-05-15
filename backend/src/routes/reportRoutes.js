const express = require('express');
const router = express.Router();
const reportController = require('../controllers/reportController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// All report routes require admin or staff access
router.get(
  '/donations',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  reportController.generateDonationReport
);

router.get(
  '/children',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  reportController.generateChildrenReport
);

router.get(
  '/users',
  authenticate,
  authorize(ROLES.ADMIN),
  reportController.generateUserReport
);

router.get(
  '/analytics',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  reportController.getAnalytics
);

router.get(
  '/export/donations',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  reportController.exportDonations
);

router.get(
  '/export/children',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  reportController.exportChildren
);

router.get(
  '/export/daily-reports',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  reportController.exportDailyReports
);

module.exports = router;
