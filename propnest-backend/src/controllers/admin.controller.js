const User = require('../models/User');
const Builder = require('../models/Builder');
const Buyer = require('../models/Buyer');
const Property = require('../models/Property');
const Deal = require('../models/Deal');
const Notification = require('../models/Notification');
const Flag = require('../models/Flag');
const Setting = require('../models/Setting');
const { sendApprovalEmail } = require('../services/email.service');
const cloudinary = require('../config/cloudinary').cloudinary;

const getDashboardStats = async (req, res) => {
  try {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const [
      totalProperties,
      pendingApprovals,
      totalBuilders,
      totalBuyers,
      activeDeals,
      dealsThisMonth
    ] = await Promise.all([
      Property.countDocuments(),
      Property.countDocuments({ status: 'pending' }),
      User.countDocuments({ role: 'builder' }),
      User.countDocuments({ role: 'buyer' }),
      Deal.countDocuments({ status: 'active' }),
      Deal.countDocuments({ status: 'finalized', createdAt: { $gte: startOfMonth } })
    ]);

    const recentActivity = await Notification.find()
      .sort({ createdAt: -1 })
      .limit(10)
      .populate('userId', 'name role');

    res.json({
      success: true,
      stats: {
        totalProperties,
        pendingApprovals,
        totalBuilders,
        totalBuyers,
        activeDeals,
        dealsThisMonth,
        recentActivity
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPendingProperties = async (req, res) => {
  try {
    const properties = await Property.find({ status: 'pending' })
      .populate('builderId', 'name email companyName')
      .sort({ createdAt: -1 });

    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllProperties = async (req, res) => {
  try {
    const { status, city, type, search, page = 1, limit = 20 } = req.query;
    const query = {};

    if (status) query.status = status;
    if (city) query['location.city'] = { $regex: new RegExp(city, 'i') };
    if (type) query.type = type;
    if (search) query.$text = { $search: search };

    const skip = (Number(page) - 1) * Number(limit);

    const properties = await Property.find(query)
      .populate('builderId', 'name companyName')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(Number(limit));

    const total = await Property.countDocuments(query);

    res.json({ 
      success: true, 
      properties,
      total,
      page: Number(page),
      totalPages: Math.ceil(total / Number(limit))
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const approveProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    property.status = 'approved';
    await property.save();

    const builder = await User.findById(property.builderId);
    if (builder) {
      await sendApprovalEmail(builder.email, property.title, true);
    }

    const n = new Notification({
      userId: property.builderId,
      type: 'listing',
      title: 'Property Approved',
      body: `Your property ${property.title} has been approved and is now live.`,
      link: `/builder/property/${property._id}`
    });
    await n.save();

    res.json({ success: true, message: 'Approved' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectProperty = async (req, res) => {
  try {
    const { reason } = req.body;
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    property.status = 'rejected';
    property.rejectionReason = reason;
    await property.save();

    const builder = await User.findById(property.builderId);
    if (builder) {
      await sendApprovalEmail(builder.email, property.title, false);
    }

    const n = new Notification({
      userId: property.builderId,
      type: 'listing',
      title: 'Property Rejected',
      body: `Your property ${property.title} was rejected. Reason: ${reason}`,
      link: `/builder/property/${property._id}`
    });
    await n.save();

    res.json({ success: true, message: 'Rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllBuilders = async (req, res) => {
  try {
    const { verificationStatus } = req.query;
    const query = {};
    if (verificationStatus) query.verificationStatus = verificationStatus;

    const builders = await Builder.find(query).populate('userId', '-password');
    res.json({ success: true, builders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const suspendBuilder = async (req, res) => {
  try {
    const builder = await Builder.findOne({ userId: req.params.id });
    if (!builder) return res.status(404).json({ success: false, message: 'Builder not found' });

    builder.verificationStatus = 'suspended';
    await builder.save();

    const n = new Notification({
      userId: builder.userId,
      type: 'system',
      title: 'Account Suspended',
      body: 'Your builder account has been suspended by administration.'
    });
    await n.save();

    res.json({ success: true, message: 'Suspended' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const reinstateBuilder = async (req, res) => {
  try {
    const builder = await Builder.findOne({ userId: req.params.id });
    if (!builder) return res.status(404).json({ success: false, message: 'Builder not found' });

    builder.verificationStatus = 'approved';
    await builder.save();

    const n = new Notification({
      userId: builder.userId,
      type: 'system',
      title: 'Account Reinstated',
      body: 'Your builder account has been reinstated and is active.'
    });
    await n.save();

    res.json({ success: true, message: 'Reinstated' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAllBuyers = async (req, res) => {
  try {
    const buyers = await User.find({ role: 'buyer' }).select('-password');
    
    const buyersWithDeals = await Promise.all(buyers.map(async (buyer) => {
      const dealCount = await Deal.countDocuments({ buyerId: buyer._id });
      return { ...buyer.toObject(), dealCount };
    }));

    res.json({ success: true, buyers: buyersWithDeals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const suspendBuyer = async (req, res) => {
  try {
    const user = await User.findOne({ _id: req.params.id, role: 'buyer' });
    if (!user) return res.status(404).json({ success: false, message: 'Buyer not found' });

    user.isVerified = false; 
    await user.save();

    res.json({ success: true, message: 'Suspended' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getFlags = async (req, res) => {
  try {
    const flags = await Flag.find({ status: 'open' })
      .populate('propertyId', 'title')
      .populate('flaggedBy', 'name email role')
      .sort({ severity: -1, createdAt: 1 });

    res.json({ success: true, flags });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const resolveFlag = async (req, res) => {
  try {
    const flag = await Flag.findById(req.params.id);
    if (!flag) return res.status(404).json({ success: false, message: 'Flag not found' });

    flag.status = 'resolved';
    await flag.save();

    res.json({ success: true, message: 'Resolved' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const removeProperty = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id);
    if (!property) return res.status(404).json({ success: false, message: 'Property not found' });

    for (const photo of property.photos) {
      if (photo.publicId) await cloudinary.uploader.destroy(photo.publicId).catch(e => console.log(e));
    }
    if (property.panoramaPublicId) {
      await cloudinary.uploader.destroy(property.panoramaPublicId).catch(e => console.log(e));
    }

    await Property.deleteOne({ _id: property._id });

    res.json({ success: true, message: 'Removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getAISettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = await Setting.create({});
    }
    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateAISettings = async (req, res) => {
  try {
    let settings = await Setting.findOne();
    if (!settings) {
      settings = new Setting();
    }
    
    Object.assign(settings, req.body);
    await settings.save();

    res.json({ success: true, settings });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getDashboardStats,
  getPendingProperties,
  getAllProperties,
  approveProperty,
  rejectProperty,
  getAllBuilders,
  suspendBuilder,
  reinstateBuilder,
  getAllBuyers,
  suspendBuyer,
  getFlags,
  resolveFlag,
  removeProperty,
  getAISettings,
  updateAISettings
};
