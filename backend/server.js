const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

const itemTypeRoutes = require('./routes/itemTypeRoutes');
const itemRoutes = require('./routes/itemRoutes');
const purchaseRoutes = require('./routes/purchaseRoutes');
const errorHandler = require('./middleware/errorHandler');

dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Simple health check
app.get('/', (req, res) => {
  res.json({ message: 'Item Purchase Management API is running' });
});

// Routes
app.use('/api/item-types', itemTypeRoutes);
app.use('/api/items', itemRoutes);
app.use('/api/purchases', purchaseRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' });
});

// Error handler (must be last)
app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
