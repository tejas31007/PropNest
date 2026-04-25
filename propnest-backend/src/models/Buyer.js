const mongoose = require('mongoose');

const buyerSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  preferences: {
    lookingTo: { type: String, enum: ['buy', 'rent', 'both'] },
    propertyTypes: [String],
    budgetMin: Number,
    budgetMax: Number,
    cities: [String]
  },
  savedProperties: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Property' }]
});

module.exports = mongoose.model('Buyer', buyerSchema);
