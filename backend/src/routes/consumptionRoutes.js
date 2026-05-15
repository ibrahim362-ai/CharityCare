const express = require('express');
const router = express.Router();
const consumptionController = require('../controllers/consumptionController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// Record consumption
router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  consumptionController.recordConsumption
);

// Get all consumption records
router.get(
  '/',
  authenticate,
  consumptionController.getAllConsumption
);

// Get consumption statistics
router.get(
  '/statistics',
  authenticate,
  consumptionController.getConsumptionStatistics
);

// Get today's consumption
router.get(
  '/today',
  authenticate,
  consumptionController.getTodayConsumption
);

// Get consumption by item
router.get(
  '/item/:id',
  authenticate,
  consumptionController.getConsumptionByItem
);

// Delete consumption record
router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  consumptionController.deleteConsumption
);

module.exports = router;
