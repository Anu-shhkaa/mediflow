// Application Constants
module.exports = {
  // Application Info
  APP_NAME: 'MediFlow',
  APP_VERSION: '1.0.0',
  APP_DESCRIPTION: 'Smart Prescription Understanding Application',
  
  // Status Codes
  STATUS: {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    PENDING: 'pending',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
    FAILED: 'failed',
    PROCESSING: 'processing',
    DISCONTINUED: 'discontinued'
  },
  
  // Medication Constants
  MEDICATION: {
    FORMS: ['tablet', 'capsule', 'syrup', 'injection', 'ointment', 'inhaler', 'drops', 'patch', 'suppository', 'other'],
    UNITS: ['mg', 'g', 'ml', 'mcg', 'IU', 'units', 'puffs', 'drops', 'patch'],
    FREQUENCIES: {
      OD: 'Once daily',
      BD: 'Twice daily',
      TDS: 'Three times daily',
      QID: 'Four times daily',
      HS: 'At bedtime',
      SOS: 'As needed',
      PRN: 'As needed',
      QW: 'Once weekly',
      BIW: 'Twice weekly',
      TIW: 'Three times weekly',
      QOD: 'Every other day'
    },
    ROUTES: ['oral', 'topical', 'inhalation', 'injection', 'rectal', 'vaginal', 'sublingual', 'transdermal']
  },
  
  // Interaction Severity Levels
  INTERACTION_SEVERITY: {
    HIGH: 'high',
    MODERATE: 'medium',
    LOW: 'low',
    NONE: 'none'
  },
  
  // User Roles
  ROLES: {
    PATIENT: 'patient',
    DOCTOR: 'doctor',
    PHARMACIST: 'pharmacist',
    ADMIN: 'admin',
    CAREGIVER: 'caregiver'
  },
  
  // Subscription Plans
  PLANS: {
    FREE: 'free',
    PREMIUM: 'premium',
    ENTERPRISE: 'enterprise'
  },
  
  // Plan Features
  FEATURES: {
    FREE: [
      'basic_reminders',
      'prescription_scanning',
      'medication_tracking',
      'basic_interaction_checking',
      'voice_assistant'
    ],
    PREMIUM: [
      'basic_reminders',
      'prescription_scanning',
      'medication_tracking',
      'advanced_interaction_checking',
      'voice_assistant',
      'adherence_reports',
      'emergency_card',
      'multilingual_support',
      'priority_support',
      'no_ads'
    ],
    ENTERPRISE: [
      'basic_reminders',
      'prescription_scanning',
      'medication_tracking',
      'advanced_interaction_checking',
      'voice_assistant',
      'adherence_reports',
      'emergency_card',
      'multilingual_support',
      'priority_support',
      'no_ads',
      'api_access',
      'custom_integrations',
      'team_management',
      'custom_branding',
      'sla_support'
    ]
  },
  
  // Plan Limits
  LIMITS: {
    FREE: {
      prescriptions_per_month: 10,
      medications: 15,
      reminders: 5,
      storage_mb: 100,
      support: 'community'
    },
    PREMIUM: {
      prescriptions_per_month: 100,
      medications: 50,
      reminders: 20,
      storage_mb: 1024,
      support: 'email_priority'
    },
    ENTERPRISE: {
      prescriptions_per_month: 1000,
      medications: 500,
      reminders: 100,
      storage_mb: 10240,
      support: 'dedicated'
    }
  },
  
  // Notification Types
  NOTIFICATION_TYPES: {
    MEDICATION_REMINDER: 'medication_reminder',
    MISSED_DOSE: 'missed_dose',
    REFILL_REMINDER: 'refill_reminder',
    INTERACTION_ALERT: 'interaction_alert',
    APPOINTMENT_REMINDER: 'appointment_reminder',
    ADHERENCE_REPORT: 'adherence_report',
    EMERGENCY_ALERT: 'emergency_alert',
    WELCOME: 'welcome',
    SYSTEM: 'system'
  },
  
  // Languages Supported
  LANGUAGES: [
    { code: 'en', name: 'English', nativeName: 'English' },
    { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
    { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
    { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
    { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
    { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
    { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
    { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
    { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' },
    { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ' },
    { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ' }
  ],
  
  // Time Formats
  TIME_FORMATS: {
    DISPLAY: 'h:mm A',
    STORAGE: 'HH:mm',
    FULL: 'YYYY-MM-DD HH:mm:ss',
    DATE_ONLY: 'YYYY-MM-DD',
    HUMAN: 'MMMM Do, YYYY'
  },
  
  // Adherence Levels
  ADHERENCE_LEVELS: {
    EXCELLENT: { min: 95, label: 'Excellent', color: '#4CAF50' },
    GOOD: { min: 80, label: 'Good', color: '#8BC34A' },
    FAIR: { min: 60, label: 'Fair', color: '#FFC107' },
    POOR: { min: 0, label: 'Poor', color: '#F44336' }
  },
  
  // Stock Status
  STOCK_STATUS: {
    SUFFICIENT: { min: 7, label: 'Sufficient', color: '#4CAF50' },
    LOW: { min: 3, label: 'Low', color: '#FF9800' },
    CRITICAL: { min: 1, label: 'Critical', color: '#FF5722' },
    OUT: { min: 0, label: 'Out of Stock', color: '#F44336' }
  },
  
  // OCR Confidence Levels
  OCR_CONFIDENCE: {
    HIGH: { min: 80, label: 'High' },
    MEDIUM: { min: 60, label: 'Medium' },
    LOW: { min: 0, label: 'Low' }
  },
  
  // Emergency Contact Types
  EMERGENCY_CONTACT_TYPES: {
    FAMILY: 'family',
    FRIEND: 'friend',
    DOCTOR: 'doctor',
    NEIGHBOR: 'neighbor',
    OTHER: 'other'
  },
  
  // Blood Groups
  BLOOD_GROUPS: ['A+', 'A-', 'B+', 'B-', 'AB+', 'AB-', 'O+', 'O-', 'Unknown'],
  
  // Allergen Types
  ALLERGEN_TYPES: ['drug', 'food', 'environmental', 'other'],
  
  // Severity Levels
  SEVERITY_LEVELS: ['mild', 'moderate', 'severe'],
  
  // Chronic Condition Status
  CONDITION_STATUS: ['active', 'in-remission', 'resolved', 'monitoring'],
  
  // File Upload Limits
  UPLOAD_LIMITS: {
    MAX_FILE_SIZE: 10 * 1024 * 1024, // 10MB
    ALLOWED_MIME_TYPES: [
      'image/jpeg',
      'image/jpg',
      'image/png',
      'image/webp',
      'application/pdf'
    ],
    MAX_FILES_PER_USER: 100
  },
  
  // Cache TTL (in seconds)
  CACHE_TTL: {
    SHORT: 300,      // 5 minutes
    MEDIUM: 3600,    // 1 hour
    LONG: 86400,     // 24 hours
    VERY_LONG: 604800 // 1 week
  },
  
  // Rate Limiting
  RATE_LIMITS: {
    AUTH: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 5
    },
    API: {
      windowMs: 15 * 60 * 1000, // 15 minutes
      max: 100
    },
    OCR: {
      windowMs: 60 * 60 * 1000, // 1 hour
      max: 50
    }
  },
  
  // API Response Codes
  RESPONSE_CODES: {
    SUCCESS: 200,
    CREATED: 201,
    BAD_REQUEST: 400,
    UNAUTHORIZED: 401,
    FORBIDDEN: 403,
    NOT_FOUND: 404,
    CONFLICT: 409,
    TOO_MANY_REQUESTS: 429,
    INTERNAL_ERROR: 500,
    SERVICE_UNAVAILABLE: 503
  },
  
  // Error Messages
  ERROR_MESSAGES: {
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    MEDICATION_NOT_FOUND: 'Medication not found',
    PRESCRIPTION_NOT_FOUND: 'Prescription not found',
    INVALID_TOKEN: 'Invalid or expired token',
    PERMISSION_DENIED: 'You do not have permission to perform this action',
    RATE_LIMITED: 'Too many requests. Please try again later.',
    SERVICE_ERROR: 'Service temporarily unavailable. Please try again later.',
    VALIDATION_ERROR: 'Validation failed. Please check your input.',
    DUPLICATE_ENTRY: 'Record already exists',
    INSUFFICIENT_STOCK: 'Insufficient stock available',
    FILE_TOO_LARGE: 'File size exceeds limit',
    UNSUPPORTED_FILE_TYPE: 'File type not supported'
  },
  
  // Success Messages
  SUCCESS_MESSAGES: {
    REGISTERED: 'Registration successful',
    LOGGED_IN: 'Login successful',
    LOGGED_OUT: 'Logout successful',
    PROFILE_UPDATED: 'Profile updated successfully',
    MEDICATION_ADDED: 'Medication added successfully',
    MEDICATION_UPDATED: 'Medication updated successfully',
    MEDICATION_DELETED: 'Medication discontinued successfully',
    PRESCRIPTION_PROCESSED: 'Prescription processed successfully',
    REMINDER_SET: 'Reminder set successfully',
    PASSWORD_CHANGED: 'Password changed successfully',
    ACCOUNT_DELETED: 'Account deleted successfully'
  },
  
  // Validation Regex Patterns
  REGEX_PATTERNS: {
    EMAIL: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
    PHONE: /^\+?[1-9]\d{1,14}$/,
    TIME_24HR: /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]$/,
    TIME_12HR: /^(1[0-2]|0?[1-9]):[0-5][0-9] (AM|PM)$/i,
    DATE_YYYY_MM_DD: /^\d{4}-\d{2}-\d{2}$/,
    ZIP_CODE: /^\d{5,6}$/,
    ONLY_LETTERS: /^[A-Za-z\s]+$/,
    ONLY_NUMBERS: /^\d+$/,
    ALPHA_NUMERIC: /^[A-Za-z0-9\s]+$/
  },
  
  // Default Values
  DEFAULTS: {
    LANGUAGE: 'en',
    TIMEZONE: 'Asia/Kolkata',
    PAGE_SIZE: 10,
    RETRY_ATTEMPTS: 3,
    SESSION_TIMEOUT: 30 * 60 * 1000, // 30 minutes
    REMINDER_OFFSET: 15 * 60 * 1000, // 15 minutes before
    REFILL_THRESHOLD: 3, // days
    ADHERENCE_THRESHOLD: 80 // percentage
  }
};