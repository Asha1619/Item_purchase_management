const pool = require('../config/db');

async function getAllPurchases(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT p.id, p.supplier_name, p.purchase_date, p.notes, p.total_amount, p.created_at,
             COUNT(pi.id) AS item_count
      FROM purchases p
      LEFT JOIN purchase_items pi ON p.id = pi.purchase_id
      GROUP BY p.id
      ORDER BY p.id DESC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getPurchaseById(req, res, next) {
  try {
    const [purchases] = await pool.query('SELECT * FROM purchases WHERE id = ?', [req.params.id]);
    if (purchases.length === 0) return res.status(404).json({ message: 'Purchase not found' });

    const [items] = await pool.query(
      `SELECT pi.id, pi.item_id, pi.quantity, pi.unit_price, pi.line_total,
              i.name AS item_name, i.sku, i.unit
       FROM purchase_items pi
       JOIN items i ON pi.item_id = i.id
       WHERE pi.purchase_id = ?
       ORDER BY pi.id ASC`,
      [req.params.id]
    );

    res.json({ ...purchases[0], items });
  } catch (err) {
    next(err);
  }
}

async function createPurchase(req, res, next) {
  const connection = await pool.getConnection();
  try {
    const { supplier_name, purchase_date, notes, items } = req.body;

    if (!supplier_name || !supplier_name.trim()) {
      connection.release();
      return res.status(400).json({ message: 'Supplier name is required' });
    }
    if (!purchase_date) {
      connection.release();
      return res.status(400).json({ message: 'Purchase date is required' });
    }
    if (!Array.isArray(items) || items.length === 0) {
      connection.release();
      return res.status(400).json({ message: 'At least one purchase item is required' });
    }

    // Basic validation
    for (const line of items) {
      if (!line.item_id) {
        connection.release();
        return res.status(400).json({ message: 'Each line must have an item' });
      }
      const qty = Number(line.quantity);
      const price = Number(line.unit_price);
      if (!qty || qty <= 0) {
        connection.release();
        return res.status(400).json({ message: 'Quantity must be greater than 0' });
      }
      if (Number.isNaN(price) || price < 0) {
        connection.release();
        return res.status(400).json({ message: 'Unit price must be 0 or more' });
      }
    }

    const totalAmount = items.reduce((sum, line) => {
      return sum + Number(line.quantity) * Number(line.unit_price);
    }, 0);

    await connection.beginTransaction();

    const [purchaseResult] = await connection.query(
      `INSERT INTO purchases (supplier_name, purchase_date, notes, total_amount)
       VALUES (?, ?, ?, ?)`,
      [supplier_name.trim(), purchase_date, notes || null, totalAmount]
    );

    const purchaseId = purchaseResult.insertId;

    for (const line of items) {
      const qty = Number(line.quantity);
      const price = Number(line.unit_price);
      const lineTotal = qty * price;

      // Ensure item exists
      const [itemRows] = await connection.query('SELECT id FROM items WHERE id = ?', [line.item_id]);
      if (itemRows.length === 0) {
        throw Object.assign(new Error(`Item not found (ID: ${line.item_id})`), { statusCode: 400 });
      }

      await connection.query(
        `INSERT INTO purchase_items (purchase_id, item_id, quantity, unit_price, line_total)
         VALUES (?, ?, ?, ?, ?)`,
        [purchaseId, line.item_id, qty, price, lineTotal]
      );

      // Update stock
      await connection.query(
        'UPDATE items SET stock_quantity = stock_quantity + ? WHERE id = ?',
        [qty, line.item_id]
      );
    }

    await connection.commit();

    const [created] = await connection.query('SELECT * FROM purchases WHERE id = ?', [purchaseId]);
    const [createdItems] = await connection.query(
      `SELECT pi.*, i.name AS item_name
       FROM purchase_items pi
       JOIN items i ON pi.item_id = i.id
       WHERE pi.purchase_id = ?`,
      [purchaseId]
    );

    res.status(201).json({ ...created[0], items: createdItems });
  } catch (err) {
    try {
      await connection.rollback();
    } catch (_) {
      // ignore rollback error
    }
    next(err);
  } finally {
    connection.release();
  }
}

async function getStockSummary(req, res, next) {
  try {
    const [rows] = await pool.query(`
      SELECT i.id, i.name, i.sku, i.unit, i.price, i.stock_quantity,
             t.name AS type_name
      FROM items i
      LEFT JOIN item_types t ON i.item_type_id = t.id
      ORDER BY i.name ASC
    `);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
  getStockSummary,
};
