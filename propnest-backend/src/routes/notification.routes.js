const express = require('express');
const router = express.Router();
const {
  getMyNotifications,
  markAllRead,
  markOneRead,
  createFlag
} = require('../controllers/notification.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.get('/', protect, getMyNotifications);
router.put('/read-all', protect, markAllRead);
router.put('/:id/read', protect, markOneRead);
router.post('/flag', protect, restrictTo('buyer'), createFlag);

module.exports = router;
