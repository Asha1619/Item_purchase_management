const pool = require('../config/db');

async function getAllItemTypes(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description, created_at FROM item_types ORDER BY id DESC'
    );
    res.json(rows);
  } catch (err) {
    next(err);
  }
}

async function getItemTypeById(req, res, next) {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, description, created_at FROM item_types WHERE id = ?',
      [req.params.id]
    );
    if (rows.length === 0) return res.status(404).json({ message: 'Item type not found' });
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function createItemType(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const [result] = await pool.query(
      'INSERT INTO item_types (name, description) VALUES (?, ?)',
      [name.trim(), description || null]
    );

    const [rows] = await pool.query('SELECT * FROM item_types WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function updateItemType(req, res, next) {
  try {
    const { name, description } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: 'Name is required' });
    }

    const [result] = await pool.query(
      'UPDATE item_types SET name = ?, description = ? WHERE id = ?',
      [name.trim(), description || null, req.params.id]
    );

    if (result.affectedRows === 0) return res.status(404).json({ message: 'Item type not found' });

    const [rows] = await pool.query('SELECT * FROM item_types WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    next(err);
  }
}

async function deleteItemType(req, res, next) {
  try {
    const [result] = await pool.query('DELETE FROM item_types WHERE id = ?', [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'Item type not found' });
    res.json({ message: 'Item type deleted successfully' });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getAllItemTypes,
  getItemTypeById,
  createItemType,
  updateItemType,
  deleteItemType,
};
