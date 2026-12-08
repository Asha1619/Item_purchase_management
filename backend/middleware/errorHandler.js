function errorHandler(err, req, res, next) {
  console.error(err);

  // MySQL duplicate entry
  if (err && err.code === 'ER_DUP_ENTRY') {
    return res.status(400).json({ message: 'Duplicate value. This record already exists.' });
  }

  // MySQL foreign key constraint
  if (err && (err.code === 'ER_ROW_IS_REFERENCED_2' || err.code === 'ER_ROW_IS_REFERENCED')) {
    return res.status(400).json({ message: 'Cannot delete this record because it is used by other data.' });
  }

  const status = err.statusCode || 500;
  const message = err.message || 'Internal server error';
  res.status(status).json({ message });
}

module.exports = errorHandler;
