const pool = require('../../config/database');

// Get all donors with aggregated donation data
exports.getDonors = async (req, res, next) => {
  try {
    const { search = '', page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    let searchCondition = '';
    let queryParams = [];
    let paramCounter = 1;

    if (search) {
      searchCondition = `WHERE u.name ILIKE $${paramCounter} OR u.email ILIKE $${paramCounter}`;
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(DISTINCT u.id) 
       FROM users u
       WHERE u.role = 'donor'
       ${search ? `AND (u.name ILIKE $1 OR u.email ILIKE $1)` : ''}`,
      search ? [`%${search}%`] : []
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get donors with aggregated donation data
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.profile_photo,
        u.created_at as registered_at,
        COALESCE(SUM(d.amount) FILTER (WHERE d.status = 'completed'), 0) as total_donated,
        COUNT(d.id) FILTER (WHERE d.status = 'completed') as donation_count,
        CASE 
          WHEN u.email LIKE '%@%.org' OR u.email LIKE '%@%.com' OR u.email LIKE '%foundation%' 
          THEN 'Organization'
          ELSE 'Individual'
        END as donor_type
       FROM users u
       LEFT JOIN donations d ON u.id = d.donor_id
       WHERE u.role = 'donor'
       ${search ? `AND (u.name ILIKE $1 OR u.email ILIKE $1)` : ''}
       GROUP BY u.id, u.name, u.email, u.phone, u.profile_photo, u.created_at
       ORDER BY total_donated DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    // Calculate tier for each donor
    const donors = result.rows.map(donor => {
      const amount = parseFloat(donor.total_donated);
      let tier = 'Bronze';
      
      if (amount >= 100000) {
        tier = 'Platinum';
      } else if (amount >= 50000) {
        tier = 'Gold';
      } else if (amount >= 10000) {
        tier = 'Silver';
      }

      return {
        ...donor,
        tier,
        total_donated: parseFloat(donor.total_donated).toFixed(2)
      };
    });

    res.json({
      success: true,
      data: {
        donors,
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

// Get donor statistics
exports.getDonorStatistics = async (req, res, next) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(DISTINCT u.id) as total_donors,
        COUNT(DISTINCT u.id) FILTER (
          WHERE u.email LIKE '%@%.org' OR u.email LIKE '%@%.com' OR u.email LIKE '%foundation%'
        ) as organizations,
        COUNT(DISTINCT u.id) FILTER (
          WHERE NOT (u.email LIKE '%@%.org' OR u.email LIKE '%@%.com' OR u.email LIKE '%foundation%')
        ) as individuals,
        COALESCE(SUM(d.amount) FILTER (WHERE d.status = 'completed'), 0) as total_raised
      FROM users u
      LEFT JOIN donations d ON u.id = d.donor_id
      WHERE u.role = 'donor'
    `);

    // Get platinum donors count (>= 100000)
    const platinumResult = await pool.query(`
      SELECT COUNT(DISTINCT u.id) as platinum_donors
      FROM users u
      LEFT JOIN donations d ON u.id = d.donor_id
      WHERE u.role = 'donor' AND d.status = 'completed'
      GROUP BY u.id
      HAVING SUM(d.amount) >= 100000
    `);

    const statistics = {
      ...stats.rows[0],
      platinum_donors: platinumResult.rows.length,
      total_raised: parseFloat(stats.rows[0].total_raised).toFixed(2)
    };

    res.json({
      success: true,
      data: { statistics }
    });
  } catch (error) {
    next(error);
  }
};

// Get single donor details
exports.getDonorById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        u.id,
        u.name,
        u.email,
        u.phone,
        u.profile_photo,
        u.address,
        u.created_at as registered_at,
        COALESCE(SUM(d.amount) FILTER (WHERE d.status = 'completed'), 0) as total_donated,
        COUNT(d.id) FILTER (WHERE d.status = 'completed') as donation_count,
        CASE 
          WHEN u.email LIKE '%@%.org' OR u.email LIKE '%@%.com' OR u.email LIKE '%foundation%' 
          THEN 'Organization'
          ELSE 'Individual'
        END as donor_type
       FROM users u
       LEFT JOIN donations d ON u.id = d.donor_id
       WHERE u.id = $1 AND u.role = 'donor'
       GROUP BY u.id, u.name, u.email, u.phone, u.profile_photo, u.address, u.created_at`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donor not found'
      });
    }

    const donor = result.rows[0];
    const amount = parseFloat(donor.total_donated);
    let tier = 'Bronze';
    
    if (amount >= 100000) {
      tier = 'Platinum';
    } else if (amount >= 50000) {
      tier = 'Gold';
    } else if (amount >= 10000) {
      tier = 'Silver';
    }

    donor.tier = tier;
    donor.total_donated = amount.toFixed(2);

    res.json({
      success: true,
      data: { donor }
    });
  } catch (error) {
    next(error);
  }
};
