const pool = require('../../config/database');
const bcrypt = require('bcrypt');
const fileUploadService = require('../services/fileUploadService');
const crypto = require('crypto');

const createBaseUsername = (name = '') => {
  const cleaned = name
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, '')
    .trim()
    .replace(/\s+/g, '.');
  return cleaned || 'staff';
};

const generateRandomPassword = (length = 10) => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz23456789!@#$%';
  let password = '';
  for (let i = 0; i < length; i++) {
    password += chars[crypto.randomInt(0, chars.length)];
  }
  return password;
};

const generateUniqueStaffEmail = async (name) => {
  const baseUsername = createBaseUsername(name);
  let attempt = 0;

  while (attempt < 100) {
    const suffix = attempt === 0 ? '' : `${attempt + 1}`;
    const username = `${baseUsername}${suffix}`;
    const email = `${username}@staff.charitycare.local`;

    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [email]
    );

    if (existingUser.rows.length === 0) {
      return { username, email };
    }

    attempt++;
  }

  throw new Error('Unable to generate unique staff username');
};

// Get all users (Admin only)
exports.getAllUsers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, role, status, search } = req.query;
    const offset = (page - 1) * limit;

    let queryParams = [];
    let whereConditions = [];
    let paramCounter = 1;

    if (role) {
      whereConditions.push(`role = $${paramCounter}`);
      queryParams.push(role);
      paramCounter++;
    }

    if (status) {
      whereConditions.push(`status = $${paramCounter}`);
      queryParams.push(status);
      paramCounter++;
    }

    if (search) {
      whereConditions.push(`(name ILIKE $${paramCounter} OR email ILIKE $${paramCounter})`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM users ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT id, name, email, LOWER(SPLIT_PART(email, '@', 1)) AS username, role, status, phone, address, profile_photo, is_verified, created_at
       FROM users
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        users: result.rows,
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

// Create user (Admin only)
exports.createUser = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, address } = req.body;
    const isStaffRole = role === 'staff';
    const generatedCredentials = {};

    let normalizedEmail = email?.trim().toLowerCase();
    let rawPassword = password;

    if (isStaffRole) {
      const autoIdentity = await generateUniqueStaffEmail(name);
      normalizedEmail = autoIdentity.email;
      generatedCredentials.username = autoIdentity.username;
      rawPassword = generateRandomPassword();
      generatedCredentials.password = rawPassword;
    }

    if (!rawPassword) {
      return res.status(400).json({
        success: false,
        message: 'Password is required'
      });
    }

    // Check if email already exists
    const existingUser = await pool.query(
      'SELECT id FROM users WHERE email = $1',
      [normalizedEmail]
    );

    if (existingUser.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Email already exists'
      });
    }

    // Hash password
    const passwordHash = await bcrypt.hash(rawPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Create user
    const result = await pool.query(
      `INSERT INTO users (name, email, password_hash, role, phone, address, status, is_verified, created_at, updated_at)
       VALUES ($1, $2, $3, $4, $5, $6, 'active', true, NOW(), NOW())
       RETURNING id, name, email, LOWER(SPLIT_PART(email, '@', 1)) AS username, role, status, phone, address, is_verified, created_at`,
      [name, normalizedEmail, passwordHash, role, phone || null, address || null]
    );

    res.status(201).json({
      success: true,
      message: 'User created successfully',
      data: {
        user: result.rows[0],
        generatedCredentials: isStaffRole ? generatedCredentials : null
      }
    });
  } catch (error) {
    next(error);
  }
};

// Update user (Admin only)
exports.updateUser = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, role, phone, address, status } = req.body;

    // Check if email already exists for another user
    if (email) {
      const existingUser = await pool.query(
        'SELECT id FROM users WHERE email = $1 AND id != $2',
        [email, id]
      );

      if (existingUser.rows.length > 0) {
        return res.status(400).json({
          success: false,
          message: 'Email already exists'
        });
      }
    }

    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (role) updates.role = role;
    if (phone !== undefined) updates.phone = phone;
    if (address !== undefined) updates.address = address;
    if (status) updates.status = status;

    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    Object.keys(updates).forEach(key => {
      updateFields.push(`${key} = $${paramCounter}`);
      values.push(updates[key]);
      paramCounter++;
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateFields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE users SET ${updateFields.join(', ')} 
       WHERE id = $${paramCounter}
       RETURNING id, name, email, role, status, phone, address, is_verified, created_at`,
      values
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User updated successfully',
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT id, name, email, LOWER(SPLIT_PART(email, '@', 1)) AS username, role, status, phone, address, profile_photo, is_verified, created_at
       FROM users WHERE id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Get current user profile
exports.getProfile = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, name, email, LOWER(SPLIT_PART(email, '@', 1)) AS username, role, status, phone, address, profile_photo, is_verified, two_factor_enabled, created_at
       FROM users WHERE id = $1`,
      [req.user.id]
    );

    res.json({
      success: true,
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Get staff profile by username
exports.getStaffProfileByUsername = async (req, res, next) => {
  try {
    const { username } = req.params;

    const result = await pool.query(
      `SELECT id, name, email, LOWER(SPLIT_PART(email, '@', 1)) AS username, role, status, phone, address, profile_photo, is_verified, created_at
       FROM users
       WHERE LOWER(SPLIT_PART(email, '@', 1)) = LOWER($1) AND role = 'staff'`,
      [username]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Staff profile not found'
      });
    }

    res.json({
      success: true,
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Update user profile
exports.updateProfile = async (req, res, next) => {
  try {
    const { name, phone, address } = req.body;
    const userId = req.user.id;

    let profilePhoto = null;
    if (req.file) {
      profilePhoto = await fileUploadService.uploadFile(req.file);
    }

    const updates = {};
    if (name) updates.name = name;
    if (phone) updates.phone = phone;
    if (address) updates.address = address;
    if (profilePhoto) updates.profile_photo = profilePhoto;

    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    Object.keys(updates).forEach(key => {
      updateFields.push(`${key} = $${paramCounter}`);
      values.push(updates[key]);
      paramCounter++;
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    updateFields.push(`updated_at = NOW()`);
    values.push(userId);

    const result = await pool.query(
      `UPDATE users SET ${updateFields.join(', ')} 
       WHERE id = $${paramCounter}
       RETURNING id, name, email, role, phone, address, profile_photo`,
      values
    );

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Change password
exports.changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    // Verify current password
    const result = await pool.query(
      'SELECT password_hash FROM users WHERE id = $1',
      [userId]
    );

    const user = result.rows[0];
    const isValidPassword = await bcrypt.compare(currentPassword, user.password_hash);

    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect'
      });
    }

    // Hash new password
    const passwordHash = await bcrypt.hash(newPassword, parseInt(process.env.BCRYPT_ROUNDS) || 12);

    // Update password
    await pool.query(
      'UPDATE users SET password_hash = $1, updated_at = NOW() WHERE id = $2',
      [passwordHash, userId]
    );

    res.json({
      success: true,
      message: 'Password changed successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Approve user (Admin only)
exports.approveUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users SET status = 'active', updated_at = NOW() 
       WHERE id = $1 AND status = 'pending'
       RETURNING id, name, email, role, status`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found or already approved'
      });
    }

    res.json({
      success: true,
      message: 'User approved successfully',
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Block user (Admin only)
exports.blockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot block yourself'
      });
    }

    const result = await pool.query(
      `UPDATE users SET status = 'blocked', updated_at = NOW() 
       WHERE id = $1
       RETURNING id, name, email, role, status`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User blocked successfully',
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Unblock user (Admin only)
exports.unblockUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `UPDATE users SET status = 'active', updated_at = NOW() 
       WHERE id = $1 AND status = 'blocked'
       RETURNING id, name, email, role, status`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found or not blocked'
      });
    }

    res.json({
      success: true,
      message: 'User unblocked successfully',
      data: { user: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Delete user (Admin only)
exports.deleteUser = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({
        success: false,
        message: 'You cannot delete yourself'
      });
    }

    const result = await pool.query(
      'DELETE FROM users WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'User deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Get user statistics (Admin only)
exports.getUserStatistics = async (req, res, next) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_users,
        COUNT(*) FILTER (WHERE role = 'admin') as admin_count,
        COUNT(*) FILTER (WHERE role = 'staff') as staff_count,
        COUNT(*) FILTER (WHERE role = 'donor') as donor_count,
        COUNT(*) FILTER (WHERE status = 'active') as active_users,
        COUNT(*) FILTER (WHERE status = 'pending') as pending_users,
        COUNT(*) FILTER (WHERE status = 'blocked') as blocked_users,
        COUNT(*) FILTER (WHERE is_verified = true) as verified_users
      FROM users
    `);

    res.json({
      success: true,
      data: { statistics: stats.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};
