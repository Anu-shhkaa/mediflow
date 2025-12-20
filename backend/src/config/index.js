require('dotenv').config();

const config = {
  // App Configuration
  app: {
    name: process.env.APP_NAME || 'MediFlow',
    version: process.env.APP_VERSION || '1.0.0',
    env: process.env.NODE_ENV || 'development',
    port: process.env.PORT || 3000,
    baseUrl: process.env.BASE_URL || 'http://localhost:3000',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:19006',
    apiPrefix: '/api/v1',
    isProduction: process.env.NODE_ENV === 'production',
    isDevelopment: process.env.NODE_ENV === 'development' || !process.env.NODE_ENV
  },
  
  // Database Configuration
  database: {
    uri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mediflow',
    options: {
      useNewUrlParser: true,
      useUnifiedTopology: true,
      maxPoolSize: 10,
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 45000
    },
    testUri: process.env.MONGODB_TEST_URI || 'mongodb://localhost:27017/mediflow_test'
  },
  
  // JWT Configuration
  jwt: {
    secret: process.env.JWT_SECRET || 'mediflow_dev_secret_change_in_production',
    expiresIn: process.env.JWT_EXPIRE || '7d',
    refreshSecret: process.env.JWT_REFRESH_SECRET || 'mediflow_refresh_secret_change_in_production',
    refreshExpiresIn: process.env.JWT_REFRESH_EXPIRE || '30d'
  },
  
  // Firebase Configuration
  firebase: {
    projectId: process.env.FIREBASE_PROJECT_ID,
    privateKey: process.env.FIREBASE_PRIVATE_KEY ? 
      process.env.FIREBASE_PRIVATE_KEY.replace(/\\n/g, '\n') : null,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    databaseUrl: process.env.FIREBASE_DATABASE_URL,
    storageBucket: process.env.FIREBASE_STORAGE_BUCKET
  },
  
  // Google Cloud Configuration
  google: {
    projectId: process.env.GOOGLE_CLOUD_PROJECT_ID,
    credentialsPath: process.env.GOOGLE_APPLICATION_CREDENTIALS,
    vision: {
      apiKey: process.env.GOOGLE_VISION_API_KEY,
      maxResults: 10
    },
    storage: {
      bucket: process.env.GOOGLE_CLOUD_STORAGE_BUCKET || 'mediflow-prescriptions',
      signedUrlExpiry: 15 * 60 * 1000 // 15 minutes
    }
  },
  
  // OCR Configuration
  ocr: {
    engine: process.env.OCR_ENGINE || 'google-vision', // 'google-vision', 'tesseract', 'easyocr'
    confidenceThreshold: parseFloat(process.env.OCR_CONFIDENCE_THRESHOLD) || 70,
    supportedLanguages: ['en', 'hi', 'bn', 'ta', 'te', 'mr', 'gu', 'ml', 'kn'],
    tesseract: {
      path: process.env.TESSERACT_PATH || './models/ocr',
      languages: process.env.TESSERACT_LANGUAGES || 'eng+hin+ben+tam+tel+mar+guj+kan+mal'
    }
  },
  
  // AI Configuration
  ai: {
    model: process.env.AI_MODEL || 'gpt4all',
    gpt4all: {
      modelPath: process.env.GPT4ALL_MODEL_PATH || './models/ai/ggml-gpt4all-j-v1.3-groovy.bin',
      maxTokens: 150,
      temperature: 0.3,
      contextWindow: 2048
    },
    huggingface: {
      apiKey: process.env.HUGGINGFACE_API_KEY,
      model: process.env.HUGGINGFACE_MODEL || 'microsoft/DialoGPT-medium'
    }
  },
  
  // Translation Configuration
  translation: {
    service: process.env.TRANSLATION_SERVICE || 'libretranslate', // 'libretranslate', 'google', 'local'
    libretranslate: {
      url: process.env.LIBRETRANSLATE_URL || 'http://localhost:5000',
      apiKey: process.env.LIBRETRANSLATE_API_KEY
    },
    google: {
      apiKey: process.env.GOOGLE_TRANSLATE_API_KEY,
      projectId: process.env.GOOGLE_TRANSLATE_PROJECT_ID
    },
    supportedLanguages: [
      { code: 'en', name: 'English', nativeName: 'English' },
      { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी' },
      { code: 'bn', name: 'Bengali', nativeName: 'বাংলা' },
      { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்' },
      { code: 'te', name: 'Telugu', nativeName: 'తెలుగు' },
      { code: 'mr', name: 'Marathi', nativeName: 'मराठी' },
      { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી' },
      { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം' },
      { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ' }
    ],
    defaultLanguage: 'en'
  },
  
  // Notification Configuration
  notifications: {
    expo: {
      accessToken: process.env.EXPO_ACCESS_TOKEN
    },
    fcm: {
      serverKey: process.env.FCM_SERVER_KEY
    },
    apns: {
      keyId: process.env.APNS_KEY_ID,
      teamId: process.env.APNS_TEAM_ID,
      key: process.env.APNS_KEY
    },
    reminderOffset: 15 * 60 * 1000, // 15 minutes before
    maxDevicesPerUser: 5
  },
  
  // Email Configuration
  email: {
    service: process.env.EMAIL_SERVICE || 'gmail',
    host: process.env.EMAIL_HOST || 'smtp.gmail.com',
    port: parseInt(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === 'true',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD
    },
    from: process.env.EMAIL_FROM || 'MediFlow <noreply@mediflow.com>'
  },
  
  // SMS Configuration (Twilio)
  sms: {
    provider: process.env.SMS_PROVIDER || 'twilio',
    twilio: {
      accountSid: process.env.TWILIO_ACCOUNT_SID,
      authToken: process.env.TWILIO_AUTH_TOKEN,
      phoneNumber: process.env.TWILIO_PHONE_NUMBER
    }
  },
  
  // File Upload Configuration
  upload: {
    maxSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB
    allowedTypes: (process.env.ALLOWED_FILE_TYPES || 'image/jpeg,image/png,image/webp,application/pdf').split(','),
    directory: process.env.UPLOAD_DIRECTORY || './uploads',
    tempDirectory: process.env.TEMP_DIRECTORY || './temp'
  },
  
  // Rate Limiting Configuration
  rateLimit: {
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX) || 100, // 100 requests per window
    message: 'Too many requests from this IP, please try again later.'
  },
  
  // Cache Configuration
  cache: {
    ttl: parseInt(process.env.CACHE_TTL) || 300, // 5 minutes in seconds
    checkperiod: parseInt(process.env.CACHE_CHECKPERIOD) || 60, // 1 minute
    useRedis: process.env.REDIS_URL ? true : false,
    redis: {
      url: process.env.REDIS_URL,
      password: process.env.REDIS_PASSWORD,
      tls: process.env.REDIS_TLS === 'true'
    }
  },
  
  // Security Configuration
  security: {
    bcryptRounds: parseInt(process.env.BCRYPT_ROUNDS) || 10,
    sessionTimeout: parseInt(process.env.SESSION_TIMEOUT) || 30 * 60 * 1000, // 30 minutes
    maxLoginAttempts: parseInt(process.env.MAX_LOGIN_ATTEMPTS) || 5,
    lockoutTime: parseInt(process.env.LOCKOUT_TIME) || 15 * 60 * 1000, // 15 minutes
    corsOrigins: (process.env.CORS_ORIGINS || 'http://localhost:19006,http://localhost:3000,exp://localhost:19000').split(',')
  },
  
  // Analytics Configuration
  analytics: {
    enabled: process.env.ANALYTICS_ENABLED === 'true',
    mixpanel: {
      token: process.env.MIXPANEL_TOKEN
    },
    googleAnalytics: {
      trackingId: process.env.GA_TRACKING_ID
    }
  },
  
  // Monitoring Configuration
  monitoring: {
    sentry: {
      dsn: process.env.SENTRY_DSN
    },
    newRelic: {
      licenseKey: process.env.NEW_RELIC_LICENSE_KEY,
      appName: process.env.NEW_RELIC_APP_NAME || 'MediFlow Backend'
    }
  },
  
  // Business Configuration
  business: {
    subscriptionPlans: {
      free: {
        name: 'Free',
        price: 0,
        features: ['basic_reminders', 'prescription_scanning', 'medication_tracking', 'basic_interaction_checking', 'voice_assistant'],
        limits: {
          prescriptions_per_month: 10,
          medications: 15,
          reminders: 5,
          storage_mb: 100
        }
      },
      premium: {
        name: 'Premium',
        price: 499, // INR per month
        features: ['advanced_reminders', 'interaction_checking', 'adherence_reports', 'emergency_card', 'multilingual_support'],
        limits: {
          prescriptions_per_month: 100,
          medications: 50,
          reminders: 20,
          storage_mb: 1024
        }
      },
      enterprise: {
        name: 'Enterprise',
        price: 2999, // INR per month
        features: ['api_access', 'custom_integrations', 'team_management', 'custom_branding', 'sla_support'],
        limits: {
          prescriptions_per_month: 1000,
          medications: 500,
          reminders: 100,
          storage_mb: 10240
        }
      }
    },
    revenue: {
      affiliateCommission: parseFloat(process.env.AFFILIATE_COMMISSION) || 0.05, // 5%
      b2bPricing: parseFloat(process.env.B2B_PRICING) || 9999 // INR per year
    }
  },
  
  // Logging Configuration
  logging: {
    level: process.env.LOG_LEVEL || 'info',
    directory: process.env.LOG_DIRECTORY || './logs',
    maxFiles: parseInt(process.env.LOG_MAX_FILES) || 5,
    maxSize: parseInt(process.env.LOG_MAX_SIZE) || 5 * 1024 * 1024 // 5MB
  },
  
  // Feature Flags
  features: {
    enableOCR: process.env.ENABLE_OCR !== 'false',
    enableAI: process.env.ENABLE_AI !== 'false',
    enableTranslation: process.env.ENABLE_TRANSLATION !== 'false',
    enableNotifications: process.env.ENABLE_NOTIFICATIONS !== 'false',
    enableVoice: process.env.ENABLE_VOICE !== 'false',
    enableOffline: process.env.ENABLE_OFFLINE !== 'false',
    enableEmergencyCard: process.env.ENABLE_EMERGENCY_CARD !== 'false'
  }
};

// Validate required configurations in production
if (config.app.isProduction) {
  const requiredFields = [
    'MONGODB_URI',
    'JWT_SECRET',
    'BASE_URL'
  ];
  
  const missingFields = requiredFields.filter(field => !process.env[field]);
  
  if (missingFields.length > 0) {
    console.error('❌ Missing required environment variables:', missingFields);
    console.error('Please check your .env file');
    process.exit(1);
  }
}

// Helper functions
config.getDatabaseUri = () => {
  return config.app.isProduction ? config.database.uri : config.database.testUri;
};

config.isFeatureEnabled = (featureName) => {
  return config.features[featureName] !== false;
};

config.getSupportedLanguage = (languageCode) => {
  return config.translation.supportedLanguages.find(
    lang => lang.code === languageCode
  ) || config.translation.supportedLanguages[0];
};

config.getSubscriptionPlan = (planName) => {
  return config.business.subscriptionPlans[planName] || config.business.subscriptionPlans.free;
};

module.exports = config;