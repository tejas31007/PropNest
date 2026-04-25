const Notification = require('../models/Notification');
const Flag = require('../models/Flag');
const User = require('../models/User');
const { createNotification } = require('../services/notification.service');

const getMyNotifications = async (req, res) => {
  try {
    const notifications = await Notification.find({ userId: req.user.userId })
      .sort({ createdAt: -1 })
      .limit(50);
    
    const unreadCount = await Notification.countDocuments({ userId: req.user.userId, isRead: false });

    res.json({ success: true, notifications, unreadCount });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const markAllRead = async (req, res) => {
  try {
    await Notification.updateMany(
      { userId: req.user.userId, isRead: false },
      { $set: { isRead: true } }
    );
    
    res.json({ success: true, message: 'All marked as read' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const markOneRead = async (req, res) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user.userId },
      { $set: { isRead: true } },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ success: false, message: 'Notification not found' });
    }

    res.json({ success: true, notification });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const createFlag = async (req, res) => {
  try {
    const { propertyId, builderId, flagType, reason, details } = req.body;
    
    let targetQuery = {};
    if (propertyId) targetQuery.propertyId = propertyId;
    if (builderId) targetQuery.builderId = builderId;
    
    const previousFlags = await Flag.countDocuments(targetQuery);
    const severity = previousFlags >= 2 ? 'urgent' : 'normal';

    const flag = new Flag({
      propertyId,
      builderId,
      flaggedBy: req.user.userId,
      flagType,
      reason,
      details,
      severity
    });
    
    await flag.save();

    const admins = await User.find({ role: 'admin' });
    if (admins.length > 0) {
      for(const admin of admins) {
         await createNotification(admin._id, 'system', 'New Flag Reported', `A new flag was submitted for ${reason}`, `/admin/flags`);
      }
    }

    res.status(201).json({ success: true, message: 'Report submitted' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  getMyNotifications,
  markAllRead,
  markOneRead,
  createFlag
};
