const Buyer = require('../models/Buyer');
const User = require('../models/User');
const { validateIndianPhone } = require('../utils/phone.utils');

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -otp -otpExpiry');
    const buyer = await Buyer.findOne({ userId: req.user.userId }).populate('savedProperties');
    
    if (!user || !buyer) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    res.json({
      success: true,
      profile: {
        ...user.toObject(),
        ...buyer.toObject()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const { name, phone, preferences } = req.body;
    
    const user = await User.findById(req.user.userId);
    if (name) user.name = name;
    if (phone && phone !== user.phone) {
      validateIndianPhone(phone);
      user.phone = phone;
      user.isVerified = false; 
    }
    await user.save();

    const buyer = await Buyer.findOne({ userId: req.user.userId });
    if (buyer && preferences) {
      buyer.preferences = { ...buyer.preferences, ...preferences };
      await buyer.save();
    }

    res.json({
      success: true,
      profile: {
        ...user.toObject(),
        ...buyer.toObject()
      }
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

const saveProperty = async (req, res) => {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.userId });
    if (!buyer) return res.status(404).json({ success: false, message: 'Buyer profile not found' });

    const propertyId = req.params.propertyId;
    if (!buyer.savedProperties.includes(propertyId)) {
      buyer.savedProperties.push(propertyId);
      await buyer.save();
    }

    res.json({ success: true, message: 'Saved' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const unsaveProperty = async (req, res) => {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.userId });
    if (!buyer) return res.status(404).json({ success: false, message: 'Buyer profile not found' });

    buyer.savedProperties = buyer.savedProperties.filter(id => id.toString() !== req.params.propertyId);
    await buyer.save();

    res.json({ success: true, message: 'Removed from saved' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getSavedProperties = async (req, res) => {
  try {
    const buyer = await Buyer.findOne({ userId: req.user.userId }).populate('savedProperties');
    if (!buyer) return res.status(404).json({ success: false, message: 'Buyer profile not found' });

    res.json({ success: true, properties: buyer.savedProperties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  saveProperty,
  unsaveProperty,
  getSavedProperties
};
