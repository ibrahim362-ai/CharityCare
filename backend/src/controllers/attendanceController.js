const pool = require('../../config/database');

// Get attendance for a specific date
exports.getAttendance = async (req, res, next) => {
  try {
    const { date, search } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    let searchCondition = '';
    let queryParams = [targetDate];
    let paramCounter = 2;

    if (search) {
      searchCondition = `AND u.name ILIKE $${paramCounter}`;
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    // Get all staff members and their attendance for the date
    const result = await pool.query(`
      SELECT 
        u.id as staff_id,
        u.name as staff_name,
        u.role as staff_role,
        a.id,
        a.check_in,
        a.check_out,
        CASE 
          WHEN a.id IS NULL THEN 'not recorded'
          WHEN a.check_out IS NULL THEN 'checked_in'
          ELSE 'checked_out'
        END as status
      FROM users u
      LEFT JOIN attendance a ON u.id = a.staff_id AND a.attendance_date = $1
      WHERE u.role IN ('admin', 'staff') ${searchCondition}
      ORDER BY u.name
    `, queryParams);

    res.json({
      success: true,
      data: {
        attendance: result.rows,
        date: targetDate
      }
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance statistics
exports.getAttendanceStatistics = async (req, res, next) => {
  try {
    const { date } = req.query;
    const targetDate = date || new Date().toISOString().split('T')[0];

    const stats = await pool.query(`
      SELECT 
        COUNT(u.id) as total_staff,
        COUNT(a.id) as present,
        COUNT(u.id) - COUNT(a.id) as absent,
        COUNT(CASE WHEN a.check_out IS NOT NULL THEN 1 END) as checked_out,
        COUNT(CASE WHEN a.check_out IS NULL AND a.id IS NOT NULL THEN 1 END) as still_in
      FROM users u
      LEFT JOIN attendance a ON u.id = a.staff_id AND a.attendance_date = $1
      WHERE u.role IN ('admin', 'staff')
    `, [targetDate]);

    res.json({
      success: true,
      data: {
        statistics: stats.rows[0],
        date: targetDate
      }
    });
  } catch (error) {
    next(error);
  }
};

// Check in staff member
exports.checkIn = async (req, res, next) => {
  try {
    const { staff_id, date } = req.body;
    const attendanceDate = date || new Date().toISOString().split('T')[0];

    // Check if already checked in today
    const existing = await pool.query(
      'SELECT id FROM attendance WHERE staff_id = $1 AND attendance_date = $2',
      [staff_id, attendanceDate]
    );

    if (existing.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'Staff member already checked in today'
      });
    }

    // Create check-in record
    const result = await pool.query(`
      INSERT INTO attendance (staff_id, attendance_date, check_in, created_at, updated_at)
      VALUES ($1, $2, NOW(), NOW(), NOW())
      RETURNING *
    `, [staff_id, attendanceDate]);

    res.status(201).json({
      success: true,
      message: 'Checked in successfully',
      data: { attendance: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Check out staff member
exports.checkOut = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if attendance record exists and not already checked out
    const existing = await pool.query(
      'SELECT * FROM attendance WHERE id = $1 AND check_out IS NULL',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Attendance record not found or already checked out'
      });
    }

    // Update with check-out time
    const result = await pool.query(`
      UPDATE attendance 
      SET check_out = NOW(), updated_at = NOW()
      WHERE id = $1
      RETURNING *
    `, [id]);

    res.json({
      success: true,
      message: 'Checked out successfully',
      data: { attendance: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance history for a staff member
exports.getStaffAttendanceHistory = async (req, res, next) => {
  try {
    const { staffId } = req.params;
    const { startDate, endDate, limit = 30 } = req.query;

    let queryParams = [staffId];
    let paramCounter = 2;
    let dateFilter = '';

    if (startDate) {
      dateFilter += ` AND attendance_date >= $${paramCounter}`;
      queryParams.push(startDate);
      paramCounter++;
    }

    if (endDate) {
      dateFilter += ` AND attendance_date <= $${paramCounter}`;
      queryParams.push(endDate);
      paramCounter++;
    }

    queryParams.push(limit);

    const result = await pool.query(`
      SELECT 
        a.*,
        EXTRACT(EPOCH FROM (a.check_out - a.check_in))/3600 as hours_worked
      FROM attendance a
      WHERE a.staff_id = $1 ${dateFilter}
      ORDER BY a.attendance_date DESC
      LIMIT $${paramCounter}
    `, queryParams);

    res.json({
      success: true,
      data: { attendance: result.rows }
    });
  } catch (error) {
    next(error);
  }
};

// Get attendance report for date range
exports.getAttendanceReport = async (req, res, next) => {
  try {
    const { startDate, endDate } = req.query;

    if (!startDate || !endDate) {
      return res.status(400).json({
        success: false,
        message: 'Start date and end date are required'
      });
    }

    const result = await pool.query(`
      SELECT 
        u.id as staff_id,
        u.name as staff_name,
        u.role as staff_role,
        COUNT(a.id) as days_present,
        COUNT(CASE WHEN a.check_out IS NOT NULL THEN 1 END) as days_completed,
        AVG(EXTRACT(EPOCH FROM (a.check_out - a.check_in))/3600) as avg_hours_per_day,
        SUM(EXTRACT(EPOCH FROM (a.check_out - a.check_in))/3600) as total_hours
      FROM users u
      LEFT JOIN attendance a ON u.id = a.staff_id 
        AND a.attendance_date BETWEEN $1 AND $2
      WHERE u.role IN ('admin', 'staff')
      GROUP BY u.id, u.name, u.role
      ORDER BY u.name
    `, [startDate, endDate]);

    res.json({
      success: true,
      data: {
        report: result.rows,
        period: { startDate, endDate }
      }
    });
  } catch (error) {
    next(error);
  }
};

module.exports = exports;