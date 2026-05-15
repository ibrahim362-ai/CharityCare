const pool = require('../../config/database');

// Get all inventory items
exports.getAllInventory = async (req, res, next) => {
  try {
    const { category, level } = req.query;

    let whereConditions = [];
    let queryParams = [];
    let paramCounter = 1;

    if (category) {
      whereConditions.push(`category = $${paramCounter}`);
      queryParams.push(category);
      paramCounter++;
    }

    if (level) {
      whereConditions.push(`daily_level = $${paramCounter}`);
      queryParams.push(level);
      paramCounter++;
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    const result = await pool.query(
      `SELECT 
        i.*,
        u.name as created_by_name
       FROM inventory i
       LEFT JOIN users u ON i.created_by = u.id
       ${whereClause}
       ORDER BY i.item_name ASC`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        items: result.rows
      }
    });
  } catch (error) {
    console.error('Error in getAllInventory:', error);
    next(error);
  }
};

// Get inventory statistics
exports.getInventoryStats = async (req, res, next) => {
  try {
    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_items,
        COUNT(*) FILTER (WHERE daily_level = 'low') as low_daily,
        COUNT(*) FILTER (WHERE daily_qty <= 0) as out_of_stock,
        COUNT(*) FILTER (WHERE daily_qty > 0 AND daily_qty <= min_threshold) as low_stock
      FROM inventory
    `);

    res.json({
      success: true,
      data: stats.rows[0]
    });
  } catch (error) {
    console.error('Error in getInventoryStats:', error);
    next(error);
  }
};

// Get single inventory item
exports.getInventoryById = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      `SELECT 
        i.*,
        u.name as created_by_name
       FROM inventory i
       LEFT JOIN users u ON i.created_by = u.id
       WHERE i.id = $1`,
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Get recent transactions
    const transactions = await pool.query(
      `SELECT 
        t.*,
        u.name as performed_by_name
       FROM inventory_transactions t
       LEFT JOIN users u ON t.performed_by = u.id
       WHERE t.inventory_id = $1
       ORDER BY t.created_at DESC
       LIMIT 10`,
      [id]
    );

    res.json({
      success: true,
      data: {
        item: result.rows[0],
        transactions: transactions.rows
      }
    });
  } catch (error) {
    console.error('Error in getInventoryById:', error);
    next(error);
  }
};

// Create inventory item
exports.createInventory = async (req, res, next) => {
  try {
    const {
      item_name,
      category,
      main_qty,
      main_unit,
      weekly_qty,
      weekly_unit,
      daily_qty,
      daily_unit,
      min_threshold,
      max_threshold
    } = req.body;

    const createdBy = req.user.id;

    // Determine daily level
    let daily_level = 'normal';
    if (daily_qty <= 0) {
      daily_level = 'out';
    } else if (daily_qty <= min_threshold) {
      daily_level = 'low';
    }

    const result = await pool.query(
      `INSERT INTO inventory 
       (item_name, category, main_qty, main_unit, weekly_qty, weekly_unit, 
        daily_qty, daily_unit, daily_level, min_threshold, max_threshold, created_by)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12)
       RETURNING *`,
      [item_name, category, main_qty, main_unit, weekly_qty, weekly_unit,
       daily_qty, daily_unit, daily_level, min_threshold, max_threshold, createdBy]
    );

    res.status(201).json({
      success: true,
      message: 'Inventory item created successfully',
      data: { item: result.rows[0] }
    });
  } catch (error) {
    console.error('Error in createInventory:', error);
    next(error);
  }
};

// Update inventory item
exports.updateInventory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const updates = req.body;

    // Check if item exists
    const existing = await pool.query(
      'SELECT * FROM inventory WHERE id = $1',
      [id]
    );

    if (existing.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    // Build dynamic update query
    const updateFields = [];
    const values = [];
    let paramCounter = 1;

    const allowedFields = [
      'item_name', 'category', 'main_qty', 'main_unit', 
      'weekly_qty', 'weekly_unit', 'daily_qty', 'daily_unit',
      'min_threshold', 'max_threshold'
    ];

    allowedFields.forEach(field => {
      if (updates[field] !== undefined) {
        updateFields.push(`${field} = $${paramCounter}`);
        values.push(updates[field]);
        paramCounter++;
      }
    });

    if (updateFields.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'No fields to update'
      });
    }

    // Update daily_level based on daily_qty
    if (updates.daily_qty !== undefined) {
      const min_threshold = updates.min_threshold || existing.rows[0].min_threshold;
      let daily_level = 'normal';
      if (updates.daily_qty <= 0) {
        daily_level = 'out';
      } else if (updates.daily_qty <= min_threshold) {
        daily_level = 'low';
      }
      updateFields.push(`daily_level = $${paramCounter}`);
      values.push(daily_level);
      paramCounter++;
    }

    updateFields.push(`updated_at = NOW()`);
    values.push(id);

    const result = await pool.query(
      `UPDATE inventory 
       SET ${updateFields.join(', ')} 
       WHERE id = $${paramCounter} 
       RETURNING *`,
      values
    );

    res.json({
      success: true,
      message: 'Inventory item updated successfully',
      data: { item: result.rows[0] }
    });
  } catch (error) {
    console.error('Error in updateInventory:', error);
    next(error);
  }
};

// Delete inventory item
exports.deleteInventory = async (req, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM inventory WHERE id = $1 RETURNING id',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    res.json({
      success: true,
      message: 'Inventory item deleted successfully'
    });
  } catch (error) {
    console.error('Error in deleteInventory:', error);
    next(error);
  }
};

// Add inventory transaction (stock in/out)
exports.addTransaction = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const { transaction_type, quantity, unit, notes } = req.body;
    const performedBy = req.user.id;

    await client.query('BEGIN');

    // Get current inventory
    const inventory = await client.query(
      'SELECT * FROM inventory WHERE id = $1',
      [id]
    );

    if (inventory.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    const item = inventory.rows[0];

    // Calculate new quantity
    let newQty = parseFloat(item.daily_qty);
    if (transaction_type === 'in') {
      newQty += parseFloat(quantity);
    } else if (transaction_type === 'out') {
      newQty -= parseFloat(quantity);
    }

    // Determine new level
    let daily_level = 'normal';
    if (newQty <= 0) {
      daily_level = 'out';
    } else if (newQty <= item.min_threshold) {
      daily_level = 'low';
    }

    // Update inventory
    await client.query(
      `UPDATE inventory 
       SET daily_qty = $1, daily_level = $2, updated_at = NOW()
       WHERE id = $3`,
      [newQty, daily_level, id]
    );

    // Record transaction
    await client.query(
      `INSERT INTO inventory_transactions 
       (inventory_id, transaction_type, quantity, unit, notes, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [id, transaction_type, quantity, unit, notes, performedBy]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Transaction recorded successfully',
      data: {
        new_quantity: newQty,
        level: daily_level
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in addTransaction:', error);
    next(error);
  } finally {
    client.release();
  }
};
