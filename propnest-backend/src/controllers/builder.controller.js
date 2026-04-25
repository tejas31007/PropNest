const Builder = require('../models/Builder');
const User = require('../models/User');
const Property = require('../models/Property');
const Deal = require('../models/Deal');
const { z } = require('zod');

const updateProfileSchema = z.object({
  name: z.string().min(2).optional(),
  companyName: z.string().min(2).optional(),
  about: z.string().max(500).optional(),
  tagline: z.string().max(80).optional(),
  city: z.string().optional(),
  state: z.string().optional(),
  yearsInBusiness: z.number().min(0).max(100).optional(),
  operatingCities: z.array(z.string()).optional(),
  specializations: z.array(z.string()).optional(),
  achievements: z.array(z.string()).optional(),
});

const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password -otp -otpExpiry');
    const builder = await Builder.findOne({ userId: req.user.userId });
    
    if (!user || !builder) {
      return res.status(404).json({ success: false, message: 'Profile not found' });
    }

    res.json({
      success: true,
      profile: {
        ...user.toObject(),
        ...builder.toObject()
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateMyProfile = async (req, res) => {
  try {
    const data = updateProfileSchema.parse(req.body);

    const user = await User.findById(req.user.userId);
    if (data.name) user.name = data.name;
    await user.save();

    const builder = await Builder.findOne({ userId: req.user.userId });
    if (builder) {
      Object.keys(data).forEach(key => {
        if (key !== 'name') {
          builder[key] = data[key];
        }
      });
      await builder.save();
    }

    res.json({
      success: true,
      profile: {
        ...user.toObject(),
        ...builder.toObject()
      }
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, errors: error.errors });
    }
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPublicProfile = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    const builder = await Builder.findOne({ userId: req.params.id });

    if (!user || !builder) {
      return res.status(404).json({ success: false, message: 'Builder not found' });
    }

    const publicProfile = {
      name: user.name,
      companyName: builder.companyName,
      companyLogo: builder.companyLogo,
      profilePhoto: user.profilePhoto,
      about: builder.about,
      tagline: builder.tagline,
      city: builder.city,
      state: builder.state,
      yearsInBusiness: builder.yearsInBusiness,
      operatingCities: builder.operatingCities,
      specializations: builder.specializations,
      achievements: builder.achievements,
      rating: builder.rating,
      totalDeals: builder.totalDeals,
      verificationStatus: builder.verificationStatus,
      documents: {
        aadhaarVerified: !!builder.documents?.aadhaar?.verified,
        licenseVerified: !!builder.documents?.license?.verified,
        companyRegVerified: !!builder.documents?.companyReg?.verified
      }
    };

    res.json({ success: true, profile: publicProfile });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDashboardStats = async (req, res) => {
  try {
    const builderId = req.user.userId;
    
    const [totalListings, activeListings, dealsFinalized] = await Promise.all([
      Property.countDocuments({ builderId }),
      Property.countDocuments({ builderId, status: 'approved' }),
      Deal.countDocuments({ builderId, status: 'finalized' })
    ]);

    const properties = await Property.find({ builderId });
    const totalViews = properties.reduce((sum, p) => sum + (p.views || 0), 0);
    const totalInquiries = properties.reduce((sum, p) => sum + (p.inquiries || 0), 0);

    const recentDeals = await Deal.find({ builderId })
      .sort({ createdAt: -1 })
      .limit(5)
      .populate('propertyId', 'title')
      .select('propertyId buyerId status createdAt');

    res.json({
      success: true,
      stats: {
        totalListings,
        activeListings,
        totalInquiries,
        dealsFinalized,
        totalViews,
        recentDeals
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getChartData = async (req, res) => {
  try {
    const properties = await Property.find({ builderId: req.user.userId }).select('title views inquiries');
    
    const chartData = properties.map(p => ({
      propertyId: p._id,
      title: p.title,
      views: p.views,
      inquiries: p.inquiries
    }));

    res.json({ success: true, chartData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyProfile,
  updateMyProfile,
  getPublicProfile,
  getDashboardStats,
  getChartData
};
