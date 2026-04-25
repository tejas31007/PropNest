const express = require('express');
const router = express.Router();
const { 
  registerBuyer, 
  registerBuilder, 
  verifyOTP, 
  login, 
  logout, 
  refreshAuthToken, 
  sendNewOTP,
  getMe
} = require('../controllers/auth.controller');
const { protect } = require('../middleware/auth.middleware');

router.post('/register/buyer', registerBuyer);
router.post('/register/builder', registerBuilder);
router.post('/verify-otp', verifyOTP);
router.post('/login', login);
router.post('/logout', protect, logout);
router.post('/refresh', refreshAuthToken);
router.post('/send-otp', sendNewOTP);
router.get('/me', protect, getMe);

module.exports = router;
