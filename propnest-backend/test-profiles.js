const User = require('./src/models/User');
const Buyer = require('./src/models/Buyer');
const mongoose = require('mongoose');
const { generateAccessToken } = require('./src/utils/jwt.utils');
require('dotenv').config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOne({ email: 'buyerdeal@test.com' });
    if (!user) return console.log('Buyer not found');
    
    const token = generateAccessToken(user._id, user.role);
    
    const response = await fetch('http://127.0.0.1:5000/api/buyer/profile', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });
    
    const result = await response.json();
    console.log('Profile Data:', JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error(error);
  } finally {
    process.exit(0);
  }
})();
