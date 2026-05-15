const pool = require('../../config/database');

// Transfer stock between tiers
exports.transferStock = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const { id } = req.params;
    const { from, to, quantity } = req.body;
    const performedBy = req.user.id;

    // Validate transfer direction
    const validTransfers = [
      { from: 'main', to: 'weekly' },
      { from: 'weekly', to: 'daily' },
      { from: 'main', to: 'daily' }
    ];

    const isValidTransfer = validTransfers.some(
      t => t.from === from && t.to === to
    );

    if (!isValidTransfer) {
      return res.status(400).json({
        success: false,
        message: 'Invalid transfer direction'
      });
    }

    if (!quantity || quantity <= 0) {
      return res.status(400).json({
        success: false,
        message: 'Quantity must be greater than 0'
      });
    }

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

    // Check if sufficient quantity available
    let sourceQty = 0;
    let sourceField = '';
    let targetField = '';
    let sourceUnit = '';

    if (from === 'main') {
      sourceQty = parseFloat(item.main_qty);
      sourceField = 'main_qty';
      sourceUnit = item.main_unit;
    } else if (from === 'weekly') {
      sourceQty = parseFloat(item.weekly_qty);
      sourceField = 'weekly_qty';
      sourceUnit = item.weekly_unit;
    } else if (from === 'daily') {
      sourceQty = parseFloat(item.daily_qty);
      sourceField = 'daily_qty';
      sourceUnit = item.daily_unit;
    }

    if (to === 'weekly') {
      targetField = 'weekly_qty';
    } else if (to === 'daily') {
      targetField = 'daily_qty';
    }

    if (sourceQty < quantity) {
      await client.query('ROLLBACK');
      return res.status(400).json({
        success: false,
        message: `Insufficient quantity. Available: ${sourceQty} ${sourceUnit}`
      });
    }

    // Calculate new quantities
    const newSourceQty = sourceQty - parseFloat(quantity);
    const currentTargetQty = parseFloat(
      to === 'weekly' ? item.weekly_qty :
      to === 'daily' ? item.daily_qty : 0
    );
    const newTargetQty = currentTargetQty + parseFloat(quantity);

    // Determine new daily level if updating daily qty
    let daily_level = item.daily_level;
    if (to === 'daily') {
      if (newTargetQty <= 0) {
        daily_level = 'out';
      } else if (newTargetQty <= item.min_threshold) {
        daily_level = 'low';
      } else {
        daily_level = 'normal';
      }
    }

    // Update inventory
    const updateQuery = `
      UPDATE inventory 
      SET ${sourceField} = $1, 
          ${targetField} = $2,
          ${to === 'daily' ? 'daily_level = $3,' : ''}
          updated_at = NOW()
      WHERE id = $${to === 'daily' ? '4' : '3'}
      RETURNING *
    `;

    const updateParams = to === 'daily' 
      ? [newSourceQty, newTargetQty, daily_level, id]
      : [newSourceQty, newTargetQty, id];

    const result = await client.query(updateQuery, updateParams);

    // Record transaction for source (out)
    await client.query(
      `INSERT INTO inventory_transactions 
       (inventory_id, transaction_type, quantity, unit, notes, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        'out',
        quantity,
        sourceUnit,
        `Transfer from ${from} to ${to}`,
        performedBy
      ]
    );

    // Record transaction for target (in)
    await client.query(
      `INSERT INTO inventory_transactions 
       (inventory_id, transaction_type, quantity, unit, notes, performed_by)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [
        id,
        'in',
        quantity,
        sourceUnit,
        `Transfer from ${from} to ${to}`,
        performedBy
      ]
    );

    await client.query('COMMIT');

    res.json({
      success: true,
      message: 'Stock transferred successfully',
      data: {
        item: result.rows[0],
        transfer: {
          from,
          to,
          quantity,
          sourceQty: newSourceQty,
          targetQty: newTargetQty
        }
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in transferStock:', error);
    next(error);
  } finally {
    client.release();
  }
};

// Get transfer history
exports.getTransferHistory = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { limit = 50 } = req.query;

    const result = await pool.query(
      `SELECT 
        t.*,
        u.name as performed_by_name,
        i.item_name
       FROM inventory_transactions t
       LEFT JOIN users u ON t.performed_by = u.id
       LEFT JOIN inventory i ON t.inventory_id = i.id
       WHERE t.inventory_id = $1
       ORDER BY t.created_at DESC
       LIMIT $2`,
      [id, limit]
    );

    res.json({
      success: true,
      data: {
        transactions: result.rows
      }
    });
  } catch (error) {
    console.error('Error in getTransferHistory:', error);
    next(error);
  }
};

// Get all transfer history (admin)
exports.getAllTransferHistory = async (req, res, next) => {
  try {
    const { page = 1, limit = 50, item_name } = req.query;
    const offset = (page - 1) * limit;

    let whereClause = '';
    let queryParams = [];
    let paramCounter = 1;

    if (item_name) {
      whereClause = `WHERE i.item_name ILIKE $${paramCounter}`;
      queryParams.push(`%${item_name}%`);
      paramCounter++;
    }

    // Get total count
    const countResult = await pool.query(
      `SELECT COUNT(*) FROM inventory_transactions t
       LEFT JOIN inventory i ON t.inventory_id = i.id
       ${whereClause}`,
      queryParams
    );
    const totalItems = parseInt(countResult.rows[0].count);

    // Get transactions
    queryParams.push(limit, offset);
    const result = await pool.query(
      `SELECT 
        t.*,
        u.name as performed_by_name,
        i.item_name,
        i.category
       FROM inventory_transactions t
       LEFT JOIN users u ON t.performed_by = u.id
       LEFT JOIN inventory i ON t.inventory_id = i.id
       ${whereClause}
       ORDER BY t.created_at DESC
       LIMIT $${paramCounter} OFFSET $${paramCounter + 1}`,
      queryParams
    );

    res.json({
      success: true,
      data: {
        transactions: result.rows,
        pagination: {
          currentPage: parseInt(page),
          totalPages: Math.ceil(totalItems / limit),
          totalItems,
          itemsPerPage: parseInt(limit)
        }
      }
    });
  } catch (error) {
    console.error('Error in getAllTransferHistory:', error);
    next(error);
  }
};

// Get transfer statistics
exports.getTransferStatistics = async (req, res, next) => {
  try {
    const { start_date, end_date } = req.query;

    let dateFilter = '';
    const params = [];

    if (start_date && end_date) {
      dateFilter = 'WHERE t.created_at BETWEEN $1 AND $2';
      params.push(start_date, end_date);
    }

    const stats = await pool.query(`
      SELECT 
        COUNT(*) as total_transfers,
        COUNT(*) FILTER (WHERE transaction_type = 'in') as total_in,
        COUNT(*) FILTER (WHERE transaction_type = 'out') as total_out,
        SUM(quantity) FILTER (WHERE transaction_type = 'in') as total_quantity_in,
        SUM(quantity) FILTER (WHERE transaction_type = 'out') as total_quantity_out,
        COUNT(DISTINCT inventory_id) as items_transferred,
        COUNT(DISTINCT performed_by) as users_performed
      FROM inventory_transactions t
      ${dateFilter}
    `, params);

    // Get transfers by item
    const byItem = await pool.query(`
      SELECT 
        i.item_name,
        i.category,
        COUNT(t.id) as transfer_count,
        SUM(t.quantity) as total_quantity
      FROM inventory_transactions t
      JOIN inventory i ON t.inventory_id = i.id
      ${dateFilter}
      GROUP BY i.id, i.item_name, i.category
      ORDER BY transfer_count DESC
      LIMIT 10
    `, params);

    // Get recent transfers
    const recentTransfers = await pool.query(`
      SELECT 
        t.*,
        u.name as performed_by_name,
        i.item_name,
        i.category
      FROM inventory_transactions t
      LEFT JOIN users u ON t.performed_by = u.id
      LEFT JOIN inventory i ON t.inventory_id = i.id
      ${dateFilter}
      ORDER BY t.created_at DESC
      LIMIT 10
    `, params);

    res.json({
      success: true,
      data: {
        overview: stats.rows[0],
        byItem: byItem.rows,
        recentTransfers: recentTransfers.rows
      }
    });
  } catch (error) {
    console.error('Error in getTransferStatistics:', error);
    next(error);
  }
};

// Bulk transfer (transfer multiple items at once)
exports.bulkTransfer = async (req, res, next) => {
  const client = await pool.connect();
  
  try {
    const { transfers } = req.body; // Array of { id, from, to, quantity }
    const performedBy = req.user.id;

    if (!Array.isArray(transfers) || transfers.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Transfers array is required'
      });
    }

    await client.query('BEGIN');

    const results = [];
    const errors = [];

    for (const transfer of transfers) {
      try {
        const { id, from, to, quantity } = transfer;

        // Get current inventory
        const inventory = await client.query(
          'SELECT * FROM inventory WHERE id = $1',
          [id]
        );

        if (inventory.rows.length === 0) {
          errors.push({ id, error: 'Item not found' });
          continue;
        }

        const item = inventory.rows[0];

        // Determine source and target fields
        let sourceField, targetField, sourceQty, sourceUnit;

        if (from === 'main') {
          sourceField = 'main_qty';
          sourceQty = parseFloat(item.main_qty);
          sourceUnit = item.main_unit;
        } else if (from === 'weekly') {
          sourceField = 'weekly_qty';
          sourceQty = parseFloat(item.weekly_qty);
          sourceUnit = item.weekly_unit;
        }

        if (to === 'weekly') {
          targetField = 'weekly_qty';
        } else if (to === 'daily') {
          targetField = 'daily_qty';
        }

        if (sourceQty < quantity) {
          errors.push({ 
            id, 
            item_name: item.item_name,
            error: `Insufficient quantity. Available: ${sourceQty}` 
          });
          continue;
        }

        // Calculate new quantities
        const newSourceQty = sourceQty - parseFloat(quantity);
        const currentTargetQty = parseFloat(
          to === 'weekly' ? item.weekly_qty : item.daily_qty
        );
        const newTargetQty = currentTargetQty + parseFloat(quantity);

        // Update inventory
        await client.query(
          `UPDATE inventory 
           SET ${sourceField} = $1, ${targetField} = $2, updated_at = NOW()
           WHERE id = $3`,
          [newSourceQty, newTargetQty, id]
        );

        // Record transactions
        await client.query(
          `INSERT INTO inventory_transactions 
           (inventory_id, transaction_type, quantity, unit, notes, performed_by)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, 'out', quantity, sourceUnit, `Bulk transfer from ${from} to ${to}`, performedBy]
        );

        await client.query(
          `INSERT INTO inventory_transactions 
           (inventory_id, transaction_type, quantity, unit, notes, performed_by)
           VALUES ($1, $2, $3, $4, $5, $6)`,
          [id, 'in', quantity, sourceUnit, `Bulk transfer from ${from} to ${to}`, performedBy]
        );

        results.push({
          id,
          item_name: item.item_name,
          success: true,
          newSourceQty,
          newTargetQty
        });
      } catch (error) {
        errors.push({ 
          id: transfer.id, 
          error: error.message 
        });
      }
    }

    await client.query('COMMIT');

    res.json({
      success: true,
      message: `Transferred ${results.length} items successfully`,
      data: {
        successful: results,
        failed: errors,
        summary: {
          total: transfers.length,
          successful: results.length,
          failed: errors.length
        }
      }
    });
  } catch (error) {
    await client.query('ROLLBACK');
    console.error('Error in bulkTransfer:', error);
    next(error);
  } finally {
    client.release();
  }
};
