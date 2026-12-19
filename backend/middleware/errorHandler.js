function errorHandler(err, req, res, next) {
  console.error(err);

  // Invalid JSON body
  if (err && err.type === 'entity.parse.failed') {
    return res.status(400).json({ message: 'Invalid JSON request body' });
  }

  // MySQL duplicate entry
  if (err && err.code === 'ER_DUP_ENTRY') {
    const msg = String(err.sqlMessage || '');
    if (msg.includes('order_id')) return res.status(409).json({ message: 'Order ID already exists.' });
    if (msg.includes('type_name')) return res.status(409).json({ message: 'Item type name already exists.' });
    return res.status(409).json({ message: 'Duplicate value. This record already exists.' });
  }

  // MySQL foreign key constraint
  if (err && (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED')) {
    return res.status(400).json({ message: 'Cannot delete this record because it is used by other data.' });
  }

  // Bad field / schema mismatch
  if (err && err.code === 'ER_BAD_FIELD_ERROR') {
    return res.status(500).json({ message: 'Database schema mismatch. Please run database/schema.sql.' });
  }

  const status = err.statusCode || 500;
  const message = status === 500 ? 'Internal server error' : (err.message || 'Request failed');
  // For controlled app errors we pass message through; for unknown 500 keep safe.
  if (status !== 500 && err.message) {
    return res.status(status).json({ message: err.message });
  }
  res.status(status).json({ message });
}

module.exports = errorHandler;
