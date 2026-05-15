const express = require('express');
const router = express.Router();
const notificationController = require('../controllers/notificationController');
const { authenticate, authorize, ROLES } = require('../middlewares/auth');

// Get user's notifications
router.get(
  '/',
  authenticate,
  notificationController.getNotifications
);

// Mark notification as read
router.put(
  '/:id/read',
  authenticate,
  notificationController.markAsRead
);

// Mark all notifications as read
router.put(
  '/read-all',
  authenticate,
  notificationController.markAllAsRead
);

// Delete notification
router.delete(
  '/:id',
  authenticate,
  notificationController.deleteNotification
);

// Admin: Send notification to users
router.post(
  '/send',
  authenticate,
  authorize(ROLES.ADMIN),
  notificationController.sendNotification
);

module.exports = router;
