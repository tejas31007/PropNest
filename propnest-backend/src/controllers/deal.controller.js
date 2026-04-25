const Deal = require('../models/Deal');
const Property = require('../models/Property');
const Notification = require('../models/Notification');
const { sendDealFinalizedEmail } = require('../services/email.service');
const User = require('../models/User');

const createDeal = async (req, res) => {
  try {
    const { propertyId } = req.body;
    const property = await Property.findById(propertyId);
    
    if (!property || property.status === 'rejected') {
      return res.status(404).json({ success: false, message: 'Property not found or unavailable' });
    }

    if (property.status === 'booked' && !property.welcomeHigherBids) {
      return res.status(400).json({ success: false, message: 'This property is not accepting new deals' });
    }

    const existingDeal = await Deal.findOne({ propertyId, buyerId: req.user.userId, status: 'active' });
    if (existingDeal) {
      return res.status(400).json({ success: false, message: 'Active deal already exists' });
    }

    const deal = new Deal({
      propertyId,
      buyerId: req.user.userId,
      builderId: property.builderId,
      status: 'active',
      currentPrice: property.price
    });

    await deal.save();

    property.inquiries += 1;
    await property.save();

    const notification = new Notification({
      userId: property.builderId,
      type: 'deal',
      title: 'New Deal Request',
      body: `New deal request for ${property.title}`,
      link: `/builder/deal/${deal._id}`
    });
    await notification.save();

    res.status(201).json({ success: true, deal, dealId: deal._id });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyDealsAsBuyer = async (req, res) => {
  try {
    const deals = await Deal.find({ buyerId: req.user.userId })
      .populate({ path: 'propertyId', select: 'title photos price location' })
      .populate({ path: 'builderId', select: 'name companyName' })
      .sort({ createdAt: -1 });
    
    res.json({ success: true, deals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMyDealsAsBuilder = async (req, res) => {
  try {
    const deals = await Deal.find({ builderId: req.user.userId })
      .populate({ path: 'propertyId', select: 'title photos price location' })
      .populate({ path: 'buyerId', select: 'name email phone profilePhoto' }) 
      .sort({ createdAt: -1 });

    res.json({ success: true, deals });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getDealById = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id)
      .populate({ path: 'propertyId' })
      .populate({ path: 'builderId', select: 'name' })
      .populate({ path: 'buyerId', select: 'name' });

    if (!deal) {
      return res.status(404).json({ success: false, message: 'Deal not found' });
    }

    if (req.user.userId !== deal.buyerId._id.toString() && req.user.userId !== deal.builderId._id.toString()) {
      return res.status(403).json({ success: false, message: 'Access denied — private deal room' });
    }

    res.json({ success: true, deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const finalizeDeal = async (req, res) => {
  try {
    const { removeFromListings, sendDocuments } = req.body;
    const deal = await Deal.findById(req.params.id);

    if (!deal || deal.status !== 'active') {
      return res.status(400).json({ success: false, message: 'Active deal not found' });
    }

    if (deal.builderId.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    deal.status = 'finalized';
    deal.finalizedPrice = deal.currentPrice;
    await deal.save();

    const property = await Property.findById(deal.propertyId);
    if (property) {
      property.status = removeFromListings ? 'rejected' : 'booked';
      property.bookedPrice = deal.currentPrice;
      await property.save();
    }

    if (sendDocuments) {
      const buyer = await User.findById(deal.buyerId);
      const builder = await User.findById(deal.builderId);
      if (buyer && builder) {
        await sendDealFinalizedEmail(buyer.email, builder.email, `Property: ${property?.title} <br> Final Price: ₹${deal.finalizedPrice}`);
      }
    }

    const otherDeals = await Deal.find({ propertyId: deal.propertyId, _id: { $ne: deal._id }, status: 'active' });
    for (const otherDeal of otherDeals) {
      otherDeal.status = 'rejected';
      await otherDeal.save();
      const n = new Notification({
        userId: otherDeal.buyerId,
        type: 'deal',
        title: 'Deal Closed',
        body: `The property ${property?.title} was booked by someone else.`,
        link: `/buyer/deal/${otherDeal._id}`
      });
      await n.save();
    }

    const io = req.app.get('io');
    if (io) {
      io.to(`deal-${deal._id}`).emit('deal-finalized', deal);
    }

    const n1 = new Notification({ userId: deal.buyerId, type: 'deal', title: 'Deal Finalized', body: 'Congratulations!', link: `/buyer/deal/${deal._id}` });
    const n2 = new Notification({ userId: deal.builderId, type: 'deal', title: 'Deal Finalized', body: 'Congratulations!', link: `/builder/deal/${deal._id}` });
    await Promise.all([n1.save(), n2.save()]);

    res.json({ success: true, message: 'Deal finalized', deal });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const rejectDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal || deal.builderId.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    deal.status = 'rejected';
    await deal.save();

    const io = req.app.get('io');
    if (io) io.to(`deal-${deal._id}`).emit('deal-rejected', deal);

    const notification = new Notification({
      userId: deal.buyerId,
      type: 'deal',
      title: 'Deal Rejected',
      body: `Your deal request was rejected.`,
      link: `/buyer/deal/${deal._id}`
    });
    await notification.save();

    res.json({ success: true, message: 'Deal rejected' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const withdrawDeal = async (req, res) => {
  try {
    const deal = await Deal.findById(req.params.id);
    if (!deal || deal.buyerId.toString() !== req.user.userId) {
      return res.status(403).json({ success: false, message: 'Access denied' });
    }

    deal.status = 'withdrawn';
    await deal.save();

    const io = req.app.get('io');
    if (io) io.to(`deal-${deal._id}`).emit('deal-withdrawn', deal);

    const notification = new Notification({
      userId: deal.builderId,
      type: 'deal',
      title: 'Deal Withdrawn',
      body: `A buyer has withdrawn their request.`,
      link: `/builder/deal/${deal._id}`
    });
    await notification.save();

    res.json({ success: true, message: 'Withdrawn' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const toggleHigherBids = async (req, res) => {
  try {
    const property = await Property.findOne({ _id: req.params.id, builderId: req.user.userId });
    if (!property) {
      return res.status(404).json({ success: false, message: 'Property not found' });
    }

    property.welcomeHigherBids = !property.welcomeHigherBids;
    await property.save();

    res.json({ success: true, welcomeHigherBids: property.welcomeHigherBids });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  createDeal,
  getMyDealsAsBuyer,
  getMyDealsAsBuilder,
  getDealById,
  finalizeDeal,
  rejectDeal,
  withdrawDeal,
  toggleHigherBids
};
