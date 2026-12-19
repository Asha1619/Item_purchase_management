const pool = require('../config/db');

function isValidDateString(value) {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value) && !Number.isNaN(new Date(value).getTime());
}

function toBool(value, fallback = true) {
  if (value === undefined || value === null || value === '') return fallback;
  if (typeof value === 'boolean') return value;
  if (value === 1 || value === '1' || value === 'true') return true;
  if (value === 0 || value === '0' || value === 'false') return false;
  return fallback;
}

function toMoney(value, fieldName) {
  const num = Number(value);
  if (!Number.isFinite(num) || num < 0) {
    const err = new Error(`${fieldName} must be 0 or more`);
    err.statusCode = 400;
    throw err;
  }
  return Math.round(num * 100) / 100;
}

function normalizeItem(row) {
  if (!row) return row;
  const stock = Number(row.stock_available || 0);
  const active = row.active === 0 || row.active === false ? 0 : 1;
  return {
    id: row.id,
    item_code: row.item_code || '',
    name: row.name,
    item_type_id: row.item_type_id,
    type_name: row.type_name,
    purchase_date: row.purchase_date,
    stock_available: stock,
    cost_price: Number(row.cost_price || 0),
    active,
    status: active ? 'Active' : 'Inactive',
    availability: stock > 0 ? 'In Stock' : 'Out of Stock',
    created_at: row.created_at,
    updated_at: row.updated_at,
  };
}

const ITEM_SELECT = `
  SELECT i.id, i.item_code, i.name, i.item_type_id, i.purchase_date, i.stock_available, i.cost_price, i.active,
         i.created_at, i.updated_at, t.type_name
  FROM items i
  JOIN item_types t ON i.item_type_id = t.id
`;

async function getAllItems(req, res, next) {
  try {
    const { item_type_id, search, active } = req.query;
    let sql = `${ITEM_SELECT} WHERE 1 = 1`;
    const params = [];

    if (item_type_id) {
      sql += ' AND i.item_type_id = ?';
      params.push(item_type_id);
    }
    if (search) {
      sql += ' AND (i.name LIKE ? OR i.item_code LIKE ?)';
      params.push(`%${search}%`, `%${search}%`);
    }
    if (active === 'true' || active === '1') {
      sql += ' AND i.active = 1';
    } else if (active === 'false' || active === '0') {
      sql += ' AND i.active = 0';
    }

    sql += ' ORDER BY i.id DESC';
    const [rows] = await pool.query(sql, params);
    res.json(rows.map(normalizeItem));
  } catch (err) {
    next(err);
  }
}

async function getItemById(req, res, next) {
  try {
    const [rows] = await pool.query(`${ITEM_SELECT} WHERE i.id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: 'Item not found' });
    res.json(normalizeItem(rows[0]));
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const itemCode = String(req.body.item_code || '').trim() || null;
    const itemTypeId = req.body.item_type_id;
    const purchaseDate = req.body.purchase_date;
    const stockRaw = req.body.stock_available;
    const costPrice = toMoney(req.body.cost_price ?? 0, 'Cost price');
    const active = toBool(req.body.active, true);

    if (!name) return res.status(400).json({ message: 'Item name is required' });
    if (!itemTypeId) return res.status(400).json({ message: 'Item type is required' });
    if (!purchaseDate || !isValidDateString(String(purchaseDate))) {
      return res.status(400).json({ message: 'Purchase date is required and must be valid (YYYY-MM-DD)' });
    }

    const [typeRows] = await pool.query('SELECT id FROM item_types WHERE id = ?', [itemTypeId]);
    if (typeRows.length === 0) return res.status(400).json({ message: 'Invalid item type' });

    const stock = Number(stockRaw);
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ message: 'Stock available cannot be negative and must be a whole number' });
    }

    const [result] = await pool.query(
      `INSERT INTO items (item_code, name, item_type_id, purchase_date, stock_available, cost_price, active)
       VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [itemCode, name, itemTypeId, purchaseDate, stock, costPrice, active ? 1 : 0]
    );

    const [rows] = await pool.query(`${ITEM_SELECT} WHERE i.id = ?`, [result.insertId]);
    res.status(201).json(normalizeItem(rows[0]));
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const name = String(req.body.name || '').trim();
    const itemCode = String(req.body.item_code || '').trim() || null;
    const itemTypeId = req.body.item_type_id;
    const purchaseDate = req.body.purchase_date;
    const stockRaw = req.body.stock_available;
    const costPrice = toMoney(req.body.cost_price ?? 0, 'Cost price');
    const active = req.body.active;

    if (!name) return res.status(400).json({ message: 'Item name is required' });
    if (!itemTypeId) return res.status(400).json({ message: 'Item type is required' });
    if (!purchaseDate || !isValidDateString(String(purchaseDate))) {
      return res.status(400).json({ message: 'Purchase date is required and must be valid (YYYY-MM-DD)' });
    }

    const [typeRows] = await pool.query('SELECT id FROM item_types WHERE id = ?', [itemTypeId]);
    if (typeRows.length === 0) return res.status(400).json({ message: 'Invalid item type' });

    const stock = Number(stockRaw);
    if (!Number.isInteger(stock) || stock < 0) {
      return res.status(400).json({ message: 'Stock available cannot be negative and must be a whole number' });
    }

    const [result] = await pool.query(
      `UPDATE items
       SET item_code = ?, name = ?, item_type_id = ?, purchase_date = ?, stock_available = ?, cost_price = ?, active = ?
       WHERE id = ?`,
      [itemCode, name, itemTypeId, purchaseDate, stock, costPrice, toBool(active, true) ? 1 : 0, req.params.id]
    );
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Item not found' });

    const [rows] = await pool.query(`${ITEM_SELECT} WHERE i.id = ?`, [req.params.id]);
    res.json(normalizeItem(rows[0]));
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const [used] = await pool.query(
      'SELECT id FROM purchase_items WHERE item_id = ? LIMIT 1',
      [req.params.id]
    );
    if (used.length > 0) {
      return res.status(400).json({
        message: 'Cannot delete item because it is used in purchase history. Mark it Inactive instead.',
      });
    }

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
