const mongoose = require('mongoose');
const User = require('./src/models/User');
const Buyer = require('./src/models/Buyer');
require('dotenv').config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Check if user already exists
    const existing = await User.findOne({ email: 'buyer@test.com' });
    if (existing) {
      console.log('Test user already exists!');
      console.log('Email: buyer@test.com');
      console.log('Password: Test@1234');
      process.exit(0);
    }

    // Create test buyer user
    const user = new User({
      name: 'Test Buyer',
      email: 'buyer@test.com',
      phone: '9999999999',
      password: 'Test@1234',
      role: 'buyer',
      isVerified: true  // Skip OTP verification
    });
    await user.save();

    const buyer = new Buyer({ userId: user._id });
    await buyer.save();

    console.log('✅ Test user created successfully!');
    console.log('Email: buyer@test.com');
    console.log('Password: Test@1234');
    console.log('Role: buyer');
  } catch (error) {
    console.error('Error:', error.message);
  } finally {
    process.exit(0);
  }
})();
