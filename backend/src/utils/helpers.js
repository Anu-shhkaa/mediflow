const crypto = require('crypto');

// Generate random string
const generateRandomString = (length = 32) => {
  return crypto.randomBytes(Math.ceil(length / 2))
    .toString('hex')
    .slice(0, length);
};

// Hash data
const hashData = (data, algorithm = 'sha256') => {
  return crypto.createHash(algorithm)
    .update(data)
    .digest('hex');
};

// Generate unique ID
const generateId = (prefix = '') => {
  const timestamp = Date.now().toString(36);
  const random = Math.random().toString(36).substr(2, 9);
  return `${prefix}${timestamp}${random}`;
};

// Format date
const formatDate = (date, format = 'DD/MM/YYYY') => {
  const d = new Date(date);
  const day = d.getDate().toString().padStart(2, '0');
  const month = (d.getMonth() + 1).toString().padStart(2, '0');
  const year = d.getFullYear();
  const hours = d.getHours().toString().padStart(2, '0');
  const minutes = d.getMinutes().toString().padStart(2, '0');

  switch (format) {
    case 'DD/MM/YYYY':
      return `${day}/${month}/${year}`;
    case 'YYYY-MM-DD':
      return `${year}-${month}-${day}`;
    case 'DD/MM/YYYY HH:mm':
      return `${day}/${month}/${year} ${hours}:${minutes}`;
    case 'HH:mm':
      return `${hours}:${minutes}`;
    default:
      return d.toISOString();
  }
};

// Calculate age from date of birth
const calculateAge = (dateOfBirth) => {
  if (!dateOfBirth) return null;
  
  const today = new Date();
  const birthDate = new Date(dateOfBirth);
  
  let age = today.getFullYear() - birthDate.getFullYear();
  const monthDiff = today.getMonth() - birthDate.getMonth();
  
  if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
    age--;
  }
  
  return age;
};

// Validate email
const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
};

// Validate phone number
const validatePhone = (phone) => {
  const regex = /^\+?[1-9]\d{1,14}$/;
  return regex.test(phone);
};

// Truncate text
const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  
  return text.substring(0, maxLength) + '...';
};

// Debounce function
const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

// Throttle function
const throttle = (func, limit) => {
  let inThrottle;
  return function() {
    const args = arguments;
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => inThrottle = false, limit);
    }
  };
};

// Deep clone object
const deepClone = (obj) => {
  if (obj === null || typeof obj !== 'object') return obj;
  if (obj instanceof Date) return new Date(obj.getTime());
  if (obj instanceof Array) return obj.map(item => deepClone(item));
  if (typeof obj === 'object') {
    const clonedObj = {};
    for (const key in obj) {
      if (obj.hasOwnProperty(key)) {
        clonedObj[key] = deepClone(obj[key]);
      }
    }
    return clonedObj;
  }
};

// Get current timestamp
const getTimestamp = () => {
  return Math.floor(Date.now() / 1000);
};

// Sleep/pause execution
const sleep = (ms) => {
  return new Promise(resolve => setTimeout(resolve, ms));
};

// Parse medication frequency
const parseFrequency = (frequency) => {
  const frequencyMap = {
    'od': { times: 1, label: 'Once daily' },
    'bd': { times: 2, label: 'Twice daily' },
    'bid': { times: 2, label: 'Twice daily' },
    'tds': { times: 3, label: 'Three times daily' },
    'tid': { times: 3, label: 'Three times daily' },
    'qid': { times: 4, label: 'Four times daily' },
    'hs': { times: 1, label: 'At bedtime' },
    'sos': { times: 0, label: 'As needed' },
    'prn': { times: 0, label: 'As needed' }
  };

  const lowerFreq = frequency.toLowerCase();
  
  if (frequencyMap[lowerFreq]) {
    return frequencyMap[lowerFreq];
  }

  // Try to extract numeric frequency
  const match = lowerFreq.match(/(\d+)\s*(?:times?\s+a\s+day|daily)/i);
  if (match) {
    const times = parseInt(match[1]);
    return {
      times,
      label: `${times} time${times > 1 ? 's' : ''} daily`
    };
  }

  return { times: 1, label: 'Once daily' };
};

// Generate medication schedule
const generateSchedule = (frequency, startTime = '08:00') => {
  const { times } = parseFrequency(frequency);
  
  if (times === 0) return []; // As needed medications
  
  const schedules = [];
  const [startHour, startMinute] = startTime.split(':').map(Number);
  
  // Calculate interval between doses (approximately)
  const intervalHours = Math.floor(24 / times);
  
  for (let i = 0; i < times; i++) {
    const hour = (startHour + i * intervalHours) % 24;
    const timeString = hour.toString().padStart(2, '0') + ':' + startMinute.toString().padStart(2, '0');
    
    schedules.push({
      time: timeString,
      label: getTimeLabel(timeString)
    });
  }
  
  return schedules.sort((a, b) => a.time.localeCompare(b.time));
};

// Get time label (Morning, Afternoon, etc.)
const getTimeLabel = (timeString) => {
  const [hour] = timeString.split(':').map(Number);
  
  if (hour >= 5 && hour < 12) return 'Morning';
  if (hour >= 12 && hour < 17) return 'Afternoon';
  if (hour >= 17 && hour < 21) return 'Evening';
  return 'Night';
};

// Calculate next dose time
const calculateNextDoseTime = (schedule, lastTaken) => {
  if (!schedule || schedule.length === 0) return null;
  
  const now = new Date();
  const currentTime = now.getHours() * 60 + now.getMinutes();
  
  // Find next scheduled dose today
  for (const dose of schedule) {
    const [hour, minute] = dose.time.split(':').map(Number);
    const doseTime = hour * 60 + minute;
    
    if (doseTime > currentTime) {
      const nextDate = new Date(now);
      nextDate.setHours(hour, minute, 0, 0);
      return nextDate;
    }
  }
  
  // If all doses passed today, return first dose tomorrow
  const [firstHour, firstMinute] = schedule[0].time.split(':').map(Number);
  const tomorrow = new Date(now);
  tomorrow.setDate(tomorrow.getDate() + 1);
  tomorrow.setHours(firstHour, firstMinute, 0, 0);
  
  return tomorrow;
};

module.exports = {
  generateRandomString,
  hashData,
  generateId,
  formatDate,
  calculateAge,
  validateEmail,
  validatePhone,
  truncateText,
  debounce,
  throttle,
  deepClone,
  getTimestamp,
  sleep,
  parseFrequency,
  generateSchedule,
  getTimeLabel,
  calculateNextDoseTime
};