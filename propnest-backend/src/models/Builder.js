const mongoose = require('mongoose');

const builderSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  companyName: { type: String, required: true },
  companyLogo: { type: String, default: '' },
  about: { type: String, maxlength: 500 },
  tagline: { type: String, maxlength: 80 },
  city: String,
  state: String,
  yearsInBusiness: { type: Number, min: 0, max: 100 },
  gstNumber: String,
  reraNumber: String,
  website: String,
  operatingCities: [String],
  specializations: [{ 
    type: String, 
    enum: ['Residential', 'Commercial', 'Agricultural', 'Luxury', 'Affordable Housing'] 
  }],
  achievements: [String],
  documents: {
    aadhaar: { url: String, publicId: String, verified: { type: Boolean, default: false } },
    license: { url: String, publicId: String, verified: { type: Boolean, default: false } },
    companyReg: { url: String, publicId: String, verified: { type: Boolean, default: false } }
  },
  verificationStatus: { 
    type: String, 
    enum: ['pending', 'approved', 'suspended'], 
    default: 'pending' 
  },
  rating: { type: Number, default: 0, min: 0, max: 5 },
  totalDeals: { type: Number, default: 0 }
});

module.exports = mongoose.model('Builder', builderSchema);
