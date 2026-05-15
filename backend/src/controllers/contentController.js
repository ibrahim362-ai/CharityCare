const pool = require('../../config/database');
const fileUploadService = require('../services/fileUploadService');

// Helper function to generate slug
const generateSlug = (title) => {
  return title
    .toLowerCase()
    .replace(/[^\w\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/--+/g, '-')
    .trim();
};

// Get all content
exports.getAllContent = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type, published, search } = req.query;
    const offset = (page - 1) * limit;

    let queryParams = [];
    let whereConditions = [];
    let paramCounter = 1;

    if (type) {
      whereConditions.push(`type = $${paramCounter}`);
      queryParams.push(type);
      paramCounter++;
    }

    if (published !== undefined) {
      whereConditions.push(`published = $${paramCounter}`);
      queryParams.push(published === 'true');
      paramCounter++;
    }

    if (search) {
      whereConditions.push(`(title ILIKE $${paramCounter} OR body ILIKE $${paramCounter})`);
      queryParams.push(`%${search}%`);
      paramCounter++;
    }

    // Non-admin users can only see published content
    if (req.user?.role !== 'admin') {
      whereConditions.push('published = true');
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    const countResult = await pool.query(
      `SELECT COUNT(*) FROM content ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        c.*,
        u.name as author_name
       FROM content c
       LEFT JOIN users u ON c.created_by = u.id
       ${whereClause}
       ORDER BY c.created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        content: result.rows,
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

// Get content by ID or slug
exports.getContentById = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if id is UUID or slug
    const isUUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id);
    const field = isUUID ? 'c.id' : 'c.slug';

    const result = await pool.query(
      `SELECT 
        c.*,
        u.name as author_name
       FROM content c
       LEFT JOIN users u ON c.created_by = u.id
       WHERE ${field} = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    const content = result.rows[0];

    // Check if user can view unpublished content
    if (!content.published && req.user?.role !== 'admin') {
      return res.status(403).json({
        success: false,
        message: 'Access denied'
      });
    }

    res.json({
      success: true,
      data: { content }
    });
  } catch (error) {
    next(error);
  }
};

// Create content
exports.createContent = async (req, res, next) => {
  try {
    const { type, title, body, excerpt, published = false, meta } = req.body;
    const createdBy = req.user.id;

    // Generate slug
    let slug = generateSlug(title);
    
    // Ensure slug is unique
    let slugExists = true;
    let counter = 1;
    let finalSlug = slug;

    while (slugExists) {
      const result = await pool.query(
        'SELECT id FROM content WHERE slug = $1',
        [finalSlug]
      );
      
      if (result.rows.length === 0) {
        slugExists = false;
      } else {
        finalSlug = `${slug}-${counter}`;
        counter++;
      }
    }

    // Handle featured image upload
    let featuredImage = null;
    if (req.file) {
      featuredImage = await fileUploadService.uploadFile(req.file);
    }

    const publishedAt = published ? new Date() : null;

    const result = await pool.query(
      `INSERT INTO content 
       (type, title, slug, body, excerpt, featured_image, meta, created_by, published, published_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10)
       RETURNING *`,
      [type, title, finalSlug, body, excerpt, featuredImage, JSON.stringify(meta || {}), createdBy, published, publishedAt]
    );

    res.status(201).json({
      success: true,
      message: 'Content created successfully',
      data: { content: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Update content
exports.updateContent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if content exists
    const existingContent = await pool.query(
      'SELECT * FROM content WHERE id = $1',
      [id]
    );

    if (existingContent.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    // Handle featured image upload
    if (req.file) {
      updates.featured_image = await fileUploadService.uploadFile(req.file);
    }

    // Update slug if title changed
    if (updates.title && updates.title !== existingContent.rows[0].title) {
      updates.slug = generateSlug(updates.title);
    }

    // Update published_at if publishing
    if (updates.published && !existingContent.rows[0].published) {
      updates.published_at = new Date();
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    Object.keys(updates).forEach(key => {
      if (updates[key] !== undefined) {
        if (key === 'meta') {
          updateFields.push(`${key} = $${paramCounter}`);
          values.push(JSON.stringify(updates[key]));
        } else {
          updateFields.push(`${key} = $${paramCounter}`);
          values.push(updates[key]);
        }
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
      `UPDATE content SET ${updateFields.join(', ')} WHERE id = $${paramCounter} RETURNING *`,
      values
    );

    res.json({
      success: true,
      message: 'Content updated successfully',
      data: { content: result.rows[0] }
    });
  } catch (error) {
    next(error);
  }
};

// Delete content
exports.deleteContent = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM content WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Content not found'
      });
    }

    res.json({
      success: true,
      message: 'Content deleted successfully'
    });
  } catch (error) {
    next(error);
  }
};
