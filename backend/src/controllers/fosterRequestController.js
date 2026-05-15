const pool = require('../../config/database');
const { v4: uuidv4 } = require('uuid');

// Get all foster requests (Admin only)
const getAllFosterRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10, status, request_type } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        fr.*,
        c.name as child_name,
        c.profile_photo as child_photo,
        u.name as reviewer_name
      FROM foster_requests fr
      LEFT JOIN children c ON fr.child_id = c.id
      LEFT JOIN users u ON fr.reviewed_by = u.id
      WHERE 1=1
    `;
    
    const queryParams = [];
    let paramCount = 0;

    if (status) {
      paramCount++;
      query += ` AND fr.status = $${paramCount}`;
      queryParams.push(status);
    }

    if (request_type) {
      paramCount++;
      query += ` AND fr.request_type = $${paramCount}`;
      queryParams.push(request_type);
    }

    query += ` ORDER BY fr.created_at DESC LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    queryParams.push(limit, offset);

    const result = await pool.query(query, queryParams);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM foster_requests WHERE 1=1';
    const countParams = [];
    let countParamCount = 0;

    if (status) {
      countParamCount++;
      countQuery += ` AND status = $${countParamCount}`;
      countParams.push(status);
    }

    if (request_type) {
      countParamCount++;
      countQuery += ` AND request_type = $${countParamCount}`;
      countParams.push(request_type);
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching foster requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch foster requests'
    });
  }
};

// Get foster requests for current user (Adopters)
const getMyFosterRequests = async (req, res) => {
  try {
    const { page = 1, limit = 10 } = req.query;
    const offset = (page - 1) * limit;

    const query = `
      SELECT 
        fr.*,
        c.name as child_name,
        c.profile_photo as child_photo,
        c.dob as child_dob,
        c.gender as child_gender
      FROM foster_requests fr
      LEFT JOIN children c ON fr.child_id = c.id
      WHERE fr.requester_email = $1
      ORDER BY fr.created_at DESC
      LIMIT $2 OFFSET $3
    `;

    const result = await pool.query(query, [req.user.email, limit, offset]);

    // Get total count
    const countResult = await pool.query(
      'SELECT COUNT(*) FROM foster_requests WHERE requester_email = $1',
      [req.user.email]
    );
    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching user foster requests:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch your foster requests'
    });
  }
};

// Create a new foster request
const createFosterRequest = async (req, res) => {
  try {
    const {
      child_id,
      request_type = 'foster', // foster or adoption
      notes
    } = req.body;

    // Validate required fields
    if (!child_id) {
      return res.status(400).json({
        success: false,
        message: 'Child ID is required'
      });
    }

    // Check if child exists and is eligible
    const childResult = await pool.query(
      'SELECT id, name, status FROM children WHERE id = $1',
      [child_id]
    );

    if (childResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    const child = childResult.rows[0];
    if (child.status !== 'active') {
      return res.status(400).json({
        success: false,
        message: 'This child is not available for foster/adoption'
      });
    }

    // Check if user already has a pending request for this child
    const existingRequest = await pool.query(
      'SELECT id FROM foster_requests WHERE child_id = $1 AND requester_email = $2 AND status = $3',
      [child_id, req.user.email, 'pending']
    );

    if (existingRequest.rows.length > 0) {
      return res.status(400).json({
        success: false,
        message: 'You already have a pending request for this child'
      });
    }

    const id = uuidv4();
    const query = `
      INSERT INTO foster_requests (
        id, child_id, requester_name, requester_email, requester_phone,
        request_type, notes, status, created_at, updated_at
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW())
      RETURNING *
    `;

    const values = [
      id,
      child_id,
      req.user.name,
      req.user.email,
      req.user.phone,
      request_type,
      notes,
      'pending'
    ];

    const result = await pool.query(query, values);

    res.status(201).json({
      success: true,
      message: 'Foster request submitted successfully',
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error creating foster request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to create foster request'
    });
  }
};

// Update foster request status (Admin only)
const updateFosterRequestStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, notes } = req.body;

    if (!['pending', 'approved', 'rejected'].includes(status)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid status. Must be pending, approved, or rejected'
      });
    }

    const query = `
      UPDATE foster_requests 
      SET status = $1, notes = $2, reviewed_by = $3, reviewed_at = NOW(), updated_at = NOW()
      WHERE id = $4
      RETURNING *
    `;

    const result = await pool.query(query, [status, notes, req.user.id, id]);

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Foster request not found'
      });
    }

    // If approved, update child status
    if (status === 'approved') {
      const fosterRequest = result.rows[0];
      const newChildStatus = fosterRequest.request_type === 'adoption' ? 'adopted' : 'fostered';
      
      await pool.query(
        'UPDATE children SET status = $1, updated_at = NOW() WHERE id = $2',
        [newChildStatus, fosterRequest.child_id]
      );
    }

    res.json({
      success: true,
      message: `Foster request ${status} successfully`,
      data: result.rows[0]
    });
  } catch (error) {
    console.error('Error updating foster request:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to update foster request'
    });
  }
};

// Get eligible children for adoption/fostering
const getEligibleChildren = async (req, res) => {
  try {
    const { page = 1, limit = 12, gender, age_min, age_max } = req.query;
    const offset = (page - 1) * limit;

    let query = `
      SELECT 
        id, name, dob, gender, profile_photo, background_story, special_needs,
        EXTRACT(YEAR FROM AGE(dob)) as age
      FROM children 
      WHERE status = 'active'
    `;
    
    const queryParams = [];
    let paramCount = 0;

    if (gender) {
      paramCount++;
      query += ` AND gender = $${paramCount}`;
      queryParams.push(gender);
    }

    if (age_min) {
      paramCount++;
      query += ` AND EXTRACT(YEAR FROM AGE(dob)) >= $${paramCount}`;
      queryParams.push(parseInt(age_min));
    }

    if (age_max) {
      paramCount++;
      query += ` AND EXTRACT(YEAR FROM AGE(dob)) <= $${paramCount}`;
      queryParams.push(parseInt(age_max));
    }

    query += ` ORDER BY name LIMIT $${paramCount + 1} OFFSET $${paramCount + 2}`;
    queryParams.push(limit, offset);

    const result = await pool.query(query, queryParams);

    // Get total count
    let countQuery = 'SELECT COUNT(*) FROM children WHERE status = $1';
    const countParams = ['active'];
    let countParamCount = 1;

    if (gender) {
      countParamCount++;
      countQuery += ` AND gender = $${countParamCount}`;
      countParams.push(gender);
    }

    if (age_min) {
      countParamCount++;
      countQuery += ` AND EXTRACT(YEAR FROM AGE(dob)) >= $${countParamCount}`;
      countParams.push(parseInt(age_min));
    }

    if (age_max) {
      countParamCount++;
      countQuery += ` AND EXTRACT(YEAR FROM AGE(dob)) <= $${countParamCount}`;
      countParams.push(parseInt(age_max));
    }

    const countResult = await pool.query(countQuery, countParams);
    const total = parseInt(countResult.rows[0].count);

    res.json({
      success: true,
      data: result.rows,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    console.error('Error fetching eligible children:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to fetch eligible children'
    });
  }
};

module.exports = {
  getAllFosterRequests,
  getMyFosterRequests,
  createFosterRequest,
  updateFosterRequestStatus,
  getEligibleChildren
};