const User = require('../models/User');
const { 
  verifyIdToken, 
  createUser, 
  updateUser,
  sendPushNotification 
} = require('../config/firebase');
const jwt = require('jsonwebtoken');
const config = require('../config');
const logger = require('../utils/logger');
const helpers = require('../utils/helpers');

class AuthController {
  async register(req, res) {
    try {
      const { 
        name, 
        email, 
        phone, 
        password, 
        firebaseToken,
        language = 'en',
        deviceToken 
      } = req.body;

      // Validate input
      if (!name || !email || !phone) {
        return res.status(400).json({
          success: false,
          error: 'Name, email, and phone are required'
        });
      }

      // Check if user already exists
      const existingUser = await User.findOne({ 
        $or: [
          { 'personalInfo.email': email.toLowerCase() },
          { 'personalInfo.phone': phone }
        ]
      });

      if (existingUser) {
        return res.status(409).json({
          success: false,
          error: 'User already exists with this email or phone'
        });
      }

      let firebaseUid = null;
      let firebaseError = null;

      // Handle Firebase authentication if token provided
      if (firebaseToken) {
        try {
          const firebaseResult = await verifyIdToken(firebaseToken);
          if (firebaseResult.success) {
            firebaseUid = firebaseResult.uid;
            
            // Check if Firebase user already linked
            const firebaseUser = await User.findOne({ 
              'authentication.firebaseUid': firebaseUid 
            });
            
            if (firebaseUser) {
              return res.status(409).json({
                success: false,
                error: 'Firebase account already linked to another user'
              });
            }
          } else {
            firebaseError = firebaseResult.error;
          }
        } catch (error) {
          firebaseError = error.message;
        }
      }

      // Create Firebase user if no token provided but password is given
      if (!firebaseUid && password) {
        try {
          const firebaseResult = await createUser({
            email,
            phone,
            password,
            name
          });
          
          if (firebaseResult.success) {
            firebaseUid = firebaseResult.uid;
          } else {
            firebaseError = firebaseResult.error;
          }
        } catch (error) {
          firebaseError = error.message;
        }
      }

      // Create user in database
      const user = new User({
        personalInfo: {
          name,
          email: email.toLowerCase(),
          phone,
          registrationDate: new Date()
        },
        preferences: {
          language,
          notifications: {
            medicationReminders: true,
            interactionAlerts: true,
            refillAlerts: true,
            appointmentReminders: true
          },
          accessibility: {
            fontSize: 'medium',
            voiceGuidance: true,
            highContrast: false
          }
        },
        authentication: {
          firebaseUid,
          password: password ? password : null,
          registrationMethod: firebaseUid ? 'firebase' : 'email'
        },
        subscriptions: {
          currentPlan: 'free',
          features: ['basic_reminders', 'prescription_scanning']
        },
        analytics: {
          appVersion: req.headers['app-version'] || '1.0.0',
          deviceInfo: req.headers['user-agent'] || 'Unknown',
          registrationSource: req.headers['origin'] || 'direct'
        }
      });

      // Save device token if provided
      if (deviceToken) {
        user.notificationTokens = [deviceToken];
      }

      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user._id,
          email: user.personalInfo.email,
          name: user.personalInfo.name
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      // Prepare response
      const userResponse = user.toObject();
      delete userResponse.authentication.password;
      delete userResponse.authentication.firebaseUid;
      delete userResponse.notificationTokens;

      // Log registration
      logger.info(`New user registered: ${email}`, {
        userId: user._id,
        method: user.authentication.registrationMethod
      });

      // Send welcome notification if device token exists
      if (deviceToken && firebaseUid) {
        try {
          await sendPushNotification(deviceToken, {
            title: 'Welcome to MediFlow! 🎉',
            body: 'Your health companion is ready to help you manage medications.'
          });
        } catch (notificationError) {
          logger.warn('Welcome notification failed:', notificationError.message);
        }
      }

      res.status(201).json({
        success: true,
        message: 'Registration successful',
        data: {
          user: userResponse,
          token,
          expiresIn: config.jwt.expiresIn,
          firebase: {
            uid: firebaseUid,
            error: firebaseError
          }
        }
      });

    } catch (error) {
      logger.error('Registration error:', error);
      
      if (error.name === 'ValidationError') {
        return res.status(400).json({
          success: false,
          error: 'Validation failed',
          details: error.errors
        });
      }
      
      res.status(500).json({
        success: false,
        error: 'Registration failed. Please try again.'
      });
    }
  }

  async login(req, res) {
    try {
      const { email, password, firebaseToken, deviceToken } = req.body;

      if (!email && !firebaseToken) {
        return res.status(400).json({
          success: false,
          error: 'Email or Firebase token required'
        });
      }

      let user = null;
      let authMethod = '';

      // Firebase authentication
      if (firebaseToken) {
        try {
          const firebaseResult = await verifyIdToken(firebaseToken);
          
          if (firebaseResult.success) {
            user = await User.findOne({ 
              'authentication.firebaseUid': firebaseResult.uid 
            });
            authMethod = 'firebase';
          }
        } catch (error) {
          logger.warn('Firebase token verification failed:', error.message);
        }
      }

      // Email/password authentication
      if (!user && email && password) {
        user = await User.findOne({ 
          'personalInfo.email': email.toLowerCase() 
        });
        
        if (user && user.authentication.password) {
          const isValid = await user.comparePassword(password);
          
          if (!isValid) {
            user = null;
          } else {
            authMethod = 'email';
          }
        }
      }

      // User not found or invalid credentials
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'Invalid credentials'
        });
      }

      // Check if account is locked
      if (user.isLocked()) {
        const lockTime = Math.ceil((user.authentication.lockUntil - Date.now()) / 60000);
        
        return res.status(423).json({
          success: false,
          error: `Account locked. Try again in ${lockTime} minutes.`
        });
      }

      // Reset login attempts on successful login
      user.authentication.loginAttempts = 0;
      user.authentication.lockUntil = null;
      user.authentication.lastLogin = new Date();
      
      // Update device token if provided
      if (deviceToken) {
        if (!user.notificationTokens) {
          user.notificationTokens = [];
        }
        
        if (!user.notificationTokens.includes(deviceToken)) {
          user.notificationTokens.push(deviceToken);
          
          // Limit to 5 devices
          if (user.notificationTokens.length > 5) {
            user.notificationTokens = user.notificationTokens.slice(-5);
          }
        }
      }

      // Update analytics
      user.analytics.lastActive = new Date();
      user.analytics.loginCount = (user.analytics.loginCount || 0) + 1;
      
      await user.save();

      // Generate JWT token
      const token = jwt.sign(
        { 
          userId: user._id,
          email: user.personalInfo.email,
          name: user.personalInfo.name
        },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
      );

      // Prepare response
      const userResponse = user.toObject();
      delete userResponse.authentication.password;
      delete userResponse.authentication.firebaseUid;
      delete userResponse.notificationTokens;

      // Log successful login
      logger.info(`User logged in: ${email}`, {
        userId: user._id,
        method: authMethod
      });

      res.json({
        success: true,
        message: 'Login successful',
        data: {
          user: userResponse,
          token,
          expiresIn: config.jwt.expiresIn,
          authMethod
        }
      });

    } catch (error) {
      logger.error('Login error:', error);
      res.status(500).json({
        success: false,
        error: 'Login failed. Please try again.'
      });
    }
  }

  async getProfile(req, res) {
    try {
      const userId = req.user.id;

      const user = await User.findById(userId)
        .select('-authentication.password -authentication.firebaseUid -notificationTokens');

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
      logger.error('Get profile error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to get profile'
      });
    }
  }

  async updateProfile(req, res) {
    try {
      const userId = req.user.id;
      const updates = req.body;

      // Define allowed updates
      const allowedUpdates = {};
      
      if (updates.name) allowedUpdates['personalInfo.name'] = updates.name;
      if (updates.dateOfBirth) allowedUpdates['personalInfo.dateOfBirth'] = new Date(updates.dateOfBirth);
      if (updates.bloodGroup) allowedUpdates['personalInfo.bloodGroup'] = updates.bloodGroup;
      
      if (updates.chronicConditions) {
        allowedUpdates['medicalProfile.chronicConditions'] = updates.chronicConditions;
      }
      
      if (updates.allergies) {
        allowedUpdates['medicalProfile.allergies'] = updates.allergies;
      }
      
      if (updates.emergencyContact) {
        allowedUpdates['medicalProfile.emergencyContact'] = updates.emergencyContact;
      }
      
      if (updates.language) {
        allowedUpdates['preferences.language'] = updates.language;
      }
      
      if (updates.notifications) {
        allowedUpdates['preferences.notifications'] = updates.notifications;
      }
      
      if (updates.accessibility) {
        allowedUpdates['preferences.accessibility'] = updates.accessibility;
      }

      // Update user
      const user = await User.findByIdAndUpdate(
        userId,
        { $set: allowedUpdates },
        { 
          new: true,
          runValidators: true 
        }
      ).select('-authentication.password -authentication.firebaseUid -notificationTokens');

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Update Firebase profile if Firebase UID exists
      if (user.authentication.firebaseUid && updates.name) {
        try {
          await updateUser(user.authentication.firebaseUid, {
            displayName: updates.name
          });
        } catch (firebaseError) {
          logger.warn('Firebase profile update failed:', firebaseError.message);
        }
      }

      res.json({
        success: true,
        message: 'Profile updated successfully',
        data: user
      });

    } catch (error) {
      logger.error('Update profile error:', error);
      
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
  }

  async changePassword(req, res) {
    try {
      const userId = req.user.id;
      const { currentPassword, newPassword } = req.body;

      if (!currentPassword || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Current and new password are required'
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'New password must be at least 6 characters'
        });
      }

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Verify current password
      const isValid = await user.comparePassword(currentPassword);
      
      if (!isValid) {
        return res.status(401).json({
          success: false,
          error: 'Current password is incorrect'
        });
      }

      // Update password
      user.authentication.password = newPassword;
      await user.save();

      // Update Firebase password if Firebase UID exists
      if (user.authentication.firebaseUid) {
        try {
          await updateUser(user.authentication.firebaseUid, {
            password: newPassword
          });
        } catch (firebaseError) {
          logger.warn('Firebase password update failed:', firebaseError.message);
        }
      }

      res.json({
        success: true,
        message: 'Password changed successfully'
      });

    } catch (error) {
      logger.error('Change password error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to change password'
      });
    }
  }

  async logout(req, res) {
    try {
      const userId = req.user.id;
      const { deviceToken } = req.body;

      // Remove device token if provided
      if (deviceToken) {
        await User.findByIdAndUpdate(userId, {
          $pull: { notificationTokens: deviceToken }
        });
      }

      // Note: JWT tokens are stateless, client should delete the token
      res.json({
        success: true,
        message: 'Logout successful. Please delete the token from client storage.'
      });

    } catch (error) {
      logger.error('Logout error:', error);
      res.status(500).json({
        success: false,
        error: 'Logout failed'
      });
    }
  }

  async deleteAccount(req, res) {
    try {
      const userId = req.user.id;
      const { password } = req.body;

      const user = await User.findById(userId);

      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Verify password for email/password users
      if (user.authentication.password) {
        if (!password) {
          return res.status(400).json({
            success: false,
            error: 'Password required to delete account'
          });
        }

        const isValid = await user.comparePassword(password);
        
        if (!isValid) {
          return res.status(401).json({
            success: false,
            error: 'Incorrect password'
          });
        }
      }

      // Delete Firebase account if exists
      if (user.authentication.firebaseUid) {
        try {
          await deleteUser(user.authentication.firebaseUid);
        } catch (firebaseError) {
          logger.warn('Firebase account deletion failed:', firebaseError.message);
        }
      }

      // Soft delete: mark as deleted instead of removing
      user.authentication.isDeleted = true;
      user.authentication.deletedAt = new Date();
      await user.save();

      // Log account deletion
      logger.info(`Account deleted: ${user.personalInfo.email}`, {
        userId: user._id
      });

      res.json({
        success: true,
        message: 'Account deleted successfully'
      });

    } catch (error) {
      logger.error('Delete account error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to delete account'
      });
    }
  }

  async forgotPassword(req, res) {
    try {
      const { email } = req.body;

      if (!email) {
        return res.status(400).json({
          success: false,
          error: 'Email is required'
        });
      }

      const user = await User.findOne({ 
        'personalInfo.email': email.toLowerCase() 
      });

      if (!user) {
        // Don't reveal that user doesn't exist (security best practice)
        return res.json({
          success: true,
          message: 'If an account exists with this email, reset instructions will be sent.'
        });
      }

      // Generate password reset token (valid for 1 hour)
      const resetToken = jwt.sign(
        { 
          userId: user._id, 
          action: 'password_reset',
          email: user.personalInfo.email
        },
        config.jwt.secret,
        { expiresIn: '1h' }
      );

      // In production: Send email with reset link
      // For demo, we'll return the token (never do this in production!)
      const resetLink = `${config.app.frontendUrl || config.app.baseUrl}/reset-password?token=${resetToken}`;

      logger.info(`Password reset requested for ${email}`, {
        userId: user._id,
        resetLink: resetLink.substring(0, 50) + '...'
      });

      // TODO: Send actual email in production
      // await sendEmail({
      //   to: email,
      //   subject: 'MediFlow - Password Reset',
      //   html: `Click <a href="${resetLink}">here</a> to reset your password.`
      // });

      res.json({
        success: true,
        message: 'Password reset instructions sent to email',
        // Remove this in production!
        debug: { 
          resetToken,
          expiresIn: '1 hour'
        }
      });

    } catch (error) {
      logger.error('Forgot password error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to process password reset'
      });
    }
  }

  async resetPassword(req, res) {
    try {
      const { token, newPassword } = req.body;

      if (!token || !newPassword) {
        return res.status(400).json({
          success: false,
          error: 'Token and new password are required'
        });
      }

      if (newPassword.length < 6) {
        return res.status(400).json({
          success: false,
          error: 'New password must be at least 6 characters'
        });
      }

      // Verify token
      let decoded;
      try {
        decoded = jwt.verify(token, config.jwt.secret);
      } catch (error) {
        if (error.name === 'TokenExpiredError') {
          return res.status(400).json({
            success: false,
            error: 'Reset token has expired'
          });
        }
        return res.status(400).json({
          success: false,
          error: 'Invalid reset token'
        });
      }

      if (decoded.action !== 'password_reset') {
        return res.status(400).json({
          success: false,
          error: 'Invalid token type'
        });
      }

      // Find user
      const user = await User.findById(decoded.userId);
      
      if (!user) {
        return res.status(404).json({
          success: false,
          error: 'User not found'
        });
      }

      // Update password
      user.authentication.password = newPassword;
      await user.save();

      // Update Firebase password if Firebase UID exists
      if (user.authentication.firebaseUid) {
        try {
          await updateUser(user.authentication.firebaseUid, {
            password: newPassword
          });
        } catch (firebaseError) {
          logger.warn('Firebase password update failed:', firebaseError.message);
        }
      }

      // Invalidate all existing tokens (optional)
      // This would require token blacklisting implementation

      logger.info(`Password reset for ${user.personalInfo.email}`, {
        userId: user._id
      });

      res.json({
        success: true,
        message: 'Password reset successful. You can now login with your new password.'
      });

    } catch (error) {
      logger.error('Reset password error:', error);
      res.status(500).json({
        success: false,
        error: 'Failed to reset password'
      });
    }
  }

  async validateToken(req, res) {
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
        .select('-authentication.password -authentication.firebaseUid -notificationTokens');

      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'User not found'
        });
      }

      res.json({
        success: true,
        data: {
          isValid: true,
          user,
          expiresAt: decoded.exp * 1000 // Convert to milliseconds
        }
      });

    } catch (error) {
      if (error.name === 'JsonWebTokenError' || error.name === 'TokenExpiredError') {
        return res.json({
          success: true,
          data: {
            isValid: false,
            reason: error.name === 'TokenExpiredError' ? 'expired' : 'invalid'
          }
        });
      }
      
      logger.error('Token validation error:', error);
      res.status(500).json({
        success: false,
        error: 'Token validation failed'
      });
    }
  }
}

module.exports = new AuthController();