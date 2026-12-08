const pool = require('../config/db');

async function getAllItems(req, res, next) {
  try {
    const { item_type_id, search } = req.query;
    let sql = `
      SELECT i.id, i.name, i.sku, i.item_type_id, i.unit, i.price, i.description, i.stock_quantity, i.created_at,
             t.name AS type_name
      FROM items i
      LEFT JOIN item_types t ON i.item_type_id = t.id
      WHERE 1=1
    `;
    const params = [];

    if (item_type_id) {
      sql += ' AND i.item_type_id = ?';
      params.push(item_type_id);
    }
    if (search) {
      sql += ' AND (i.name LIKE ? OR i.sku LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }

    sql += ' ORDER BY i.id DESC';

    const [rows] = await pool.query(sql, params);
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getItemById(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT i.*, t.name AS type_name
       FROM items i
       LEFT JOIN item_types t ON i.item_type_id = t.id
       WHERE i.id = ?`,
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Item not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const { name, sku, item_type_id, unit, price, description, stock_quantity } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' });
    if (!item_type_id) return res.status(400).json({ message: 'Item type is required' });

    const qty = stock_quantity === '' || stock_quantity === undefined || stock_quantity === null
      ? 0
      : Number(stock_quantity);
    if (Number.isNaN(qty) || qty < 0 || !Number.isInteger(qty)) {
      return res.status(400).json({ message: 'Opening stock must be a whole number (0 or more)' });
    }

    const [result] = await pool.query(
      `INSERT INTO items (name, sku, item_type_id, unit, price, description, stock_quantity)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        name.trim(),
        sku || null,
        item_type_id,
        unit || null,
        price === '' || price === undefined ? null : price,
        description || null,
        qty,
      ]
    );

    const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const { name, sku, item_type_id, unit, price, description, stock_quantity } = req.body;

    if (!name || !name.trim()) return res.status(400).json({ message: 'Name is required' });
    if (!item_type_id) return res.status(400).json({ message: 'Item type is required' });

    // Build update dynamically so stock is only changed when the client sends it.
    const fields = ['name = ?', 'sku = ?', 'item_type_id = ?', 'unit = ?', 'price = ?', 'description = ?'];
    const values = [
      name.trim(),
      sku || null,
      item_type_id,
      unit || null,
      price === '' || price === undefined ? null : price,
      description || null,
    ];

    if (stock_quantity !== undefined) {
      const qty = stock_quantity === '' || stock_quantity === null ? 0 : Number(stock_quantity);
      if (Number.isNaN(qty) || qty < 0 || !Number.isInteger(qty)) {
        return res.status(400).json({ message: 'Stock quantity must be a whole number (0 or more)' });
      }
      fields.push('stock_quantity = ?');
      values.push(qty);
    }

    values.push(req.params.id);

    const [result] = await pool.query(
      `UPDATE items SET ${fields.join(', ')} WHERE id = ?`,
      values
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });

    const [rows] = await pool.query('SELECT * FROM items WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM items WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });
    res.json({ message: 'Item deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllItems,
  getItemById,
  createItem,
  updateItem,
  deleteItem,
};
