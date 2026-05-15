const express = require('express');
const router = express.Router();
const stockTransferController = require('../controllers/stockTransferController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// Transfer stock between tiers
router.post(
  '/:id/transfer',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  stockTransferController.transferStock
);

// Get transfer history for specific item
router.get(
  '/:id/history',
  authenticate,
  stockTransferController.getTransferHistory
);

// Get all transfer history (admin)
router.get(
  '/history/all',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  stockTransferController.getAllTransferHistory
);

// Get transfer statistics
router.get(
  '/statistics',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  stockTransferController.getTransferStatistics
);

// Bulk transfer
router.post(
  '/bulk-transfer',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  stockTransferController.bulkTransfer
);

module.exports = router;
