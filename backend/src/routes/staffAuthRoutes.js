const express = require('express');
const router = express.Router();
const {
  staffLogin,
  getStaffProfile,
  updateStaffProfile,
  changeStaffPassword,
  staffLogout
} = require('../controllers/staffAuthController');
const { protectStaff } = require('../middleware/staffAuth');

// Public routes
router.post('/login', staffLogin);

// Protected staff routes
router.use(protectStaff);
router.get('/profile', getStaffProfile);
router.put('/profile', updateStaffProfile);
router.put('/password', changeStaffPassword);
router.post('/logout', staffLogout);

module.exports = router;
