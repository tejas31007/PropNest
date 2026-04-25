const { Server } = require('socket.io');
const jwt = require('jsonwebtoken');
const Deal = require('../models/Deal');
const Notification = require('../models/Notification');

const initializeSocket = (httpServer, app) => {
  const io = new Server(httpServer, {
    cors: {
      origin: process.env.FRONTEND_URL || '*',
      methods: ['GET', 'POST']
    }
  });

  if (app) app.set('io', io);

  io.use((socket, next) => {
    const token = socket.handshake.auth?.token;
    if (!token) {
      return next(new Error('Authentication error'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);
      socket.userId = decoded.userId;
      socket.userRole = decoded.role;
      next();
    } catch (err) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket) => {
    
    socket.on('join-deal-room', async ({ dealId }) => {
      try {
        const deal = await Deal.findById(dealId);
        if (!deal) {
          socket.emit('error', 'Deal not found');
          socket.disconnect(true);
          return;
        }

        if (socket.userId !== deal.buyerId.toString() && socket.userId !== deal.builderId.toString()) {
          socket.emit('error', 'Unauthorized');
          socket.disconnect(true);
          return;
        }

        const roomName = `deal-${dealId}`;
        socket.join(roomName);

        let updated = false;
        deal.messages.forEach(msg => {
          if (msg.senderId && msg.senderId.toString() !== socket.userId && !msg.isRead) {
            msg.isRead = true;
            updated = true;
          }
        });
        if (updated) await deal.save();

        socket.emit('room-joined', dealId);
      } catch (err) {
        socket.emit('error', 'Server error');
      }
    });

    socket.on('send-message', async ({ dealId, content }) => {
      try {
        const deal = await Deal.findById(dealId);
        if (!deal || deal.status !== 'active') return;

        const message = {
          senderId: socket.userId,
          senderRole: socket.userRole,
          content,
          type: 'text',
          timestamp: new Date(),
          isRead: false
        };

        deal.messages.push(message);
        await deal.save();

        io.to(`deal-${dealId}`).emit('new-message', message);

        const otherUserId = socket.userId === deal.buyerId.toString() ? deal.builderId : deal.buyerId;
        const notification = new Notification({
          userId: otherUserId,
          type: 'deal',
          title: 'New Message',
          body: `You have a new message in your deal room`,
          link: `/${socket.userRole === 'buyer' ? 'builder' : 'buyer'}/deal/${dealId}`
        });
        await notification.save();
      } catch (err) {
        socket.emit('error', 'Failed to send message');
      }
    });

    socket.on('send-offer', async ({ dealId, offerAmount }) => {
      try {
        if (!offerAmount || offerAmount <= 0) return;
        
        const deal = await Deal.findById(dealId);
        if (!deal || deal.status !== 'active') return;

        const message = {
          senderId: socket.userId,
          senderRole: socket.userRole,
          content: `Offered: ₹${offerAmount}`,
          type: 'offer',
          offerAmount,
          timestamp: new Date(),
          isRead: false
        };

        deal.currentPrice = offerAmount;
        deal.messages.push(message);
        await deal.save();

        io.to(`deal-${dealId}`).emit('new-offer', message);

        const otherUserId = socket.userId === deal.buyerId.toString() ? deal.builderId : deal.buyerId;
        const notification = new Notification({
          userId: otherUserId,
          type: 'deal',
          title: 'New Offer',
          body: `A new offer of ₹${offerAmount} was made.`,
          link: `/${socket.userRole === 'buyer' ? 'builder' : 'buyer'}/deal/${dealId}`
        });
        await notification.save();
      } catch (err) {
        socket.emit('error', 'Failed to send offer');
      }
    });

    socket.on('typing', ({ dealId }) => {
      socket.to(`deal-${dealId}`).emit('user-typing', { userId: socket.userId });
    });

    socket.on('disconnect', () => {
    });
  });
};

module.exports = { initializeSocket };
