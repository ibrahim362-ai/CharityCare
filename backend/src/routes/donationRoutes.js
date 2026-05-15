const express = require('express');
const router = express.Router();
const donationController = require('../controllers/donationController');
const { authenticate, authorize, optionalAuth, ROLES } = require('../middlewares/auth');
const { donationValidation, validate, uuidParam } = require('../middlewares/validator');
const { paymentLimiter } = require('../middlewares/rateLimiter');
const auditLog = require('../middlewares/auditLog');

// Webhook routes (no authentication)
router.post('/webhook/stripe', express.raw({ type: 'application/json' }), donationController.stripeWebhook);

// Protected routes
router.post(
  '/',
  authenticate,
  authorize(ROLES.DONOR, ROLES.ADMIN),
  paymentLimiter,
  donationValidation.create,
  validate,
  auditLog('CREATE_DONATION', 'donations'),
  donationController.createDonation
);

router.get(
  '/',
  authenticate,
  donationController.getAllDonations
);

router.get(
  '/my-donations',
  authenticate,
  authorize(ROLES.DONOR, ROLES.ADMIN, ROLES.STAFF),
  donationController.getMyDonations
);

router.get(
  '/statistics',
  optionalAuth,
  donationController.getDonationStatistics
);

router.get(
  '/:id',
  authenticate,
  uuidParam,
  validate,
  donationController.getDonationById
);

module.exports = router;
