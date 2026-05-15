const pool = require('../../config/database');
const bcrypt = require('bcrypt');

// Get all staff/caregivers with stats
exports.getAllStaff = async (req, res, next) => {
  try {
    const { search, staff_role, status } = req.query;

    let queryParams = [];
    let whereConditions = ["u.role IN ('admin', 'staff')"];
    let paramCounter = 1;

    if (search) {
      whereConditions.push(`(u.name ILIKE $${paramCounter} OR u.email ILIKE $${paramCounter} OR u.username ILIKE $${paramCounter})`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    if (staff_role) {
      whereConditions.push(`u.staff_role = $${paramCounter}`);
      queryParams.push(staff_role);
      paramCounter++;
    }

    if (status) {
      whereConditions.push(`u.status = $${paramCounter}`);
      queryParams.push(status);
      paramCounter++;
    }

    const whereClause = `WHERE ${whereConditions.join(' AND ')}`;

    const result = await pool.query(`
      SELECT 
        u.id, u.name, u.email, u.username, u.phone, u.role,
        u.staff_role, u.employed_date, u.status, u.profile_photo,
        u.address, u.created_at
      FROM users u
      ${whereClause}
      ORDER BY u.name ASC
    `, queryParams);

    // Get stats by staff_role
    const statsResult = await pool.query(`
      SELECT 
        COUNT(*) FILTER (WHERE status = 'active') as total_active,
        COUNT(*) FILTER (WHERE staff_role = 'caregiver') as caregivers,
        COUNT(*) FILTER (WHERE staff_role = 'nurse') as nurses,
        COUNT(*) FILTER (WHERE staff_role = 'teacher') as teachers,
        COUNT(*) FILTER (WHERE staff_role = 'cook') as cooks,
        COUNT(*) FILTER (WHERE role = 'admin') as admins,
        COUNT(*) as total
      FROM users
      WHERE role IN ('admin', 'staff')
    `);

    res.json({
      success: true,
      data: {
        staff: result.rows,
        statistics: statsResult.rows[0]
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get single staff member
exports.getStaffById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(`
      SELECT id, name, email, username, phone, role, staff_role,
             employed_date, status, profile_photo, address, created_at
      FROM users WHERE id = $1 AND role IN ('admin', 'staff')
    `, [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.json({ success: true, data: { staff: result.rows[0] } });
  } catch (error) {
    next(error);
  }
};

// Create staff member
exports.createStaff = async (req, res, next) => {
  try {
    const { name, email, username, password, phone, staff_role, employed_date, address } = req.body;

    // Check email uniqueness
    const existing = await pool.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) {
      return res.status(400).json({ success: false, message: 'Email already exists' });
    }

    // Check username uniqueness
    if (username) {
      const existingUsername = await pool.query('SELECT id FROM users WHERE username = $1', [username]);
      if (existingUsername.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
      }
    }

    const passwordHash = await bcrypt.hash(password, parseInt(process.env.BCRYPT_ROUNDS) || 12);
    const autoUsername = username || email.split('@')[0].toLowerCase().replace(/[^a-z0-9.]/g, '');

    const result = await pool.query(`
      INSERT INTO users (name, email, username, password_hash, phone, role, staff_role, employed_date, address, status, is_verified, created_at, updated_at)
      VALUES ($1, $2, $3, $4, $5, 'staff', $6, $7, $8, 'active', true, NOW(), NOW())
      RETURNING id, name, email, username, phone, role, staff_role, employed_date, status, created_at
    `, [name, email, autoUsername, passwordHash, phone || null, staff_role || null, employed_date || null, address || null]);

    res.status(201).json({
      success: true,
      message: 'Staff member created successfully',
      data: { staff: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Update staff member
exports.updateStaff = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, email, username, phone, staff_role, employed_date, address, status } = req.body;

    if (email) {
      const existing = await pool.query('SELECT id FROM users WHERE email = $1 AND id != $2', [email, id]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Email already exists' });
      }
    }

    if (username) {
      const existing = await pool.query('SELECT id FROM users WHERE username = $1 AND id != $2', [username, id]);
      if (existing.rows.length > 0) {
        return res.status(400).json({ success: false, message: 'Username already exists' });
      }
    }

    const updates = {};
    if (name) updates.name = name;
    if (email) updates.email = email;
    if (username) updates.username = username;
    if (phone !== undefined) updates.phone = phone;
    if (staff_role !== undefined) updates.staff_role = staff_role;
    if (employed_date !== undefined) updates.employed_date = employed_date;
    if (address !== undefined) updates.address = address;
    if (status) updates.status = status;

    const fields = [];
    const values = [];
    let paramCounter = 1;

    Object.keys(updates).forEach(key => {
      fields.push(`${key} = $${paramCounter}`);
      values.push(updates[key]);
      paramCounter++;
    });

    if (fields.length === 0) {
      return res.status(400).json({ success: false, message: 'No fields to update' });
    }

    fields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(`
      UPDATE users SET ${fields.join(', ')}
      WHERE id = $${paramCounter} AND role IN ('admin', 'staff')
      RETURNING id, name, email, username, phone, role, staff_role, employed_date, status, created_at
    `, values);

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.json({
      success: true,
      message: 'Staff member updated successfully',
      data: { staff: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Delete staff member
exports.deleteStaff = async (req, res, next) => {
  try {
    const { id } = req.params;

    if (id === req.user.id) {
      return res.status(400).json({ success: false, message: 'You cannot delete yourself' });
    }

    const result = await pool.query(
      "DELETE FROM users WHERE id = $1 AND role IN ('admin', 'staff') RETURNING id",
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ success: false, message: 'Staff member not found' });
    }

    res.json({ success: true, message: 'Staff member deleted successfully' });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;
