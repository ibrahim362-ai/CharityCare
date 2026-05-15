const pool = require('../../config/database');
const fileUploadService = require('../services/fileUploadService');

// Get all children (with pagination and filters)
exports.getAllChildren = async (req, res, next) => {
  try {
    const { 
      page = 1, 
      limit = 10, 
      status, 
      gender,
      minAge,
      maxAge,
      search 
    } = req.query;

    const offset = (page - 1) * limit;
    let queryParams = [];
    let whereConditions = [];
    let paramCounter = 1;

    // Build dynamic WHERE clause
    if (status) {
      whereConditions.push(`c.status = $${paramCounter}`);
      queryParams.push(status);
      paramCounter++;
    }

    if (gender) {
      whereConditions.push(`c.gender = $${paramCounter}`);
      queryParams.push(gender);
      paramCounter++;
    }

    if (search) {
      whereConditions.push(`c.name ILIKE $${paramCounter}`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    if (minAge || maxAge) {
      const today = new Date();
      if (maxAge) {
        const minDate = new Date(today.getFullYear() - maxAge, today.getMonth(), today.getDate());
        whereConditions.push(`c.dob >= $${paramCounter}`);
        queryParams.push(minDate.toISOString().split('T')[0]);
        paramCounter++;
      }
      if (minAge) {
        const maxDate = new Date(today.getFullYear() - minAge, today.getMonth(), today.getDate());
        whereConditions.push(`c.dob <= $${paramCounter}`);
        queryParams.push(maxDate.toISOString().split('T')[0]);
        paramCounter++;
      }
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM children c ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get children
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        c.*,
        u.name as created_by_name,
        EXTRACT(YEAR FROM AGE(c.dob)) as age
       FROM children c
       LEFT JOIN users u ON c.created_by = u.id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        children: result.rows,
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

// Get single child
exports.getChildById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        c.*,
        u.name as created_by_name,
        EXTRACT(YEAR FROM AGE(c.dob)) as age
       FROM children c
       LEFT JOIN users u ON c.created_by = u.id
       WHERE c.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    res.json({
      success: true,
      data: { child: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Create new child
exports.createChild = async (req, res, next) => {
  try {
    const {
      name,
      dob,
      gender,
      health_status,
      education_status,
      background_story,
      special_needs
    } = req.body;

    const createdBy = req.user.id;

    // Handle file upload if present
    let profilePhoto = null;
    if (req.file) {
      profilePhoto = await fileUploadService.uploadFile(req.file);
    }

    const result = await pool.query(
      `INSERT INTO children 
       (name, dob, gender, health_status, education_status, background_story, special_needs, profile_photo, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING *`,
      [name, dob, gender, health_status, education_status, background_story, special_needs, profilePhoto, createdBy]
    );

    res.status(201).json({
      success: true,
      message: 'Child profile created successfully',
      data: { child: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Update child
exports.updateChild = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if child exists
    const existingChild = await pool.query(
      'SELECT * FROM children WHERE id = $1',
      [id]
    );

    if (existingChild.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    // Handle file upload if present
    if (req.file) {
      updates.profile_photo = await fileUploadService.uploadFile(req.file);
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        updateFields.push(`${key} = $${paramCounter}`);
        values.push(updates[key]);
        paramCounter++;
      }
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
      `UPDATE children SET ${updateFields.join(', ')} WHERE id = $${paramCounter} RETURNING *`,
      values
    );

    res.json({
      success: true,
      message: 'Child profile updated successfully',
      data: { child: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Delete child
exports.deleteChild = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM children WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    res.json({
      success: true,
      message: 'Child profile deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};

// Add progress note
exports.addProgressNote = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { note, category } = req.body;

    const progressNote = {
      id: require('uuid').v4(),
      note,
      category,
      added_by: req.user.id,
      added_by_name: req.user.name,
      created_at: new Date().toISOString()
    };

    const result = await pool.query(
      `UPDATE children 
       SET progress_notes = progress_notes || $1::jsonb,
           updated_at = NOW()
       WHERE id = $2
       RETURNING *`,
      [JSON.stringify(progressNote), id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Child not found'
      });
    }

    res.json({
      success: true,
      message: 'Progress note added successfully',
      data: { child: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Get child statistics
exports.getChildStatistics = async (req, res, next) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_children,
        COUNT(*) FILTER (WHERE status = 'active') as active_children,
        COUNT(*) FILTER (WHERE status = 'adopted') as adopted_children,
        COUNT(*) FILTER (WHERE status = 'fostered') as fostered_children,
        COUNT(*) FILTER (WHERE gender = 'male') as male_children,
        COUNT(*) FILTER (WHERE gender = 'female') as female_children
      FROM children
    `);

    res.json({
      success: true,
      data: { statistics: stats.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};
