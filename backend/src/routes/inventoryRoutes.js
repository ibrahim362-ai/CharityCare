const express = require('express');
const router = express.Router();
const inventoryController = require('../controllers/inventoryController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// Get all inventory items
router.get(
  '/',
  authenticate,
  inventoryController.getAllInventory
);

// Get inventory statistics
router.get(
  '/statistics',
  authenticate,
  inventoryController.getInventoryStats
);

// Get single inventory item
router.get(
  '/:id',
  authenticate,
  inventoryController.getInventoryById
);

// Create inventory item
router.post(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  inventoryController.createInventory
);

// Update inventory item
router.put(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  inventoryController.updateInventory
);

// Delete inventory item
router.delete(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN),
  inventoryController.deleteInventory
);

// Add transaction (stock in/out)
router.post(
  '/:id/transaction',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF, ROLES.STOREKEEPER),
  inventoryController.addTransaction
);

module.exports = router;
