const express = require('express');
const router = express.Router();
const {
  getMyProfile,
  updateMyProfile,
  saveProperty,
  unsaveProperty,
  getSavedProperties
} = require('../controllers/buyer.controller');
const { protect, restrictTo } = require('../middleware/auth.middleware');

router.get('/profile', protect, restrictTo('buyer'), getMyProfile);
router.put('/profile', protect, restrictTo('buyer'), updateMyProfile);
router.post('/save/:propertyId', protect, restrictTo('buyer'), saveProperty);
router.delete('/save/:propertyId', protect, restrictTo('buyer'), unsaveProperty);
router.get('/saved', protect, restrictTo('buyer'), getSavedProperties);

module.exports = router;
