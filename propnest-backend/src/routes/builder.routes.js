const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
  getDashboardStats,
  getChartData
} = require('../controllers/builder.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.get('/profile', protect, restrictTo('builder'), getMyProfile);
router.put('/profile', protect, restrictTo('builder'), updateMyProfile);
router.get('/:id/public', getPublicProfile);
router.get('/dashboard/stats', protect, restrictTo('builder'), getDashboardStats);
router.get('/dashboard/chart', protect, restrictTo('builder'), getChartData);

module.exports = router;
