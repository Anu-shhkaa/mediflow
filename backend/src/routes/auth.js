const express = require('express');
const router = express.Router();
const User = require('../models/User');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { createUser, verifyIdToken } = require('../config/firebase');
const logger = require('../utils/logger');

/* =========================
   REGISTER
========================= */
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, language = 'en' } = req.body;

    // 1️⃣ Check if user already exists
    const existingUser = await User.findOne({
      $or: [
        { 'personalInfo.email': email },
        { 'personalInfo.phone': phone }
      ]
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists'
      });
    }

    // 2️⃣ Create user in Firebase
    const firebaseResult = await createUser({ name, email, phone, password });
    if (!firebaseResult.success) {
      return res.status(500).json({
        success: false,
        error: 'Firebase user creation failed',
        details: firebaseResult.error
      });
    }

    // 3️⃣ Save user in MongoDB (✅ NESTED STRUCTURE)
    const user = new User({
      personalInfo: {
        name,
        email,
        phone
      },
      authentication: {
        password,
        firebaseUid: firebaseResult.uid
      },
      preferences: {
        language
      }
    });

    await user.save();

    // 4️⃣ JWT
    const token = jwt.sign(
      { userId: user._id, email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.status(201).json({
      success: true,
      message: 'User registered successfully',
      data: { user, token }
    });

  } catch (error) {
    logger.error('Registration error:', error);
   res.status(500).json({
  success: false,
  error: error.message,
  stack: error.stack
});

  }
});

/* =========================
   LOGIN
========================= */
router.post('/login', async (req, res) => {
  try {
    const { email, password, firebaseToken } = req.body;

    // 1️⃣ Find user
    const user = await User.findOne({ 'personalInfo.email': email });
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    let isValid = false;

    // 2️⃣ Firebase auth
    if (firebaseToken) {
      const verified = await verifyIdToken(firebaseToken);
      if (
        verified.success &&
        verified.uid === user.authentication.firebaseUid
      ) {
        isValid = true;
      }
    }

    // 3️⃣ Password auth fallback
    if (!isValid && password) {
      isValid = await user.comparePassword(password);
    }

    if (!isValid) {
      return res.status(401).json({
        success: false,
        error: 'Invalid credentials'
      });
    }

    // 4️⃣ JWT
    const token = jwt.sign(
      { userId: user._id, email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.json({
      success: true,
      message: 'Login successful',
      data: { user, token }
    });

  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({
      success: false,
      error: 'Login failed'
    });
  }
});

/* =========================
   GET CURRENT USER
========================= */
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) {
      return res.status(401).json({ success: false, error: 'No token' });
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findById(decoded.userId)
      .select('-authentication.password -authentication.firebaseUid');

    if (!user) {
      return res.status(404).json({ success: false, error: 'User not found' });
    }

    res.json({ success: true, data: user });

  } catch (error) {
    res.status(401).json({ success: false, error: 'Invalid token' });
  }
});

module.exports = router;
