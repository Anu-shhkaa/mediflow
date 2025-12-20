const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');
const logger = require('../utils/logger');

const authenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: 'No token provided'
      });
    }

    const token = authHeader.split(' ')[1];
    
    // Verify JWT token
    const decoded = jwt.verify(token, config.jwt.secret);
    
    // Find user
    const user = await User.findById(decoded.userId).select('-authentication.password');
    
    if (!user) {
      return res.status(401).json({
        success: false,
        error: 'User not found'
      });
    }

    // Check if user is active
    if (user.authentication?.isSuspended) {
      return res.status(403).json({
        success: false,
        error: 'Account is suspended'
      });
    }

    // Attach user to request
    req.user = {
      id: user._id,
      email: user.personalInfo.email,
      name: user.personalInfo.name,
      language: user.preferences?.language || 'en'
    };

    // Update last active timestamp
    user.analytics.lastActive = new Date();
    await user.save();

    next();
  } catch (error) {
    if (error.name === 'JsonWebTokenError') {
      return res.status(401).json({
        success: false,
        error: 'Invalid token'
      });
    }
    
    if (error.name === 'TokenExpiredError') {
      return res.status(401).json({
        success: false,
        error: 'Token expired'
      });
    }

    logger.error('Authentication error:', error);
    res.status(500).json({
      success: false,
      error: 'Authentication failed'
    });
  }
};

const optionalAuthenticate = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      
      try {
        const decoded = jwt.verify(token, config.jwt.secret);
        const user = await User.findById(decoded.userId).select('-authentication.password');
        
        if (user && !user.authentication?.isSuspended) {
          req.user = {
            id: user._id,
            email: user.personalInfo.email,
            name: user.personalInfo.name
          };
        }
      } catch (error) {
        // Token is invalid, but that's OK for optional auth
      }
    }
    
    next();
  } catch (error) {
    next();
  }
};

const checkPermission = (requiredPermissions) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return res.status(401).json({
          success: false,
          error: 'Authentication required'
        });
      }

      const user = await User.findById(req.user.id);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          error: 'User not found'
        });
      }

      // Check subscription permissions
      const userPermissions = getUserPermissions(user.subscriptions.currentPlan);
      
      const hasPermission = requiredPermissions.every(permission =>
        userPermissions.includes(permission)
      );

      if (!hasPermission) {
        return res.status(403).json({
          success: false,
          error: 'Insufficient permissions'
        });
      }

      next();
    } catch (error) {
      logger.error('Permission check error:', error);
      res.status(500).json({
        success: false,
        error: 'Permission check failed'
      });
    }
  };
};

// Helper function to get user permissions based on plan
function getUserPermissions(plan) {
  const permissions = {
    free: [
      'scan_prescriptions',
      'view_medications',
      'basic_reminders',
      'voice_assistant'
    ],
    premium: [
      'scan_prescriptions',
      'view_medications',
      'advanced_reminders',
      'voice_assistant',
      'interaction_checking',
      'adherence_reports',
      'emergency_card',
      'priority_support'
    ],
    enterprise: [
      'scan_prescriptions',
      'view_medications',
      'advanced_reminders',
      'voice_assistant',
      'interaction_checking',
      'adherence_reports',
      'emergency_card',
      'priority_support',
      'api_access',
      'custom_integrations',
      'team_management'
    ]
  };

  return permissions[plan] || permissions.free;
}

const rateLimiter = (windowMs = 900000, max = 100) => {
  const requests = new Map();

  return (req, res, next) => {
    const ip = req.ip;
    const now = Date.now();
    
    if (!requests.has(ip)) {
      requests.set(ip, []);
    }
    
    const timestamps = requests.get(ip);
    
    // Remove old timestamps
    const cutoff = now - windowMs;
    const validTimestamps = timestamps.filter(timestamp => timestamp > cutoff);
    
    // Check if limit exceeded
    if (validTimestamps.length >= max) {
      return res.status(429).json({
        success: false,
        error: 'Too many requests. Please try again later.'
      });
    }
    
    // Add current timestamp
    validTimestamps.push(now);
    requests.set(ip, validTimestamps);
    
    // Clean up old entries periodically
    if (Math.random() < 0.01) {
      for (const [key, timestamps] of requests.entries()) {
        const valid = timestamps.filter(timestamp => timestamp > cutoff);
        if (valid.length === 0) {
          requests.delete(key);
        } else {
          requests.set(key, valid);
        }
      }
    }
    
    next();
  };
};

module.exports = {
  authenticate,
  optionalAuthenticate,
  checkPermission,
  rateLimiter
};