
// Navigation routes
export const ROUTES = {
  LOGIN: 'Login',
  REGISTER: 'Register',
  HOME: 'Home',
  MEDICATIONS: 'Medications',
  MEDICATION_DETAILS: 'MedicationDetails',
  SCAN_PRESCRIPTION: 'ScanPrescription',
  VOICE_ASSISTANT: 'VoiceAssistant',
  SETTINGS: 'Settings',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPassword',
  // Additional routes
  ADD_MEDICATION: 'AddMedication',
  EDIT_MEDICATION: 'EditMedication',
  AI_ASSISTANT: 'AIAssistant',
  REMINDERS: 'Reminders',
  PROFILE: 'Profile',
  EMERGENCY_CARD: 'EmergencyCard',
  ADHERENCE_REPORT: 'AdherenceReport',
  INTERACTION_CHECK: 'InteractionCheck',
} as const;

// Supported languages for voice assistant
export const LANGUAGES = [
  { code: 'en', name: 'English' },
  { code: 'hi', name: 'Hindi' },
  { code: 'mr', name: 'Marathi' },
  { code: 'ta', name: 'Tamil' },
  { code: 'te', name: 'Telugu' },
  { code: 'bn', name: 'Bengali' },
  { code: 'gu', name: 'Gujarati' },
  { code: 'ml', name: 'Malayalam' },
  { code: 'kn', name: 'Kannada' },
] as const;

// Medication configuration
export const MEDICATION_CONFIG = {
  MAX_NAME_LENGTH: 100,
  MAX_INSTRUCTIONS_LENGTH: 500,
  MAX_DOSAGE_LENGTH: 50,
  MAX_TIMES_PER_DAY: 6,
  MAX_DURATION_DAYS: 365,
  REMINDER_BEFORE_MINUTES: 15,
} as const;

// Validation constants
export const VALIDATION = {
  EMAIL_REGEX: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
  PHONE_REGEX: /^[\+]?[1-9][\d]{0,15}$/,
  PASSWORD_MIN_LENGTH: 8,
  NAME_MIN_LENGTH: 2,
  NAME_MAX_LENGTH: 50,
} as const;

// Notification configuration
export const NOTIFICATION_CONFIG = {
  CHANNEL_ID: 'medication-reminders',
  CHANNEL_NAME: 'Medication Reminders',
  CHANNEL_DESCRIPTION: 'Notifications for medication reminders',
} as const;

// Storage keys
export const STORAGE_KEYS = {
  AUTH_TOKEN: '@auth_token',
  USER_DATA: '@user_data',
  MEDICATIONS: '@medications',
  SETTINGS: '@settings',
} as const;

// Error and success messages
export const ERROR_MESSAGES = {
  CAMERA_PERMISSION: 'Camera permission is required',
  IMAGE_PROCESSING_FAILED: 'Failed to process image',
};

export const SUCCESS_MESSAGES = {
  PRESCRIPTION_SCANNED: 'Prescription scanned successfully',
};

// Interaction severity
export const INTERACTION_SEVERITY = {
  HIGH: 'HIGH',
  MEDIUM: 'MEDIUM',
  LOW: 'LOW',
} as const;

// API configuration
export const API_CONFIG = {
  BASE_URL: 'http://192.168.0.118:3000/api', // <- Updated to PC LAN IP
  TIMEOUT: 10000,
  RETRY_ATTEMPTS: 3,
} as const;
