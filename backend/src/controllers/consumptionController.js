const pool = require('../../config/database');

// Record consumption
exports.recordConsumption = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const {
      inventory_id,
      quantity,
      consumed_by,
      purpose,
      notes,
      consumption_date
    } = req.body;

    const recordedBy = req.user.id;

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

    await client.query('BEGIN');

    // Get inventory item
    const inventory = await client.query(
      'SELECT * FROM inventory WHERE id = $1',
      [inventory_id]
    );

    if (inventory.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Inventory item not found'
      });
    }

    const item = inventory.rows[0];

    // Check if sufficient quantity in daily store
    if (parseFloat(item.daily_qty) < parseFloat(quantity)) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Insufficient quantity in daily store. Available: ${item.daily_qty} ${item.daily_unit}`
      });
    }

    // Record consumption
    const consumptionResult = await client.query(
      `INSERT INTO consumption 
       (inventory_id, quantity, unit, consumed_by, purpose, notes, recorded_by, consumption_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING *`,
      [inventory_id, quantity, item.daily_unit, consumed_by, purpose, notes, recordedBy, consumption_date || new Date()]
    );

    // Update daily quantity
    const newDailyQty = parseFloat(item.daily_qty) - parseFloat(quantity);
    
    // Determine new level
    let daily_level = 'normal';
    if (newDailyQty <= 0) {
      daily_level = 'out';
    } else if (newDailyQty <= item.min_threshold) {
      daily_level = 'low';
    }

    await client.query(
      `UPDATE inventory 
       SET daily_qty = $1, daily_level = $2, updated_at = NOW()
       WHERE id = $3`,
      [newDailyQty, daily_level, inventory_id]
    );

    // Record transaction
    await client.query(
      `INSERT INTO inventory_transactions 
       (inventory_id, transaction_type, quantity, unit, notes, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [inventory_id, 'out', quantity, item.daily_unit, `Consumption: ${purpose || 'Daily usage'}`, recordedBy]
    );

    await client.query('COMMIT');

    res.status(201).json({
      success: true,
      message: 'Consumption recorded successfully',
      data: {
        consumption: consumptionResult.rows[0],
        newDailyQty,
        daily_level
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in recordConsumption:', error);
    next(error);
  } finally {
    client.release();
  }
};

// Get all consumption records
exports.getAllConsumption = async (req, res, next) => {
  try {
    const {
      page = 1,
      limit = 50,
      start_date,
      end_date,
      inventory_id,
      category
    } = req.query;

    const offset = (page - 1) * limit;
    let whereConditions = [];
    let queryParams = [];
    let paramCounter = 1;

    if (start_date) {
      whereConditions.push(`c.consumption_date >= $${paramCounter}`);
      queryParams.push(start_date);
      paramCounter++;
    }

    if (end_date) {
      whereConditions.push(`c.consumption_date <= $${paramCounter}`);
      queryParams.push(end_date);
      paramCounter++;
    }

    if (inventory_id) {
      whereConditions.push(`c.inventory_id = $${paramCounter}`);
      queryParams.push(inventory_id);
      paramCounter++;
    }

    if (category) {
      whereConditions.push(`i.category = $${paramCounter}`);
      queryParams.push(category);
      paramCounter++;
    }

    const whereClause = whereConditions.length > 0 
      ? `WHERE ${whereConditions.join(' AND ')}` 
      : '';

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM consumption c
       LEFT JOIN inventory i ON c.inventory_id = i.id
       ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get consumption records
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        c.*,
        i.item_name,
        i.category,
        u.name as recorded_by_name
       FROM consumption c
       LEFT JOIN inventory i ON c.inventory_id = i.id
       LEFT JOIN users u ON c.recorded_by = u.id
       ${whereClause}
       ORDER BY c.consumption_date DESC, c.created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        consumption: result.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error in getAllConsumption:', error);
    next(error);
  }
};

// Get consumption statistics
exports.getConsumptionStatistics = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;

    let dateFilter = '';
    const params = [];

    if (start_date && end_date) {
      dateFilter = 'WHERE c.consumption_date BETWEEN $1 AND $2';
      params.push(start_date, end_date);
    } else {
      // Default to today
      dateFilter = 'WHERE c.consumption_date = CURRENT_DATE';
    }

    // Overall statistics
    const stats = await pool.query(`
      SELECT 
        COUNT(DISTINCT c.inventory_id) as daily_store_items,
        COUNT(*) FILTER (WHERE i.daily_level = 'low') as low_stock,
        COUNT(DISTINCT c.id) as records_today
      FROM inventory i
      LEFT JOIN consumption c ON i.id = c.inventory_id AND c.consumption_date = CURRENT_DATE
    `);

    // Consumption by category
    const byCategory = await pool.query(`
      SELECT 
        i.category,
        COUNT(c.id) as consumption_count,
        SUM(c.quantity) as total_quantity
      FROM consumption c
      JOIN inventory i ON c.inventory_id = i.id
      ${dateFilter}
      GROUP BY i.category
      ORDER BY total_quantity DESC
    `, params);

    // Daily store stock levels
    const stockLevels = await pool.query(`
      SELECT 
        i.item_name,
        i.category,
        i.daily_qty,
        i.daily_unit,
        i.min_threshold,
        i.daily_level
      FROM inventory i
      WHERE i.daily_qty > 0
      ORDER BY i.daily_qty ASC
    `);

    res.json({
      success: true,
      data: {
        daily_store_items: parseInt(stats.rows[0]?.daily_store_items || 0),
        low_stock: parseInt(stats.rows[0]?.low_stock || 0),
        records_today: parseInt(stats.rows[0]?.records_today || 0),
        byCategory: byCategory.rows,
        stockLevels: stockLevels.rows
      }
    });
  } catch (error) {
    console.error('Error in getConsumptionStatistics:', error);
    next(error);
  }
};

// Get today's consumption
exports.getTodayConsumption = async (req, res, next) => {
  try {
    const result = await pool.query(
      `SELECT 
        c.*,
        i.item_name,
        i.category,
        u.name as recorded_by_name
       FROM consumption c
       LEFT JOIN inventory i ON c.inventory_id = i.id
       LEFT JOIN users u ON c.recorded_by = u.id
       WHERE c.consumption_date = CURRENT_DATE
       ORDER BY c.created_at DESC`
    );

    res.json({
      success: true,
      data: {
        consumption: result.rows
      }
    });
  } catch (error) {
    console.error('Error in getTodayConsumption:', error);
    next(error);
  }
};

// Get consumption by item
exports.getConsumptionByItem = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { start_date, end_date, limit = 50 } = req.query;

    let dateFilter = '';
    const params = [id];
    let paramCounter = 2;

    if (start_date && end_date) {
      dateFilter = 'AND c.consumption_date BETWEEN $2 AND $3';
      params.push(start_date, end_date);
      paramCounter = 4;
    }

    const result = await pool.query(
      `SELECT 
        c.*,
        i.item_name,
        i.category,
        u.name as recorded_by_name
       FROM consumption c
       LEFT JOIN inventory i ON c.inventory_id = i.id
       LEFT JOIN users u ON c.recorded_by = u.id
       WHERE c.inventory_id = $1 ${dateFilter}
       ORDER BY c.consumption_date DESC, c.created_at DESC
       LIMIT $${paramCounter}`,
      [...params, limit]
    );

    // Get total consumed
    const totalResult = await pool.query(
      `SELECT 
        SUM(quantity) as total_consumed,
        COUNT(*) as consumption_count
       FROM consumption
       WHERE inventory_id = $1 ${dateFilter}`,
      params.slice(0, paramCounter - 1)
    );

    res.json({
      success: true,
      data: {
        consumption: result.rows,
        summary: {
          total_consumed: parseFloat(totalResult.rows[0].total_consumed || 0),
          consumption_count: parseInt(totalResult.rows[0].consumption_count || 0)
        }
      }
    });
  } catch (error) {
    console.error('Error in getConsumptionByItem:', error);
    next(error);
  }
};

// Delete consumption record
exports.deleteConsumption = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;

    await client.query('BEGIN');

    // Get consumption record
    const consumption = await client.query(
      'SELECT * FROM consumption WHERE id = $1',
      [id]
    );

    if (consumption.rows.length === 0) {
      await client.query('ROLLBACK');
      return res.status(404).json({
        success: false,
        message: 'Consumption record not found'
      });
    }

    const record = consumption.rows[0];

    // Get inventory item
    const inventory = await client.query(
      'SELECT * FROM inventory WHERE id = $1',
      [record.inventory_id]
    );

    if (inventory.rows.length > 0) {
      const item = inventory.rows[0];
      
      // Restore quantity
      const newDailyQty = parseFloat(item.daily_qty) + parseFloat(record.quantity);
      
      // Determine new level
      let daily_level = 'normal';
      if (newDailyQty <= 0) {
        daily_level = 'out';
      } else if (newDailyQty <= item.min_threshold) {
        daily_level = 'low';
      }

      await client.query(
        `UPDATE inventory 
         SET daily_qty = $1, daily_level = $2, updated_at = NOW()
         WHERE id = $3`,
        [newDailyQty, daily_level, record.inventory_id]
      );
    }

    // Delete consumption record
    await client.query('DELETE FROM consumption WHERE id = $1', [id]);

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Consumption record deleted and quantity restored'
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in deleteConsumption:', error);
    next(error);
  } finally {
    client.release();
  }
};
