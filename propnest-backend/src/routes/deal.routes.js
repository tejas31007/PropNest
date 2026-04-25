const express = require('express');
const router = express.Router();
const {
  createDeal,
  getMyDealsAsBuyer,
  getMyDealsAsBuilder,
  getDealById,
  finalizeDeal,
  rejectDeal,
  withdrawDeal,
  toggleHigherBids
} = require('../controllers/deal.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.post('/', protect, restrictTo('buyer'), createDeal);
router.get('/buyer', protect, restrictTo('buyer'), getMyDealsAsBuyer);
router.get('/builder', protect, restrictTo('builder'), getMyDealsAsBuilder);
router.get('/:id', protect, getDealById);
router.put('/:id/finalize', protect, restrictTo('builder'), finalizeDeal);
router.put('/:id/reject', protect, restrictTo('builder'), rejectDeal);
router.put('/:id/withdraw', protect, restrictTo('buyer'), withdrawDeal);
router.put('/:id/higher-bids', protect, restrictTo('builder'), toggleHigherBids);

module.exports = router;
