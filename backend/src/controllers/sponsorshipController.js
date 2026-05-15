const pool = require('../../config/database');

// Get all sponsorships with filters
exports.getAllSponsorships = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      frequency,
      search
    } = req.query;

    const offset = (page - 1) * limit;
    let queryParams = [];
    let whereConditions = [];
    let paramCounter = 1;

    if (status) {
      whereConditions.push(`status = $${paramCounter}`);
      queryParams.push(status);
      paramCounter++;
    }

    if (frequency) {
      whereConditions.push(`frequency = $${paramCounter}`);
      queryParams.push(frequency);
      paramCounter++;
    }

    if (search) {
      whereConditions.push(`(sponsor_name ILIKE $${paramCounter} OR sponsor_email ILIKE $${paramCounter})`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM sponsorships ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get sponsorships without JOIN first
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT * FROM sponsorships
       ${whereClause}
       ORDER BY created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    // Get child names separately
    const sponsorships = result.rows;
    for (let sponsorship of sponsorships) {
      if (sponsorship.child_id) {
        try {
          const childResult = await pool.query(
            'SELECT name, age, profile_photo FROM children WHERE id = $1',
            [sponsorship.child_id]
          );
          if (childResult.rows.length > 0) {
            sponsorship.child_name = childResult.rows[0].name;
            sponsorship.child_age = childResult.rows[0].age;
            sponsorship.child_photo = childResult.rows[0].profile_photo;
          }
        } catch (err) {
          console.error('Error fetching child:', err);
          sponsorship.child_name = 'Unknown';
        }
      }
    }

    res.json({
      success: true,
      data: {
        sponsorships,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error in getAllSponsorships:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sponsorships',
      error: error.message
    });
  }
};

// Get sponsorship by ID
exports.getSponsorshipById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT * FROM sponsorships WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sponsorship not found'
      });
    }

    const sponsorship = result.rows[0];

    // Get child info separately
    if (sponsorship.child_id) {
      try {
        const childResult = await pool.query(
          'SELECT name, age, profile_photo FROM children WHERE id = $1',
          [sponsorship.child_id]
        );
        if (childResult.rows.length > 0) {
          sponsorship.child_name = childResult.rows[0].name;
          sponsorship.child_age = childResult.rows[0].age;
          sponsorship.child_photo = childResult.rows[0].profile_photo;
        }
      } catch (err) {
        console.error('Error fetching child:', err);
      }
    }

    res.json({
      success: true,
      data: { sponsorship }
    });
  } catch (error) {
    console.error('Error in getSponsorshipById:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch sponsorship',
      error: error.message
    });
  }
};

// Create sponsorship
exports.createSponsorship = async (req, res, next) => {
  try {
    const {
      child_id,
      sponsor_name,
      sponsor_email,
      sponsor_contact,
      sponsor_type = 'individual',
      amount,
      frequency,
      status = 'active',
      start_date,
      payment_method,
      notes
    } = req.body;

    // Calculate next payment date based on frequency
    const startDate = new Date(start_date);
    let nextPaymentDate = new Date(startDate);
    
    switch (frequency.toLowerCase()) {
      case 'monthly':
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 3);
        break;
      case 'annually':
        nextPaymentDate.setFullYear(nextPaymentDate.getFullYear() + 1);
        break;
    }

    const result = await pool.query(
      `INSERT INTO sponsorships 
       (child_id, sponsor_name, sponsor_email, sponsor_contact, sponsor_type, amount, frequency, status, start_date, next_payment_date, payment_method, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [child_id, sponsor_name, sponsor_email, sponsor_contact, sponsor_type, amount, frequency, status, start_date, nextPaymentDate, payment_method, notes]
    );

    res.status(201).json({
      success: true,
      message: 'Sponsorship created successfully',
      data: { sponsorship: result.rows[0] }
    });
  } catch (error) {
    console.error('Error in createSponsorship:', error);
    next(error);
  }
};

// Update sponsorship
exports.updateSponsorship = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      sponsor_name,
      sponsor_email,
      sponsor_contact,
      sponsor_type,
      amount,
      frequency,
      status,
      payment_method,
      notes
    } = req.body;

    const result = await pool.query(
      `UPDATE sponsorships 
       SET sponsor_name = COALESCE($1, sponsor_name),
           sponsor_email = COALESCE($2, sponsor_email),
           sponsor_contact = COALESCE($3, sponsor_contact),
           sponsor_type = COALESCE($4, sponsor_type),
           amount = COALESCE($5, amount),
           frequency = COALESCE($6, frequency),
           status = COALESCE($7, status),
           payment_method = COALESCE($8, payment_method),
           notes = COALESCE($9, notes),
           updated_at = NOW()
       WHERE id = $10
       RETURNING *`,
      [sponsor_name, sponsor_email, sponsor_contact, sponsor_type, amount, frequency, status, payment_method, notes, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sponsorship not found'
      });
    }

    res.json({
      success: true,
      message: 'Sponsorship updated successfully',
      data: { sponsorship: result.rows[0] }
    });
  } catch (error) {
    console.error('Error in updateSponsorship:', error);
    next(error);
  }
};

// Pause/Resume sponsorship
exports.toggleSponsorshipStatus = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!['active', 'paused'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Status must be either "active" or "paused"'
      });
    }

    const result = await pool.query(
      `UPDATE sponsorships 
       SET status = $1,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [status, id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sponsorship not found'
      });
    }

    res.json({
      success: true,
      message: `Sponsorship ${status === 'active' ? 'resumed' : 'paused'} successfully`,
      data: { sponsorship: result.rows[0] }
    });
  } catch (error) {
    console.error('Error in toggleSponsorshipStatus:', error);
    next(error);
  }
};

// Delete sponsorship
exports.deleteSponsorship = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query('DELETE FROM sponsorships WHERE id = $1 RETURNING *', [id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sponsorship not found'
      });
    }

    res.json({
      success: true,
      message: 'Sponsorship deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteSponsorship:', error);
    next(error);
  }
};

// Get sponsorship statistics
exports.getSponsorshipStatistics = async (req, res, next) => {
  try {
    console.log('📊 Fetching sponsorship statistics...');

    // Active sponsorships
    const activeResult = await pool.query(
      "SELECT COUNT(*) as active FROM sponsorships WHERE status = 'active'"
    );
    console.log('Active count:', activeResult.rows[0]);

    // Paused sponsorships
    const pausedResult = await pool.query(
      "SELECT COUNT(*) as paused FROM sponsorships WHERE status = 'paused'"
    );
    console.log('Paused count:', pausedResult.rows[0]);

    // Monthly income
    const monthlyIncomeResult = await pool.query(
      "SELECT COALESCE(SUM(amount), 0) as monthly_income FROM sponsorships WHERE status = 'active' AND frequency = 'Monthly'"
    );
    console.log('Monthly income:', monthlyIncomeResult.rows[0]);

    // Total sponsors
    const totalSponsorsResult = await pool.query(
      'SELECT COUNT(DISTINCT sponsor_email) as total_sponsors FROM sponsorships'
    );
    console.log('Total sponsors:', totalSponsorsResult.rows[0]);

    // By frequency
    const frequencyResult = await pool.query(`
      SELECT frequency, COUNT(*) as count 
      FROM sponsorships 
      WHERE status = 'active'
      GROUP BY frequency
    `);

    // By sponsor type
    const typeResult = await pool.query(`
      SELECT sponsor_type, COUNT(*) as count 
      FROM sponsorships 
      GROUP BY sponsor_type
    `);

    const stats = {
      active: parseInt(activeResult.rows[0].active) || 0,
      paused: parseInt(pausedResult.rows[0].paused) || 0,
      monthly_income: parseFloat(monthlyIncomeResult.rows[0].monthly_income) || 0,
      total_sponsors: parseInt(totalSponsorsResult.rows[0].total_sponsors) || 0,
      by_frequency: frequencyResult.rows,
      by_type: typeResult.rows
    };

    console.log('✅ Statistics fetched successfully:', stats);

    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('❌ Error in getSponsorshipStatistics:', error);
    console.error('Error stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Record payment
exports.recordPayment = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const {
      amount,
      payment_date,
      payment_method,
      transaction_id,
      notes
    } = req.body;

    await client.query('BEGIN');

    // Get sponsorship
    const sponsorship = await client.query('SELECT * FROM sponsorships WHERE id = $1', [id]);
    
    if (sponsorship.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Sponsorship not found'
      });
    }

    const sponsorshipData = sponsorship.rows[0];

    // Record payment
    await client.query(
      `INSERT INTO sponsorship_payments 
       (sponsorship_id, amount, payment_date, payment_method, transaction_id, notes)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, amount, payment_date, payment_method, transaction_id, notes]
    );

    // Update sponsorship
    const paymentDate = new Date(payment_date);
    let nextPaymentDate = new Date(paymentDate);
    
    switch (sponsorshipData.frequency.toLowerCase()) {
      case 'monthly':
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 1);
        break;
      case 'quarterly':
        nextPaymentDate.setMonth(nextPaymentDate.getMonth() + 3);
        break;
      case 'annually':
        nextPaymentDate.setFullYear(nextPaymentDate.getFullYear() + 1);
        break;
    }

    await client.query(
      `UPDATE sponsorships 
       SET total_paid = total_paid + $1,
           last_payment_date = $2,
           next_payment_date = $3,
           updated_at = NOW()
       WHERE id = $4`,
      [amount, payment_date, nextPaymentDate, id]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Payment recorded successfully'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in recordPayment:', error);
    next(error);
  } finally {
    client.release();
  }
};
