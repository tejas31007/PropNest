const mongoose = require('mongoose');

const settingSchema = new mongoose.Schema({
  listingReviewerEnabled: { type: Boolean, default: true },
  autoApproveThreshold: { type: Number, default: 90 },
  pricingEngineEnabled: { type: Boolean, default: true },
  locationScorerEnabled: { type: Boolean, default: true }
});

module.exports = mongoose.model('Setting', settingSchema);
