const mongoose = require('mongoose');

const dealSchema = new mongoose.Schema({
  propertyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Property', required: true },
  buyerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  builderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  status: { 
    type: String, 
    enum: ['active', 'finalized', 'rejected', 'withdrawn'],
    default: 'active' 
  },
  currentPrice: Number,
  finalizedPrice: Number,
  messages: [{
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderRole: { type: String, enum: ['buyer', 'builder'] },
    content: String,
    type: { type: String, enum: ['text', 'offer'], default: 'text' },
    offerAmount: Number,
    timestamp: { type: Date, default: Date.now },
    isRead: { type: Boolean, default: false }
  }],
  welcomeHigherBids: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

dealSchema.index({ propertyId: 1, buyerId: 1, builderId: 1, status: 1 });

module.exports = mongoose.model('Deal', dealSchema);
