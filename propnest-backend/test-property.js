const User = require('./src/models/User');
const Builder = require('./src/models/Builder');
const mongoose = require('mongoose');
const { generateAccessToken } = require('./src/utils/jwt.utils');
require('dotenv').config();

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    
    await User.deleteMany({ email: 'builder@test.com' });
    
    const user = new User({
      name: 'Test Builder',
      email: 'builder@test.com',
      phone: '9876543211',
      password: 'password123',
      role: 'builder',
      isVerified: true
    });
    await user.save();
    
    const builder = new Builder({
      userId: user._id,
      companyName: 'Test Constructions',
      verificationStatus: 'approved'
    });
    await builder.save();
    
    const token = generateAccessToken(user._id, user.role);
    
    const response = await fetch('http://localhost:5000/api/properties', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify({
        title: 'Luxury Villa Test',
        type: 'villa',
        priceType: 'buy',
        price: 15000000,
        area: 3500,
        bedrooms: 4,
        bathrooms: 4,
        location: {
          lat: 18.5204,
          lng: 73.8567,
          city: 'Pune'
        },
        photos: [{ url: 'http://example.com/photo.jpg', publicId: 'test_id' }]
      })
    });
    
    const result = await response.json();
    console.log(JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error(error);
  } finally {
    process.exit(0);
  }
})();
