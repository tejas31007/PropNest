const mongoose = require('mongoose');

const pricingLogSchema = new mongoose.Schema({
  builderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  propertyType: String,
  city: String,
  locality: String,
  area: Number,
  bedrooms: Number,
  furnishing: String,
  amenities: [String],
  suggestedRange: {
    conservative: Number,
    marketRate: Number,
    premium: Number
  },
  reasoning: [String],
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('PricingLog', pricingLogSchema);
