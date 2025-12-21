const express = require('express');
const router = express.Router();
const User = require('../models/User');
const { auth } = require('../config/firebase');
const jwt = require('jsonwebtoken');
const config = require('../config');
const { createUser, verifyIdToken } = require('../config/firebase');

const logger = require('../utils/logger');
router.post('/register', async (req, res) => {
  try {
    const { name, email, phone, password, language = 'en', firebaseUid } = req.body;

    // 1. Check if user exists
    const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
    if (existingUser) {
      return res.status(400).json({ success: false, error: 'User already exists' });
    }

    // 2. Save user in MongoDB
    const user = new User({
      name,
      email,
      phone,
      password,
      language,
      firebaseUid, // save the UID
    });
    await user.save();

    res.status(201).json({ success: true, message: 'User registered successfully', data: { user } });
  } catch (error) {
    console.error(error);
    res.status(500).json({ success: false, error: error.message });
  }
});

// router.post('/register', async (req, res) => {
//   try {
//     const { name, email, phone, password, language = 'en' } = req.body;

//     // 1. Check MongoDB
//     const existingUser = await User.findOne({ $or: [{ email }, { phone }] });
//     if (existingUser) {
//       return res.status(400).json({ success: false, error: 'User already exists' });
//     }

//     // 2. Create user in Firebase
//     const firebaseResult = await createUser({ name, email, phone, password });
//     if (!firebaseResult.success) {
//       return res.status(500).json({ 
//         success: false, 
//         error: 'Firebase user creation failed', 
//         details: firebaseResult.error 
//       });
//     }

//     // 3. Save in MongoDB
//     const user = new User({
//       name,
//       email,
//       phone,
//       password,
//       language,
//       firebaseUid: firebaseResult.uid  // save Firebase UID
//     });
//     await user.save();

//     // 4. Generate JWT token
//     const token = jwt.sign(
//       { userId: user._id, email: user.email },
//       config.jwt.secret,
//       { expiresIn: config.jwt.expiresIn }
//     );

//     res.status(201).json({ success: true, message: 'User registered successfully', data: { user, token } });

//   } catch (error) {
//     logger.error('Registration error:', error);
//     res.status(500).json({ success: false, error: error.message });
//   }
// });


// Register/Sign up
// router.post('/register', async (req, res) => {
//   try {
//     const { 
//       name, 
//       email, 
//       phone, 
//       password, 
//       firebaseToken,
//       language = 'en'
//     } = req.body;

//     // Check if user already exists
//     const existingUser = await User.findOne({ 
//       $or: [
//         { 'personalInfo.email': email },
//         { 'personalInfo.phone': phone }
//       ]
//     });

//     if (existingUser) {
//       return res.status(400).json({
//         success: false,
//         error: 'User already exists with this email or phone'
//       });
//     }

//     let firebaseUid = null;
    
//     // Verify Firebase token if provided
//     if (firebaseToken) {
//       try {
//         const decodedToken = await auth.verifyIdToken(firebaseToken);
//         firebaseUid = decodedToken.uid;
//       } catch (firebaseError) {
//         logger.warn('Firebase token verification failed:', firebaseError.message);
//       }
//     }
//     const user = new User({
//       name,
//       email,
//       phone,
//       password,
//       language,
//     });
    
//     // Create new user
//     // const user = new User({
//     //   personalInfo: {
//     //     name,
//     //     email,
//     //     phone
//     //   },
//     //   preferences: {
//     //     language,
//     //     notifications: {
//     //       medicationReminders: true,
//     //       interactionAlerts: true,
//     //       refillAlerts: true
//     //     }
//     //   },
//     //   authentication: {
//     //     firebaseUid,
//     //     password: password || null
//     //   },
//     //   analytics: {
//     //     appVersion: req.headers['app-version'] || '1.0.0',
//     //     deviceInfo: req.headers['user-agent']
//     //   }
//     // });

//     await user.save();

//     // Generate JWT token
//     const token = jwt.sign(
//       { 
//         userId: user._id,
//         email: user.personalInfo.email 
//       },
//       config.jwt.secret,
//       { expiresIn: config.jwt.expiresIn }
//     );

//     // Remove sensitive data
//     const userResponse = user.toObject();
//     delete userResponse.authentication.password;
//     delete userResponse.authentication.firebaseUid;

//     res.status(201).json({
//       success: true,
//       message: 'User registered successfully',
//       data: {
//         user: userResponse,
//         token,
//         expiresIn: config.jwt.expiresIn
//       }
//     });

//   } catch (error) {
//     logger.error('Registration error:', error);
//     res.status(500).json({
//       success: false,
//       error: 'Registration failed'
//     });
//   }
// });
router.post('/login', async (req, res) => {
  try {
    const { email, password, firebaseToken } = req.body;

    // 1. Find user by email
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    let isValid = false;

    // 2. If firebaseToken provided, verify it
    if (firebaseToken) {
      const verified = await verifyIdToken(firebaseToken);
      if (verified.success && verified.uid === user.firebaseUid) {
        isValid = true;
      }
    }

    // 3. If no Firebase token or failed, check password
    if (!isValid && password) {
      isValid = await user.comparePassword(password); // implement this in your User model
    }

    if (!isValid) {
      return res.status(401).json({ success: false, error: 'Invalid credentials' });
    }

    // 4. Generate JWT token
    const token = jwt.sign(
      { userId: user._id, email: user.email },
      config.jwt.secret,
      { expiresIn: config.jwt.expiresIn }
    );

    res.json({ success: true, message: 'Login successful', data: { user, token } });

  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ success: false, error: 'Login failed' });
  }
});

// Login
// router.post('/login', async (req, res) => {
//   try {
//     const { email, password, firebaseToken } = req.body;

//     // Find user by email
//     const user = await User.findOne({ 'personalInfo.email': email });
    
//     if (!user) {
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid credentials'
//       });
//     }

//     // Check if account is locked
//     if (user.isLocked()) {
//       return res.status(423).json({
//         success: false,
//         error: 'Account is temporarily locked. Try again later.'
//       });
//     }

//     let isValid = false;
    
//     // Check Firebase authentication
//     if (firebaseToken) {
//       try {
//         const decodedToken = await auth.verifyIdToken(firebaseToken);
//         if (decodedToken.uid === user.authentication.firebaseUid) {
//           isValid = true;
//         }
//       } catch (firebaseError) {
//         logger.warn('Firebase token verification failed:', firebaseError.message);
//       }
//     }
    
//     // Check password if Firebase auth failed or not used
//     if (!isValid && user.authentication.password) {
//       isValid = await user.comparePassword(password);
//     }

//     if (!isValid) {
//       // Increment failed attempts
//       user.authentication.loginAttempts += 1;
      
//       // Lock account after 5 failed attempts
//       if (user.authentication.loginAttempts >= 5) {
//         user.authentication.lockUntil = new Date(Date.now() + 15 * 60 * 1000); // 15 minutes
//       }
      
//       await user.save();
      
//       return res.status(401).json({
//         success: false,
//         error: 'Invalid credentials',
//         attemptsLeft: 5 - user.authentication.loginAttempts
//       });
//     }

//     // Reset login attempts on successful login
//     user.authentication.loginAttempts = 0;
//     user.authentication.lockUntil = null;
//     user.authentication.lastLogin = new Date();
//     user.analytics.lastActive = new Date();
//     await user.save();

//     // Generate JWT token
//     const token = jwt.sign(
//       { 
//         userId: user._id,
//         email: user.personalInfo.email 
//       },
//       config.jwt.secret,
//       { expiresIn: config.jwt.expiresIn }
//     );

//     // Remove sensitive data
//     const userResponse = user.toObject();
//     delete userResponse.authentication.password;
//     delete userResponse.authentication.firebaseUid;

//     res.json({
//       success: true,
//       message: 'Login successful',
//       data: {
//         user: userResponse,
//         token,
//         expiresIn: config.jwt.expiresIn
//       }
//     });

//   } catch (error) {
//     logger.error('Login error:', error);
//     res.status(500).json({
//       success: false,
//       error: 'Login failed'
//     });
//   }
// });

// Get current user
router.get('/me', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const user = await User.findById(decoded.userId)
      .select('-authentication.password -authentication.firebaseUid');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      data: user
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to get user data'
    });
  }
});

// Update user profile
router.put('/profile', async (req, res) => {
  try {
    const token = req.headers.authorization?.split(' ')[1];
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    const decoded = jwt.verify(token, config.jwt.secret);
    const updates = req.body;

    // Fields that can be updated
    const allowedUpdates = {};
if (updates.name) allowedUpdates.name = updates.name;
if (updates.email) allowedUpdates.email = updates.email;
if (updates.phone) allowedUpdates.phone = updates.phone;
if (updates.language) allowedUpdates.language = updates.language;


    // Remove undefined values
    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] === undefined) {
        delete allowedUpdates[key];
      }
    });

    const user = await User.findByIdAndUpdate(
      decoded.userId,
      { $set: allowedUpdates },
      { new: true, runValidators: true }
    ).select('-authentication.password -authentication.firebaseUid');

    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    res.json({
      success: true,
      message: 'Profile updated successfully',
      data: user
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }
    
    if (error.name === 'ValidationError') {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: error.errors
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to update profile'
    });
  }
});

// Logout (client-side should remove token)
router.post('/logout', (req, res) => {
  // Note: JWT tokens are stateless, so we can't invalidate them on server
  // Client should remove the token from storage
  res.json({
    success: true,
    message: 'Logout successful. Please remove token from client storage.'
  });
});

// Forgot password
router.post('/forgot-password', async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email });

    
    if (!user) {
      // Don't reveal that user doesn't exist
      return res.json({
        success: true,
        message: 'If an account exists with this email, password reset instructions will be sent.'
      });
    }

    // Generate reset token (valid for 1 hour)
    const resetToken = jwt.sign(
      { userId: user._id, action: 'password_reset' },
      config.jwt.secret,
      { expiresIn: '1h' }
    );

    // In production: Send email with reset link
    // For now, return token (in production, never return token in response)
    const resetLink = `${config.app.baseUrl}/reset-password?token=${resetToken}`;

    logger.info(`Password reset requested for ${email}. Reset link: ${resetLink}`);

    res.json({
      success: true,
      message: 'Password reset instructions sent to email',
      // In production, remove this debug info
      debug: { resetLink }
    });

  } catch (error) {
    logger.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: 'Failed to process password reset'
    });
  }
});

// Reset password
router.post('/reset-password', async (req, res) => {
  try {
    const { token, newPassword } = req.body;

    if (!token || !newPassword) {
      return res.status(400).json({
        success: false,
        error: 'Token and new password are required'
      });
    }

    // Verify token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    if (decoded.action !== 'password_reset') {
      return res.status(400).json({
        success: false,
        error: 'Invalid token'
      });
    }

    // Update password
    const user = await User.findById(decoded.userId);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        error: 'User not found'
      });
    }

    user.authentication.password = newPassword;
await user.save();


    res.json({
      success: true,
      message: 'Password reset successful'
    });

  } catch (error) {
    if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
      return res.status(400).json({
        success: false,
        error: 'Invalid or expired token'
      });
    }
    
    res.status(500).json({
      success: false,
      error: 'Failed to reset password'
    });
  }
});

module.exports = router;