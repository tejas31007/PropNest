const Notification = require('../models/Notification');

const createNotification = async (userId, type, title, body, link) => {
  try {
    const notification = new Notification({ userId, type, title, body, link });
    await notification.save();
    return notification;
  } catch (error) {
    console.error('Failed to create notification:', error);
  }
};

const createBulkNotifications = async (userIds, type, title, body, link) => {
  try {
    const notifications = userIds.map(userId => ({ userId, type, title, body, link }));
    await Notification.insertMany(notifications);
  } catch (error) {
    console.error('Failed to create bulk notifications:', error);
  }
};

module.exports = { createNotification, createBulkNotifications };
