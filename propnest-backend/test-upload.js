const User = require('./src/models/User');
const mongoose = require('mongoose');
const { generateAccessToken } = require('./src/utils/jwt.utils');
require('dotenv').config();
const fs = require('fs');

(async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    const user = await User.findOne({ email: 'builder@test.com' });
    const token = generateAccessToken(user._id, user.role);
    
    // Read the real dummy.jpg placed by the user
    const buffer = fs.readFileSync('dummy.jpg');
    
    // Node 18+ FormData
    const formData = new FormData();
    const file = new File([buffer], 'dummy.jpg', { type: 'image/jpeg' });
    formData.append('photos', file);
    
    console.log('Sending upload request to Cloudinary...');
    const response = await fetch('http://127.0.0.1:5000/api/upload/photos', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`
      },
      body: formData
    });
    
    const result = await response.json();
    console.log('Upload Result:', JSON.stringify(result, null, 2));
    
  } catch (error) {
    console.error(error);
  } finally {
    process.exit(0);
  }
})();
