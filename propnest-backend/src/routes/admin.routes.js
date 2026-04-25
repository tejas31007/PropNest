const express = require('express');
const router = express.Router();
const {
  getDashboardStats,
  getPendingProperties,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getAllBuilders,
  suspendBuilder,
  reinstateBuilder,
  getAllBuyers,
  suspendBuyer,
  getFlags,
  resolveFlag,
  removeProperty,
  getAISettings,
  updateAISettings
} = require('../controllers/admin.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.use(protect, restrictTo('admin'));

router.get('/dashboard/stats', getDashboardStats);
router.get('/properties/pending', getPendingProperties);
router.get('/properties', getAllProperties);
router.put('/properties/:id/approve', approveProperty);
router.put('/properties/:id/reject', rejectProperty);
router.delete('/properties/:id', removeProperty);

router.get('/builders', getAllBuilders);
router.put('/builders/:id/suspend', suspendBuilder);
router.put('/builders/:id/reinstate', reinstateBuilder);

router.get('/buyers', getAllBuyers);
router.put('/buyers/:id/suspend', suspendBuyer);

router.get('/flags', getFlags);
router.put('/flags/:id/resolve', resolveFlag);

router.get('/ai-settings', getAISettings);
router.put('/ai-settings', updateAISettings);

module.exports = router;
