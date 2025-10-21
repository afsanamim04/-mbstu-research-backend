const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const nodemailer = require('nodemailer');
const User = require('../models/User');
const auth = require('../middleware/auth');

const CLIENT_URL = process.env.CLIENT_URL;

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

router.post('/register', async (req, res) => {
  const { name, email, password } = req.body;
  try {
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

    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '6h' });

    const url = `${CLIENT_URL}/verify/${token}`;
    await transporter.sendMail({
      to: user.email,
      subject: 'MBSTU Research Gate - Verify your email',
      html: `<h3>Hello ${user.name}!</h3>
            <p>Click <a href="${url}">here</a> to verify your email.<br>Or open this link: <br>${url}</p>`,
    });

    res.status(200).json({ message: "Registration successful, check your email to verify account!" });
  } catch (e) {
    res.status(400).json({ message: "Registration failed", error: e.message });
  }
});

router.get('/verify/:token', async (req, res) => {
  try {
    console.log('🔐 Verification attempt for token:', req.params.token);
    
    const decoded = jwt.verify(req.params.token, process.env.JWT_SECRET);
    console.log('✅ Decoded token:', decoded);
    
    const userId = decoded.userId || decoded.id;
    
    if (!userId) {
      return res.status(400).send("Invalid verification token.");
    }
    
    const user = await User.findByIdAndUpdate(
      userId, 
      { isVerified: true },
      { new: true }
    );
    
    if (!user) {
      return res.status(404).send("User not found.");
    }
    
    console.log('✅ User verified:', user.email);
    res.send(`
      <h2>Email Verification Successful! ✅</h2>
      <p>Hello ${user.name}, your email has been verified.</p>
      <p>You can now <a href="${process.env.CLIENT_URL}/login">login here</a>.</p>
    `);
    
  } catch (error) {
    console.error('❌ Verification error:', error.message);
    
    if (error.name === 'TokenExpiredError') {
      return res.status(400).send("Verification link has expired. Please register again.");
    }
    
    if (error.name === 'JsonWebTokenError') {
      return res.status(400).send("Invalid verification link.");
    }
    
    res.status(500).send("Server error during verification.");
  }
});

router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ message: 'Invalid email or password' });
    if (!user.isVerified) return res.status(401).json({ message: "Email not verified" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid email or password' });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: { name: user.name, email: user.email, id: user._id } });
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
