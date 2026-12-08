const express = require('express');
const {
  getAllItemTypes,
  getItemTypeById,
  createItemType,
  updateItemType,
  deleteItemType,
} = require('../controllers/itemTypeController');

const router = express.Router();

router.get('/', getAllItemTypes);
router.get('/:id', getItemTypeById);
router.post('/', createItemType);
router.put('/:id', updateItemType);
router.delete('/:id', deleteItemType);

module.exports = router;
