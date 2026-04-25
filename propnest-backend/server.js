require('dotenv').config();
const express = require('express');
const http = require('http');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const cookieParser = require('cookie-parser');
const rateLimit = require('express-rate-limit');
const socketIo = require('socket.io');
const connectDB = require('./src/config/db');

// Connect to MongoDB
connectDB();

const app = express();
const server = http.createServer(app);

const { initializeSocket } = require('./src/config/socket');
initializeSocket(server, app);

// Middleware
app.use(helmet());
app.use(cors({
  origin: ['http://localhost:3000', 'http://localhost:3001'],
  credentials: true
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(cookieParser());

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: 'Too many requests from this IP, please try again later.'
});
app.use(limiter);

// Routes
app.use('/api/auth', require('./src/routes/auth.routes'));
// app.use('/api/users', require('./src/routes/userRoutes'));
app.use('/api/properties', require('./src/routes/property.routes'));
app.use('/api/upload', require('./src/routes/upload.routes'));
app.use('/api/deals', require('./src/routes/deal.routes'));
app.use('/api/builder', require('./src/routes/builder.routes'));
app.use('/api/buyer', require('./src/routes/buyer.routes'));
app.use('/api/admin', require('./src/routes/admin.routes'));
app.use('/api/notifications', require('./src/routes/notification.routes'));

// Basic route
app.get('/', (req, res) => {
  res.send('PropNest API is running...');
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({
    success: false,
    message: err.message || 'Internal Server Error',
  });
});

const PORT = process.env.PORT || 5000;

server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
