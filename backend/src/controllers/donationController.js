const pool = require('../../config/database');
const stripeService = require('../services/stripeService');
const paypalService = require('../services/paypalService');
const receiptService = require('../services/receiptService');
const emailService = require('../services/emailService');

// Create donation
exports.createDonation = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const {
      amount,
      currency = 'ETB',
      payment_method,
      child_id,
      is_recurring = false,
      recurring_frequency,
      notes,
      // New fields for in-kind donations
      donor_name,
      donor_email,
      donor_contact,
      donor_type,
      donation_type,
      items,
      value
    } = req.body;

    const donorId = req.user?.id || null;

    await client.query('BEGIN');

    // Create donation record
    const result = await client.query(
      `INSERT INTO donations 
       (donor_id, child_id, amount, currency, payment_method, is_recurring, recurring_frequency, notes, status,
        donor_name, donor_email, donor_contact, donor_type, donation_type, items, value)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16)
       RETURNING *`,
      [donorId, child_id, amount, currency, payment_method, is_recurring, recurring_frequency, notes, 
       amount ? 'pending' : 'completed', donor_name, donor_email, donor_contact, donor_type, donation_type, items, value]
    );

    const donation = result.rows[0];

    // Process payment based on method (only for monetary donations)
    let paymentResult = null;
    
    if (amount && payment_method) {
      switch (payment_method.toLowerCase()) {
        case 'stripe':
          paymentResult = await stripeService.createPaymentIntent(donation);
          break;
        case 'paypal':
          paymentResult = await paypalService.createOrder(donation);
          break;
        case 'cbe':
        case 'telebirr':
          // Ethiopian payment gateways - implement based on their APIs
          paymentResult = { 
            success: true, 
            message: 'Payment initiated. Please complete payment on your mobile device.' 
          };
          break;
        default:
          throw new Error('Invalid payment method');
      }
    }

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Donation created successfully',
      data: {
        donation,
        payment: paymentResult
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

// Get all donations (with filters)
exports.getAllDonations = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 20,
      status,
      payment_method,
      donor_id,
      child_id,
      start_date,
      end_date,
      search,
      type
    } = req.query;

    const offset = (page - 1) * limit;
    let queryParams = [];
    let whereConditions = [];
    let paramCounter = 1;

    // Build WHERE clause
    if (status) {
      whereConditions.push(`d.status = $${paramCounter}`);
      queryParams.push(status);
      paramCounter++;
    }

    if (payment_method) {
      whereConditions.push(`d.payment_method = $${paramCounter}`);
      queryParams.push(payment_method);
      paramCounter++;
    }

    if (donor_id) {
      whereConditions.push(`d.donor_id = $${paramCounter}`);
      queryParams.push(donor_id);
      paramCounter++;
    }

    if (child_id) {
      whereConditions.push(`d.child_id = $${paramCounter}`);
      queryParams.push(child_id);
      paramCounter++;
    }

    if (start_date) {
      whereConditions.push(`d.created_at >= $${paramCounter}`);
      queryParams.push(start_date);
      paramCounter++;
    }

    if (end_date) {
      whereConditions.push(`d.created_at <= $${paramCounter}`);
      queryParams.push(end_date);
      paramCounter++;
    }

    if (search) {
      whereConditions.push(`(COALESCE(u.name, d.donor_name) ILIKE $${paramCounter} OR COALESCE(u.email, d.donor_email) ILIKE $${paramCounter})`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    if (type) {
      whereConditions.push(`d.donor_type = $${paramCounter}`);
      queryParams.push(type);
      paramCounter++;
    }

    // If donor role, only show their donations
    if (req.user?.role === 'donor') {
      whereConditions.push(`d.donor_id = $${paramCounter}`);
      queryParams.push(req.user.id);
      paramCounter++;
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM donations d 
       LEFT JOIN users u ON d.donor_id = u.id
       ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get donations
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        d.*,
        COALESCE(u.name, d.donor_name) as donor_name,
        COALESCE(u.email, d.donor_email) as donor_email,
        d.donor_contact,
        d.donor_type,
        d.donation_type,
        d.items,
        d.value,
        c.name as child_name
       FROM donations d
       LEFT JOIN users u ON d.donor_id = u.id
       LEFT JOIN children c ON d.child_id = c.id
       ${whereClause}
       ORDER BY d.created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        donations: result.rows,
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

// Get single donation
exports.getDonationById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        d.*,
        u.name as donor_name,
        u.email as donor_email,
        c.name as child_name
       FROM donations d
       LEFT JOIN users u ON d.donor_id = u.id
       LEFT JOIN children c ON d.child_id = c.id
       WHERE d.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Donation not found'
      });
    }

    const donation = result.rows[0];

    // Check authorization
    if (req.user.role === 'donor' && donation.donor_id !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { donation }
    });
  } catch (error) {
    next(error);
  }
};

// Webhook handler for Stripe
exports.stripeWebhook = async (req, res, next) => {
  try {
    const sig = req.headers['stripe-signature'];
    const event = stripeService.constructWebhookEvent(req.body, sig);

    if (event.type === 'payment_intent.succeeded') {
      const paymentIntent = event.data.object;
      
      // Update donation status
      await pool.query(
        `UPDATE donations 
         SET status = 'completed', 
             transaction_id = $1,
             updated_at = NOW()
         WHERE metadata->>'payment_intent_id' = $1`,
        [paymentIntent.id]
      );

      // Get donation details
      const result = await pool.query(
        `SELECT d.*, u.name, u.email, c.name as child_name
         FROM donations d
         LEFT JOIN users u ON d.donor_id = u.id
         LEFT JOIN children c ON d.child_id = c.id
         WHERE d.metadata->>'payment_intent_id' = $1`,
        [paymentIntent.id]
      );

      if (result.rows.length > 0) {
        const donation = result.rows[0];
        
        // Generate receipt
        const receiptUrl = await receiptService.generateReceipt(donation);
        
        // Update receipt URL
        await pool.query(
          'UPDATE donations SET receipt_url = $1 WHERE id = $2',
          [receiptUrl, donation.id]
        );

        // Send receipt email
        await emailService.sendDonationReceipt(donation.email, donation.name, donation);
      }
    }

    res.json({ received: true });
  } catch (error) {
    next(error);
  }
};

// Get donation statistics
exports.getDonationStatistics = async (req, res, next) => {
  try {
    console.log('📊 Statistics endpoint called');
    
    // Get basic counts
    const totalResult = await pool.query('SELECT COUNT(*) as total FROM donations');
    const completedResult = await pool.query("SELECT COUNT(*) as completed FROM donations WHERE status = 'completed'");
    const pendingResult = await pool.query("SELECT COUNT(*) as pending FROM donations WHERE status = 'pending'");
    const recurringResult = await pool.query('SELECT COUNT(*) as recurring FROM donations WHERE is_recurring = true');
    
    // Get total value
    const valueResult = await pool.query("SELECT COALESCE(SUM(amount), 0) as total_value FROM donations WHERE status = 'completed'");
    
    // Get average donation
    const avgResult = await pool.query("SELECT COALESCE(AVG(amount), 0) as avg_donation FROM donations WHERE status = 'completed' AND amount > 0");
    
    // Get unique donors
    const uniqueDonorsResult = await pool.query('SELECT COUNT(DISTINCT donor_id) as unique_donors FROM donations WHERE donor_id IS NOT NULL');
    
    // Get by donor type
    const individualResult = await pool.query("SELECT COUNT(*) as count FROM donations WHERE donor_type = 'individual'");
    const companyResult = await pool.query("SELECT COUNT(*) as count FROM donations WHERE donor_type = 'company'");
    const governmentResult = await pool.query("SELECT COUNT(*) as count FROM donations WHERE donor_type = 'government'");
    const organizationResult = await pool.query("SELECT COUNT(*) as count FROM donations WHERE donor_type = 'organization'");
    
    // Get by payment method
    const paymentMethodResult = await pool.query(`
      SELECT payment_method, COUNT(*) as count 
      FROM donations 
      WHERE payment_method IS NOT NULL 
      GROUP BY payment_method
    `);
    
    // Get by donation type
    const donationTypeResult = await pool.query(`
      SELECT donation_type, COUNT(*) as count 
      FROM donations 
      WHERE donation_type IS NOT NULL 
      GROUP BY donation_type
    `);
    
    // Get top donors
    const topDonorsResult = await pool.query(`
      SELECT 
        COALESCE(u.name, d.donor_name) as name,
        COALESCE(u.email, d.donor_email) as email,
        COUNT(*) as donation_count,
        COALESCE(SUM(d.amount), 0) as total_amount
      FROM donations d
      LEFT JOIN users u ON d.donor_id = u.id
      WHERE d.status = 'completed'
      GROUP BY COALESCE(u.name, d.donor_name), COALESCE(u.email, d.donor_email)
      ORDER BY total_amount DESC
      LIMIT 10
    `);
    
    res.json({
      success: true,
      data: {
        total_donations: parseInt(totalResult.rows[0].total) || 0,
        total_value: parseFloat(valueResult.rows[0].total_value) || 0,
        average_donation: parseFloat(avgResult.rows[0].avg_donation) || 0,
        completed_donations: parseInt(completedResult.rows[0].completed) || 0,
        pending_donations: parseInt(pendingResult.rows[0].pending) || 0,
        recurring_donations: parseInt(recurringResult.rows[0].recurring) || 0,
        unique_donors: parseInt(uniqueDonorsResult.rows[0].unique_donors) || 0,
        individual: parseInt(individualResult.rows[0].count) || 0,
        company: parseInt(companyResult.rows[0].count) || 0,
        government: parseInt(governmentResult.rows[0].count) || 0,
        organizations: parseInt(organizationResult.rows[0].count) || 0,
        byPaymentMethod: paymentMethodResult.rows,
        byDonationType: donationTypeResult.rows,
        topDonors: topDonorsResult.rows
      }
    });
  } catch (error) {
    console.error('❌ Error in getDonationStatistics:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch statistics',
      error: error.message
    });
  }
};

// Get donor's donation history
exports.getMyDonations = async (req, res, next) => {
  try {
    const donorId = req.user.id;
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const countResult = await pool.query(
      'SELECT COUNT(*) FROM donations WHERE donor_id = $1',
      [donorId]
    );
    const totalItems = parseInt(countResult.rows[0].count);

    const result = await pool.query(
      `SELECT 
        d.*,
        c.name as child_name,
        c.profile_photo as child_photo
       FROM donations d
       LEFT JOIN children c ON d.child_id = c.id
       WHERE d.donor_id = $1
       ORDER BY d.created_at DESC
       LIMIT $2 OFFSET $3`,
      [donorId, limit, offset]
    );

    // Get total donated
    const totalResult = await pool.query(
      `SELECT SUM(amount) as total_donated
       FROM donations
       WHERE donor_id = $1 AND status = 'completed'`,
      [donorId]
    );

    res.json({
      success: true,
      data: {
        donations: result.rows,
        totalDonated: totalResult.rows[0].total_donated || 0,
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
