const express = require('express');
const router = express.Router();
const donorController = require('../controllers/donorController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');
const { uuidParam, validate } = require('../middlewares/validator');

// Get all donors with statistics
router.get(
  '/',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  donorController.getDonors
);

// Get donor statistics
router.get(
  '/statistics',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  donorController.getDonorStatistics
);

// Get single donor by ID
router.get(
  '/:id',
  authenticate,
  authorize(ROLES.ADMIN, ROLES.STAFF),
  uuidParam,
  validate,
  donorController.getDonorById
);

module.exports = router;
