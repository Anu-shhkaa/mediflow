const Joi = require('joi');
const mongoose = require('mongoose');

// Common validation schemas
const schemas = {
  userRegistration: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    phone: Joi.string().pattern(/^\+?[1-9]\d{1,14}$/).required(),
    password: Joi.string().min(6).optional(),
    firebaseToken: Joi.string().optional(),
    language: Joi.string().valid('en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'ml', 'kn').default('en')
  }),

  userLogin: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().min(6).optional(),
    firebaseToken: Joi.string().optional()
  }),

  prescriptionUpload: Joi.object({
    imageBase64: Joi.string().required(),
    language: Joi.string().valid('en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'ml', 'kn').default('en'),
    metadata: Joi.object({
      fileName: Joi.string(),
      mimeType: Joi.string(),
      source: Joi.string().valid('camera', 'gallery', 'upload')
    }).optional()
  }),

  medication: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    genericName: Joi.string().optional(),
    dosage: Joi.object({
      quantity: Joi.number().positive().required(),
      unit: Joi.string().required()
    }).required(),
    frequency: Joi.string().required(),
    instructions: Joi.string().optional(),
    startDate: Joi.date().optional(),
    endDate: Joi.date().optional(),
    schedule: Joi.array().items(
      Joi.object({
        time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
        enabled: Joi.boolean().default(true)
      })
    ).optional()
  }),

  aiQuestion: Joi.object({
    question: Joi.string().min(3).max(500).required(),
    language: Joi.string().valid('en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'ml', 'kn').default('en')
  }),

  reminder: Joi.object({
    medicationId: Joi.string().custom(validateObjectId).required(),
    time: Joi.string().pattern(/^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/).required(),
    type: Joi.string().valid('notification', 'alarm', 'both').default('notification'),
    enabled: Joi.boolean().default(true)
  })
};

// Custom validation for MongoDB ObjectId
function validateObjectId(value, helpers) {
  if (!mongoose.Types.ObjectId.isValid(value)) {
    return helpers.error('any.invalid');
  }
  return value;
}

// Validation middleware
const validate = (schema, property = 'body') => {
  return (req, res, next) => {
    const { error } = schemas[schema].validate(req[property], {
      abortEarly: false,
      allowUnknown: true
    });

    if (error) {
      const errors = error.details.map(detail => ({
        field: detail.path.join('.'),
        message: detail.message
      }));

      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors
      });
    }

    next();
  };
};

// Validate MongoDB ObjectId parameter
const validateObjectIdParam = (paramName) => {
  return (req, res, next) => {
    const id = req.params[paramName];
    
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid ${paramName} ID format`
      });
    }
    
    next();
  };
};

// Validate image upload
const validateImageUpload = (req, res, next) => {
  const { imageBase64 } = req.body;
  
  if (!imageBase64) {
    return res.status(400).json({
      success: false,
      error: 'No image provided'
    });
  }

  // Check if it's valid base64
  if (!/^data:image\/[a-zA-Z]+;base64,/.test(imageBase64)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid image format. Must be base64 encoded image.'
    });
  }

  // Check size (max 10MB)
  const base64Data = imageBase64.replace(/^data:image\/\w+;base64,/, '');
  const buffer = Buffer.from(base64Data, 'base64');
  
  if (buffer.length > 10 * 1024 * 1024) {
    return res.status(400).json({
      success: false,
      error: 'Image size exceeds 10MB limit'
    });
  }

  next();
};

// Validate prescription verification
const validatePrescriptionVerification = (req, res, next) => {
  const { corrections } = req.body;
  
  if (corrections && Array.isArray(corrections)) {
    for (const correction of corrections) {
      if (!correction.field || !correction.correctedValue) {
        return res.status(400).json({
          success: false,
          error: 'Each correction must have field and correctedValue'
        });
      }
    }
  }

  next();
};

// Sanitize input (basic XSS protection)
const sanitizeInput = (req, res, next) => {
  const sanitize = (obj) => {
    for (const key in obj) {
      if (typeof obj[key] === 'string') {
        obj[key] = obj[key]
          .replace(/</g, '&lt;')
          .replace(/>/g, '&gt;')
          .replace(/"/g, '&quot;')
          .replace(/'/g, '&#x27;')
          .replace(/\//g, '&#x2F;');
      } else if (typeof obj[key] === 'object' && obj[key] !== null) {
        sanitize(obj[key]);
      }
    }
  };

  if (req.body) sanitize(req.body);
  if (req.query) sanitize(req.query);
  
  next();
};

module.exports = {
  validate,
  validateObjectId: validateObjectIdParam,
  validateImageUpload,
  validatePrescriptionVerification,
  sanitizeInput,
  schemas
};