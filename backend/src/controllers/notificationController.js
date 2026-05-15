const pool = require('../../config/database');
const emailService = require('../services/emailService');
const smsService = require('../services/smsService');
const pushService = require('../services/pushService');

// Get user notifications
exports.getNotifications = async (req, res, next) => {
  try {
    const userId = req.user.id;
    const { page = 1, limit = 20, is_read } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = 'WHERE user_id = $1';
    const params = [userId];

    if (is_read !== undefined) {
      whereClause += ' AND is_read = $2';
      params.push(is_read === 'true');
    }

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM notifications ${whereClause}`,
      params
    );
    const totalItems = parseInt(countResult.rows[0].count);

    params.push(limit, offset);
    const result = await pool.query(
      `SELECT * FROM notifications
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${params.length - 1} OFFSET $${params.length}`,
      params
    );

    // Get unread count
    const unreadResult = await pool.query(
      'SELECT COUNT(*) FROM notifications WHERE user_id = $1 AND is_read = false',
      [userId]
    );

    res.json({
      success: true,
      data: {
        notifications: result.rows,
        unreadCount: parseInt(unreadResult.rows[0].count),
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    next(error);
  }
};

// Mark notification as read
exports.markAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      `UPDATE notifications 
       SET is_read = true 
       WHERE id = $1 AND user_id = $2
       RETURNING *`,
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification marked as read',
      data: { notification: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Mark all notifications as read
exports.markAllAsRead = async (req, res, next) => {
  try {
    const userId = req.user.id;

    await pool.query(
      'UPDATE notifications SET is_read = true WHERE user_id = $1 AND is_read = false',
      [userId]
    );

    res.json({
      success: true,
      message: 'All notifications marked as read'
    });
  } catch (error) {
    next(error);
  }
};

// Delete notification
exports.deleteNotification = async (req, res, next) => {
  try {
    const { id } = req.params;
    const userId = req.user.id;

    const result = await pool.query(
      'DELETE FROM notifications WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Notification not found'
      });
    }

    res.json({
      success: true,
      message: 'Notification deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Send notification (Admin only)
exports.sendNotification = async (req, res, next) => {
  try {
    const { user_ids, role, type, title, message } = req.body;

    let targetUsers = [];

    // Get target users
    if (user_ids && user_ids.length > 0) {
      const result = await pool.query(
        'SELECT id, email, phone, name FROM users WHERE id = ANY($1)',
        [user_ids]
      );
      targetUsers = result.rows;
    } else if (role) {
      const result = await pool.query(
        'SELECT id, email, phone, name FROM users WHERE role = $1 AND status = $2',
        [role, 'active']
      );
      targetUsers = result.rows;
    } else {
      return res.status(400).json({
        success: false,
        message: 'Please specify user_ids or role'
      });
    }

    if (targetUsers.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'No users found'
      });
    }

    // Send notifications based on type
    const notificationPromises = targetUsers.map(async (user) => {
      // Save to database
      await pool.query(
        `INSERT INTO notifications (user_id, type, title, message)
         VALUES ($1, $2, $3, $4)`,
        [user.id, type, title, message]
      );

      // Send via specified channel
      if (type === 'email' || type === 'all') {
        await emailService.sendNotificationEmail(user.email, title, message);
      }

      if (type === 'sms' || type === 'all') {
        if (user.phone) {
          await smsService.sendSMS(user.phone, message);
        }
      }

      if (type === 'push' || type === 'all') {
        await pushService.sendPushNotification(user.id, title, message);
      }
    });

    await Promise.all(notificationPromises);

    res.json({
      success: true,
      message: `Notification sent to ${targetUsers.length} user(s)`
    });
  } catch (error) {
    next(error);
  }
};
