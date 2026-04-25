const bcrypt = require('bcryptjs');
const { z } = require('zod');
const User = require('../models/User');
const Buyer = require('../models/Buyer');
const Builder = require('../models/Builder');
const { validateIndianPhone } = require('../utils/phone.utils');
const { generateAccessToken, generateRefreshToken, verifyRefreshToken } = require('../utils/jwt.utils');
const { sendOTP } = require('../services/sms.service');
const { sendOTPEmail, sendWelcomeEmail } = require('../services/email.service');

const registerBuyerSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string(),
  password: z.string().min(8)
});

const registerBuilderSchema = z.object({
  name: z.string().min(2),
  email: z.string().email(),
  phone: z.string(),
  password: z.string().min(8),
  companyName: z.string().min(2)
});

const registerBuyer = async (req, res) => {
  try {
    const data = registerBuyerSchema.parse(req.body);
    validateIndianPhone(data.phone);

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = new User({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: 'buyer'
    });

    const plainOtp = await user.generateOTP();
    await user.save();

    const buyer = new Buyer({ userId: user._id });
    await buyer.save();

    await sendOTP(user.phone, plainOtp);
    await sendOTPEmail(user.email, plainOtp);

    res.status(201).json({ success: true, message: 'OTP sent', userId: user._id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const registerBuilder = async (req, res) => {
  try {
    const data = registerBuilderSchema.parse(req.body);
    validateIndianPhone(data.phone);

    const existingUser = await User.findOne({ email: data.email });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Email already registered' });
    }

    const user = new User({
      name: data.name,
      email: data.email,
      phone: data.phone,
      password: data.password,
      role: 'builder'
    });

    const plainOtp = await user.generateOTP();
    await user.save();

    const builder = new Builder({ 
      userId: user._id, 
      companyName: data.companyName,
      verificationStatus: 'pending'
    });
    await builder.save();

    await sendOTP(user.phone, plainOtp);

    res.status(201).json({ success: true, message: 'OTP sent, account pending admin approval', userId: user._id });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return res.status(400).json({ success: false, message: error.errors });
    }
    res.status(400).json({ success: false, message: error.message });
  }
};

const verifyOTP = async (req, res) => {
  try {
    const { userId, otp } = req.body;
    
    if (!userId || !otp) {
      return res.status(400).json({ success: false, message: 'User ID and OTP are required' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    if (!user.otp || !user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'No OTP requested' });
    }

    if (Date.now() > user.otpExpiry) {
      return res.status(400).json({ success: false, message: 'OTP expired' });
    }

    const isValid = await bcrypt.compare(otp.toString(), user.otp);
    if (!isValid) {
      return res.status(400).json({ success: false, message: 'Invalid OTP' });
    }

    user.isVerified = true;
    user.otp = undefined;
    user.otpExpiry = undefined;

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    await sendWelcomeEmail(user.email, user.name);

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials' });
    }

    if (!user.isVerified) {
      return res.status(403).json({ success: false, message: 'Please verify your phone number first' });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    const refreshToken = generateRefreshToken(user._id);

    user.refreshToken = refreshToken;
    await user.save();

    res.cookie('refreshToken', refreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
    });

    res.json({
      success: true,
      accessToken,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const logout = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId);
    if (user) {
      user.refreshToken = undefined;
      await user.save();
    }
    
    res.clearCookie('refreshToken');
    res.clearCookie('accessToken'); // Clear access token cookie if we were using one
    res.json({ success: true, message: 'Logged out' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const refreshAuthToken = async (req, res) => {
  try {
    const { refreshToken } = req.cookies;
    
    if (!refreshToken) {
      return res.status(401).json({ success: false, message: 'Refresh token not found' });
    }

    const decoded = verifyRefreshToken(refreshToken);
    const user = await User.findById(decoded.userId);
    
    if (!user || user.refreshToken !== refreshToken) {
      return res.status(401).json({ success: false, message: 'Invalid refresh token' });
    }

    const accessToken = generateAccessToken(user._id, user.role);
    
    res.json({ success: true, accessToken });
  } catch (error) {
    res.status(401).json({ success: false, message: 'Invalid or expired refresh token' });
  }
};

const sendNewOTP = async (req, res) => {
  try {
    const { userId, email } = req.body;
    let user;
    
    if (userId) user = await User.findById(userId);
    else if (email) user = await User.findOne({ email });

    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }

    const plainOtp = await user.generateOTP();
    await user.save();

    await sendOTP(user.phone, plainOtp);
    await sendOTPEmail(user.email, plainOtp);

    res.json({ success: true, message: 'OTP sent' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.userId).select('-password');
    if (!user) {
      return res.status(404).json({ success: false, message: 'User not found' });
    }
    
    let extendedData = {};
    if (user.role === 'buyer') {
      const buyer = await Buyer.findOne({ userId: user._id });
      if (buyer) extendedData = buyer.toObject();
    } else if (user.role === 'builder') {
      const builder = await Builder.findOne({ userId: user._id });
      if (builder) extendedData = builder.toObject();
    }

    res.json({ 
      success: true, 
      user: { ...user.toObject(), ...extendedData, id: user._id } 
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

module.exports = {
  registerBuyer,
  registerBuilder,
  verifyOTP,
  login,
  logout,
  refreshAuthToken,
  sendNewOTP,
  getMe
};
