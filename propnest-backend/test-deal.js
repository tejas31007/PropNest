const User = require('./src/models/User');
const Buyer = require('./src/models/Buyer');
const Property = require('./src/models/Property');
const mongoose = require('mongoose');
const { generateAccessToken } = require('./src/utils/jwt.utils');
require('dotenv').config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    // Create buyer
    await User.deleteMany({ email: 'buyerdeal@test.com' });
    const user = new User({
      name: 'Deal Buyer',
      email: 'buyerdeal@test.com',
      phone: '9876543222',
      password: 'password123',
      role: 'buyer',
      isVerified: true
    });
    await user.save();
    
    const buyer = new Buyer({ userId: user._id });
    await buyer.save();
    
    // Find property
    const property = await Property.findOne({ title: 'Luxury Villa Test' });
    if (!property) {
      console.log('Test property not found');
      return process.exit(1);
    }
    
    const token = generateAccessToken(user._id, user.role);
    
    const response = await fetch('http://127.0.0.1:5000/api/deals', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({ propertyId: property._id })
    });
    
    const result = await response.json();
    console.log('Deal Creation Result:', JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error(error);
  } finally {
    process.exit(0);
  }
})();
