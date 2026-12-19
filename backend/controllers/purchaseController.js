const pool = require('../config/db');

function isValidDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

function makeHttpError(message, statusCode = 400) {
  return Object.assign(new Error(message), { statusCode });
}

function normalizeOrderId(value) {
  const orderId = String(value || '').trim();
  if (!orderId) throw makeHttpError('Order ID is required', 400);
  return orderId;
}

function normalizePurchaseItems(items) {
  if (!Array.isArray(items) || items.length === 0) {
    throw makeHttpError('Purchase must contain at least one item', 400);
  }

  const lines = [];
  const seen = new Set();

  for (const line of items) {
    const itemId = Number(line.item_id);
    const quantity = Number(line.quantity);

    if (!Number.isInteger(itemId) || itemId <= 0) {
      throw makeHttpError('Each item must be valid', 400);
    }
    if (!Number.isInteger(quantity) || quantity <= 0) {
      throw makeHttpError('Quantity must be greater than zero', 400);
    }
    if (seen.has(itemId)) {
      throw makeHttpError('Duplicate item in the same order is not allowed. Combine quantities into one line.', 400);
    }

    seen.add(itemId);
    lines.push({ item_id: itemId, quantity });
  }

  return lines;
}

async function getPurchaseItems(connection, purchaseId) {
  const [rows] = await connection.query(
    `SELECT pi.id, pi.item_id, pi.quantity,
            i.name AS item_name, i.stock_available AS current_stock, i.active,
            t.type_name
     FROM purchase_items pi
     JOIN items i ON pi.item_id = i.id
     JOIN item_types t ON i.item_type_id = t.id
     WHERE pi.purchase_id = ?
     ORDER BY pi.id ASC`,
    [purchaseId]
  );
  return rows;
}

async function getAllPurchases(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.order_id, p.purchase_date, p.created_at, p.updated_at
      FROM purchases p
      ORDER BY p.id DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getPurchaseById(req, res, next) {
  try {
    const [purchases] = await pool.query(
      `SELECT id, order_id, purchase_date, created_at, updated_at
       FROM purchases WHERE id = ?`,
      [req.params.id]
    );
    if (purchases.length === 0) return res.status(404).json({ message: 'Purchase not found' });

    const items = await getPurchaseItems(pool, req.params.id);
    res.json({ ...purchases[0], items });
  } catch (err) {
    next(err);
  }
}

async function createPurchase(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const orderId = normalizeOrderId(req.body.order_id);
    const purchaseDate = req.body.purchase_date;

    if (!purchaseDate || !isValidDateString(String(purchaseDate))) {
      throw makeHttpError('Purchase date is required and must be valid (YYYY-MM-DD)', 400);
    }

    const lines = normalizePurchaseItems(req.body.items);

    await connection.beginTransaction();

    const [existingOrder] = await connection.query(
      'SELECT id FROM purchases WHERE order_id = ? FOR UPDATE',
      [orderId]
    );
    if (existingOrder.length > 0) throw makeHttpError('Order ID already exists', 409);

    const lockedItems = new Map();
    for (const line of lines) {
      const [rows] = await connection.query(
        'SELECT id, name, active, stock_available FROM items WHERE id = ? FOR UPDATE',
        [line.item_id]
      );
      if (rows.length === 0) throw makeHttpError(`Item not found (ID: ${line.item_id})`, 404);

      const item = rows[0];
      if (!item.active) throw makeHttpError(`Item is inactive and cannot be purchased: ${item.name}`, 400);
      if (line.quantity > Number(item.stock_available)) {
        throw makeHttpError(
          `Insufficient stock for ${item.name}. Available: ${item.stock_available}, requested: ${line.quantity}`,
          400
        );
      }
      lockedItems.set(line.item_id, item);
    }

    const [purchaseResult] = await connection.query(
      'INSERT INTO purchases (order_id, purchase_date) VALUES (?, ?)',
      [orderId, purchaseDate]
    );
    const purchaseId = purchaseResult.insertId;

    for (const line of lines) {
      await connection.query(
        'INSERT INTO purchase_items (purchase_id, item_id, quantity) VALUES (?, ?, ?)',
        [purchaseId, line.item_id, line.quantity]
      );

      const [updateResult] = await connection.query(
        `UPDATE items
         SET stock_available = stock_available - ?
         WHERE id = ? AND stock_available >= ?`,
        [line.quantity, line.item_id, line.quantity]
      );
      if (updateResult.affectedRows === 0) {
        const item = lockedItems.get(line.item_id);
        throw makeHttpError(`Insufficient stock for ${item?.name || 'selected item'}`, 400);
      }
    }

    await connection.commit();

    const [createdRows] = await connection.query(
      'SELECT id, order_id, purchase_date, created_at, updated_at FROM purchases WHERE id = ?',
      [purchaseId]
    );
    const items = await getPurchaseItems(connection, purchaseId);
    res.status(201).json({ ...createdRows[0], items });
  } catch (err) {
    try { await connection.rollback(); } catch (_) { /* ignore */ }
    next(err);
  } finally {
    connection.release();
  }
}

async function updatePurchase(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const purchaseId = Number(req.params.id);
    if (!Number.isInteger(purchaseId) || purchaseId <= 0) {
      throw makeHttpError('Invalid purchase ID', 400);
    }

    const orderId = normalizeOrderId(req.body.order_id);
    const purchaseDate = req.body.purchase_date;

    if (!purchaseDate || !isValidDateString(String(purchaseDate))) {
      throw makeHttpError('Purchase date is required and must be valid (YYYY-MM-DD)', 400);
    }

    const newLines = normalizePurchaseItems(req.body.items);

    await connection.beginTransaction();

    const [purchaseRows] = await connection.query(
      'SELECT id, order_id FROM purchases WHERE id = ? FOR UPDATE',
      [purchaseId]
    );
    if (purchaseRows.length === 0) throw makeHttpError('Purchase not found', 404);
    const existing = purchaseRows[0];

    if (orderId !== existing.order_id) {
      const [duplicate] = await connection.query(
        'SELECT id FROM purchases WHERE order_id = ? AND id <> ? FOR UPDATE',
        [orderId, purchaseId]
      );
      if (duplicate.length > 0) throw makeHttpError('Order ID already exists', 409);
    }

    const [oldLines] = await connection.query(
      'SELECT item_id, quantity FROM purchase_items WHERE purchase_id = ? FOR UPDATE',
      [purchaseId]
    );

    const oldMap = new Map();
    for (const row of oldLines) {
      const itemId = Number(row.item_id);
      oldMap.set(itemId, (oldMap.get(itemId) || 0) + Number(row.quantity));
    }
    const newMap = new Map(newLines.map((line) => [line.item_id, line.quantity]));

    const allItemIds = Array.from(new Set([...oldMap.keys(), ...newMap.keys()]));
    const itemRows = new Map();
    for (const itemId of allItemIds) {
      const [rows] = await connection.query(
        'SELECT id, name, active, stock_available FROM items WHERE id = ? FOR UPDATE',
        [itemId]
      );
      if (rows.length === 0) throw makeHttpError(`Item not found (ID: ${itemId})`, 404);
      itemRows.set(itemId, rows[0]);
    }

    // Adjust stock by the difference between old and new quantity.
    for (const itemId of allItemIds) {
      const oldQty = oldMap.get(itemId) || 0;
      const newQty = newMap.get(itemId) || 0;
      const diff = newQty - oldQty;
      const item = itemRows.get(itemId);

      // Inactive items may stay in a historical order only if their quantity is not increased.
      if (!item.active && diff > 0) {
        throw makeHttpError(`Item is inactive and cannot be purchased: ${item.name}`, 400);
      }

      if (diff > 0) {
        const available = Number(item.stock_available);
        if (diff > available) {
          throw makeHttpError(
            `Insufficient stock for ${item.name}. Available: ${available}, additional required: ${diff}`,
            400
          );
        }
        const [result] = await connection.query(
          'UPDATE items SET stock_available = stock_available - ? WHERE id = ? AND stock_available >= ?',
          [diff, itemId, diff]
        );
        if (result.affectedRows === 0) throw makeHttpError(`Insufficient stock for ${item.name}`, 400);
      } else if (diff < 0) {
        await connection.query(
          'UPDATE items SET stock_available = stock_available + ? WHERE id = ?',
          [Math.abs(diff), itemId]
        );
      }
    }

    await connection.query('DELETE FROM purchase_items WHERE purchase_id = ?', [purchaseId]);
    for (const line of newLines) {
      await connection.query(
        'INSERT INTO purchase_items (purchase_id, item_id, quantity) VALUES (?, ?, ?)',
        [purchaseId, line.item_id, line.quantity]
      );
    }

    await connection.query(
      'UPDATE purchases SET order_id = ?, purchase_date = ? WHERE id = ?',
      [orderId, purchaseDate, purchaseId]
    );

    await connection.commit();

    const [updatedRows] = await connection.query(
      'SELECT id, order_id, purchase_date, created_at, updated_at FROM purchases WHERE id = ?',
      [purchaseId]
    );
    const items = await getPurchaseItems(connection, purchaseId);
    res.json({ ...updatedRows[0], items });
  } catch (err) {
    try { await connection.rollback(); } catch (_) { /* ignore */ }
    next(err);
  } finally {
    connection.release();
  }
}

module.exports = {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
  updatePurchase,
};
