const express = require('express');
const router = express.Router();
const {
  registerStaff,
  getAllStaff,
  getStaffById,
  updateStaff,
  deleteStaff,
  resetStaffPassword,
  getStaffStats
} = require('../controllers/staffController');
const { authenticate, authorize } = require('../middlewares/auth');

// Admin routes - require admin authentication
router.use(authenticate);
router.use(authorize('admin'));

// Staff management routes
router.post('/', registerStaff);
router.get('/', getAllStaff);
router.get('/stats', getStaffStats);
router.get('/:id', getStaffById);
router.put('/:id', updateStaff);
router.delete('/:id', deleteStaff);
router.put('/:id/reset-password', resetStaffPassword);

module.exports = router;
