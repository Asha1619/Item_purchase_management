const express = require('express');
const {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
  getStockSummary,
} = require('../controllers/purchaseController');

const router = express.Router();

router.get('/stock/summary', getStockSummary);
router.get('/', getAllPurchases);
router.get('/:id', getPurchaseById);
router.post('/', createPurchase);

module.exports = router;
