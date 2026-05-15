const express = require('express');
const router = express.Router();
const sponsorshipController = require('../controllers/sponsorshipController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// All routes require authentication
router.use(authenticate);

// Sponsorship routes
router.get('/', sponsorshipController.getAllSponsorships);
router.get('/statistics', sponsorshipController.getSponsorshipStatistics);
router.get('/:id', sponsorshipController.getSponsorshipById);
router.post('/', authorize(ROLES.ADMIN, ROLES.STAFF), sponsorshipController.createSponsorship);
router.put('/:id', authorize(ROLES.ADMIN, ROLES.STAFF), sponsorshipController.updateSponsorship);
router.patch('/:id/status', authorize(ROLES.ADMIN, ROLES.STAFF), sponsorshipController.toggleSponsorshipStatus);
router.delete('/:id', authorize(ROLES.ADMIN), sponsorshipController.deleteSponsorship);

// Payment routes
router.post('/:id/payment', authorize(ROLES.ADMIN, ROLES.STAFF), sponsorshipController.recordPayment);

module.exports = router;
