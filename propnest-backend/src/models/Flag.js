const mongoose = require('mongoose');

const flagSchema = new mongoose.Schema({
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property' },
  builderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  flaggedBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  flagType: { type: String, enum: ['property', 'builder'] },
  reason: { type: String, required: true },
  details: String,
  severity: { type: String, enum: ['urgent', 'medium'], default: 'medium' },
  status: { type: String, enum: ['open', 'resolved'], default: 'open' },
  previousFlags: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Flag', flagSchema);
