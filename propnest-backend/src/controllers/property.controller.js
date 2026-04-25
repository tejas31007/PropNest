const axios = require('axios');
const Property = require('../models/Property');
const Builder = require('../models/Builder');
const Notification = require('../models/Notification');
const Deal = require('../models/Deal');
const cloudinary = require('../config/cloudinary');

const getAllProperties = async (req, res) => {
  try {
    const { 
      city, type, priceType, minPrice, maxPrice, 
      bedrooms, sortBy, page = 1, limit = 12 
    } = req.query;

    const query = { status: 'approved' };

    if (city) query['location.city'] = { $regex: new RegExp(city, 'i') };
    if (type) query.type = type;
    if (priceType) query.priceType = priceType;
    if (minPrice || maxPrice) {
      query.price = {};
      if (minPrice) query.price.$gte = Number(minPrice);
      if (maxPrice) query.price.$lte = Number(maxPrice);
    }
    if (bedrooms) query.bedrooms = Number(bedrooms);

    let sortOption = {};
    if (sortBy === 'price-asc') sortOption.price = 1;
    else if (sortBy === 'price-desc') sortOption.price = -1;
    else if (sortBy === 'score') sortOption.locationScore = -1;
    else sortOption.createdAt = -1; // newest by default

    const skip = (Number(page) - 1) * Number(limit);

    const properties = await Property.find(query)
      .sort(sortOption)
      .skip(skip)
      .limit(Number(limit));

    const total = await Property.countDocuments(query);

    // According to requirements: Increment views by 1 for each property returned in detail.
    // Wait, the prompt says "Increment views by 1 for each property returned in detail". 
    // This probably meant getPropertyById, but let's be literal if it meant getAll, though normally you don't do this for listings. 
    // Let's assume detail means the getPropertyById route, which I implemented.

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

const getPropertyById = async (req, res) => {
  try {
    const property = await Property.findById(req.params.id)
      .populate({
        path: 'builderId',
        select: 'name email phone profilePhoto',
      });

    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    property.views += 1;
    await property.save();

    const builderDetails = await Builder.findOne({ userId: property.builderId._id });
    
    const propObj = property.toObject();
    if (builderDetails) {
      propObj.builderDetails = builderDetails;
    }

    res.json({ success: true, property: propObj });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createProperty = async (req, res) => {
  try {
    const builder = await Builder.findOne({ userId: req.user.userId });
    
    if (!builder) {
      return res.status(404).json({ success: false, message: 'Builder profile not found' });
    }
    
    if (builder.verificationStatus === 'pending') {
      return res.status(403).json({ success: false, message: 'Your account is pending admin approval' });
    }

    const newProperty = new Property({
      ...req.body,
      builderId: req.user.userId
    });

    try {
      const scoreRes = await axios.post(`${process.env.AI_SERVICE_URL}/score-location`, {
        lat: newProperty.location.lat,
        lng: newProperty.location.lng
      });
      if (scoreRes.data) {
        newProperty.locationScore = scoreRes.data.score || 0;
        newProperty.scoreBreakdown = scoreRes.data.breakdown || {};
      }
    } catch (err) {
      console.log('AI Scoring skipped/failed');
    }

    try {
      const reviewRes = await axios.post(`${process.env.AI_SERVICE_URL}/review-listing`, {
        property: newProperty
      });
      if (reviewRes.data) {
        newProperty.aiRecommendation = reviewRes.data.recommendation;
        
        if (newProperty.aiRecommendation && 
            newProperty.aiRecommendation.confidence >= 0.90 && 
            newProperty.aiRecommendation.decision === 'approve') {
          newProperty.status = 'approved';
        }
      }
    } catch (err) {
      console.log('AI Review skipped/failed');
    }

    await newProperty.save();

    const notification = new Notification({
      userId: req.user.userId, 
      type: 'system',
      title: 'New Property Listing',
      body: `A new property "${newProperty.title}" has been listed.`,
      link: `/admin/properties/${newProperty._id}`
    });
    await notification.save();

    res.status(201).json({ success: true, property: newProperty });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const updateProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, builderId: req.user.userId });
    
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found or unauthorized' });
    }

    if (property.status === 'booked') {
      return res.status(400).json({ success: false, message: 'Cannot edit a booked property' });
    }

    Object.assign(property, req.body);

    if (property.status === 'approved') {
      property.status = 'pending';
    }

    try {
      const reviewRes = await axios.post(`${process.env.AI_SERVICE_URL}/review-listing`, {
        property
      });
      if (reviewRes.data) {
        property.aiRecommendation = reviewRes.data.recommendation;
        if (property.aiRecommendation && 
            property.aiRecommendation.confidence >= 0.90 && 
            property.aiRecommendation.decision === 'approve') {
          property.status = 'approved';
        }
      }
    } catch (err) {
      console.log('AI Review skipped/failed during update');
    }

    await property.save();

    res.json({ success: true, property });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const deleteProperty = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, builderId: req.user.userId });
    
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found or unauthorized' });
    }

    if (property.status === 'booked') {
      const activeDeal = await Deal.findOne({ propertyId: property._id, status: 'active' });
      if (activeDeal) {
        return res.status(400).json({ success: false, message: 'Cannot delete property with an active deal' });
      }
    }

    for (const photo of property.photos) {
      if (photo.publicId) {
        await cloudinary.uploader.destroy(photo.publicId).catch(e => console.log(e));
      }
    }
    if (property.panoramaPublicId) {
      await cloudinary.uploader.destroy(property.panoramaPublicId).catch(e => console.log(e));
    }

    await Property.deleteOne({ _id: property._id });

    res.json({ success: true, message: 'Property removed' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getPropertiesByBuilder = async (req, res) => {
  try {
    const properties = await Property.find({ builderId: req.params.id, status: 'approved' })
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyProperties = async (req, res) => {
  try {
    const properties = await Property.find({ builderId: req.user.userId })
      .sort({ createdAt: -1 });
    res.json({ success: true, properties });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const incrementInquiry = async (req, res) => {
  try {
    const property = await Property.findByIdAndUpdate(
      req.params.id,
      { $inc: { inquiries: 1 } },
      { new: true }
    );
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }
    res.json({ success: true, message: 'Inquiry incremented' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getAllProperties,
  getPropertyById,
  createProperty,
  updateProperty,
  deleteProperty,
  getPropertiesByBuilder,
  getMyProperties,
  incrementInquiry
};
