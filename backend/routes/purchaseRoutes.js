const express = require('express');
const {
  getAllPurchases,
  getPurchaseById,
  createPurchase,
  updatePurchase,
} = require('../controllers/purchaseController');

const router = express.Router();

router.get('/', getAllPurchases);
router.get('/:id', getPurchaseById);
router.post('/', createPurchase);
router.put('/:id', updatePurchase);
// No DELETE route: purchases are historical transactions and must not be deleted.

module.exports = router;
