const mongoose = require('mongoose');

const propertySchema = new mongoose.Schema({
  title: { type: String, required: true },
  type: { 
    type: String, 
    required: true,
    enum: ['flat', 'villa', 'bungalow', 'penthouse', 'plot', 'agricultural'] 
  },
  priceType: { type: String, enum: ['buy', 'rent'], required: true },
  price: { type: Number, required: true, min: 0 },
  area: { type: Number, required: true, min: 0 },
  bedrooms: Number,
  bathrooms: Number,
  floor: Number,
  totalFloors: Number,
  age: Number,
  furnishing: { 
    type: String, 
    enum: ['unfurnished', 'semi-furnished', 'fully-furnished'] 
  },
  parking: Boolean,
  facing: String,
  amenities: [String],
  description: { type: String, maxlength: 1000 },
  photos: [{ url: String, publicId: String }],
  videoUrl: String,
  panoramaUrl: String,
  panoramaPublicId: String,
  floorPlanUrl: String,
  location: {
    lat: { type: Number, required: true },
    lng: { type: Number, required: true },
    address: String,
    locality: String,
    city: { type: String, required: true },
    state: String,
    pincode: String
  },
  locationScore: { type: Number, min: 0, max: 10, default: 0 },
  scoreBreakdown: {
    transport: Number,
    schools: Number,
    healthcare: Number,
    markets: Number,
    noise: Number,
    traffic: Number
  },
  status: { 
    type: String, 
    enum: ['pending', 'approved', 'booked', 'rejected'],
    default: 'pending' 
  },
  builderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  aiRecommendation: {
    decision: { type: String, enum: ['approve', 'reject', 'review'] },
    confidence: Number,
    reasons: [String]
  },
  rejectionReason: String,
  welcomeHigherBids: { type: Boolean, default: false },
  bookedPrice: Number,
  views: { type: Number, default: 0 },
  inquiries: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

propertySchema.index({ 'location.city': 1, type: 1, priceType: 1, status: 1, builderId: 1 });
propertySchema.index({ title: 'text', description: 'text' });

module.exports = mongoose.model('Property', propertySchema);
