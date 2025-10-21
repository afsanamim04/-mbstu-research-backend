const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const auth = require('../middleware/auth');

// ✅ FIXED: Add fallback for CLIENT_URL
const CLIENT_URL = process.env.CLIENT_URL || "https://deft-sunshine-965ecd.netlify.app";

// ✅ IMPROVED: Email transporter with better configuration
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
  tls: {
    rejectUnauthorized: false
  }
});

// Test email connection
transporter.verify(function (error, success) {
  if (error) {
    console.log('❌ Email transporter error:', error);
  } else {
    console.log('✅ Email server is ready to take our messages');
  }
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
    console.log('📝 Registration attempt for:', email);
    
    if (!email.endsWith('@mbstu.ac.bd')) {
      return res.status(400).json({ message: 'Only MBSTU email is allowed!' });
    }

    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(409).json({ message: 'User already exists!' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      isVerified: false
    });

    // ✅ FIXED: Use consistent payload
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '6h' });

    const url = `${CLIENT_URL}/verify/${token}`;
    
    console.log('📧 Sending verification email to:', user.email);
    console.log('🔗 Verification URL:', url);

    try {
      await transporter.sendMail({
        to: user.email,
        subject: 'MBSTU Research Gate - Verify your email',
        html: `
          <div style="font-family: Arial, sans-serif; max-width: 600px; margin: 0 auto;">
            <h2 style="color: #304698;">Welcome to MBSTU Research Gate!</h2>
            <p>Hello <strong>${user.name}</strong>,</p>
            <p>Please verify your email address to complete your registration.</p>
            <div style="text-align: center; margin: 30px 0;">
              <a href="${url}" 
                 style="background-color: #304698; color: white; padding: 12px 24px; 
                        text-decoration: none; border-radius: 5px; display: inline-block;">
                Verify Email Address
              </a>
            </div>
            <p>Or copy and paste this link in your browser:</p>
            <p style="word-break: break-all; background: #f5f5f5; padding: 10px; border-radius: 5px;">
              ${url}
            </p>
            <p>This link will expire in 6 hours.</p>
            <hr style="border: none; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="color: #666; font-size: 12px;">
              If you didn't create an account, please ignore this email.
            </p>
          </div>
        `,
      });
      console.log('✅ Verification email sent successfully');
    } catch (emailError) {
      console.error('❌ Email sending failed:', emailError);
      // Delete user if email fails
      await User.findByIdAndDelete(user._id);
      return res.status(500).json({ message: "Failed to send verification email" });
    }

    res.status(200).json({ 
      message: "Registration successful, check your email to verify account!",
      emailSent: true
    });
  } catch (e) {
    console.error('❌ Registration error:', e);
    res.status(400).json({ message: "Registration failed", error: e.message });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    console.log('🔐 Verification attempt for token:', req.params.token);
    
    const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);
    console.log('✅ Decoded token:', decoded);
    
    // ✅ FIXED: Use consistent ID field
    const userId = decoded.id || decoded.userId;
    
    if (!userId) {
      console.error('❌ No user ID found in token');
      return res.status(400).send(`
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
          <h2 style="color: red;">Verification Failed</h2>
          <p>Invalid verification token.</p>
          <a href="${CLIENT_URL}/register" style="color: blue;">Try Registering Again</a>
        </div>
      `);
    }
    
    const user = await User.findByIdAndUpdate(
      userId, 
      { isVerified: true },
      { new: true }
    );
    
    if (!user) {
      console.error('❌ User not found with ID:', userId);
      return res.status(404).send(`
        <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
          <h2 style="color: red;">Verification Failed</h2>
          <p>User not found.</p>
          <a href="${CLIENT_URL}/register" style="color: blue;">Register Again</a>
        </div>
      `);
    }
    
    console.log('✅ User verified:', user.email);
    
    res.send(`
      <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
        <h2 style="color: green;">✅ Email Verification Successful!</h2>
        <p>Hello <strong>${user.name}</strong>, your email has been verified successfully.</p>
        <p>You can now login to your account.</p>
        <br>
        <a href="${CLIENT_URL}/login" 
           style="background-color: #304698; color: white; padding: 12px 24px; 
                  text-decoration: none; border-radius: 5px; display: inline-block;">
          Login Now
        </a>
        <br><br>
        <a href="${CLIENT_URL}" style="color: blue;">Go to Homepage</a>
      </div>
    `);
    
  } catch (error) {
    console.error('❌ Verification error:', error.message);
    
    let errorMessage = "Server error during verification.";
    if (error.name === 'TokenExpiredError') {
      errorMessage = "Verification link has expired. Please register again.";
    } else if (error.name === 'JsonWebTokenError') {
      errorMessage = "Invalid verification link.";
    }
    
    res.status(400).send(`
      <div style="text-align: center; padding: 50px; font-family: Arial, sans-serif;">
        <h2 style="color: red;">Verification Failed</h2>
        <p>${errorMessage}</p>
        <a href="${CLIENT_URL}/register" style="color: blue;">Register Again</a>
      </div>
    `);
  }
});

// ... rest of your code (login, me) remains the same
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    if (!user.isVerified) return res.status(401).json({ message: "Email not verified" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ email, password });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ 
      token, 
      user: { 
        name: user.name, 
        email: user.email, 
        id: user._id 
      } 
    });
  } catch (e) {
    res.status(500).json({ message: 'Login failed', error: e.message });
  }
});

router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    
    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    res.json({
      id: user._id,
      name: user.name,
      email: user.email,
      isVerified: user.isVerified
    });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
