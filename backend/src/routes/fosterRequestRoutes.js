const express = require('express');
const router = express.Router();
const { authenticate, authorize, authorizePermission } = require('../middlewares/auth');
const {
  getAllFosterRequests,
  getMyFosterRequests,
  createFosterRequest,
  updateFosterRequestStatus,
  getEligibleChildren
} = require('../controllers/fosterRequestController');

// Get all foster requests (Admin only)
router.get('/', 
  authenticate, 
  authorize('admin'), 
  getAllFosterRequests
);

// Get foster requests for current user (Adopters)
router.get('/my-requests', 
  authenticate, 
  authorize('adopter'), 
  getMyFosterRequests
);

// Get eligible children for adoption/fostering (Adopters)
router.get('/eligible-children', 
  authenticate, 
  authorize('adopter'), 
  getEligibleChildren
);

// Create a new foster request (Adopters)
router.post('/', 
  authenticate, 
  authorize('adopter'), 
  createFosterRequest
);

// Update foster request status (Admin only)
router.put('/:id/status', 
  authenticate, 
  authorize('admin'), 
  updateFosterRequestStatus
);

module.exports = router;