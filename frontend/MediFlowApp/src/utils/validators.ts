export const validators = {
    // Email validation
    isEmail: (email: string): boolean => {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      return emailRegex.test(email);
    },
  
    // Phone number validation (simple)
    isPhone: (phone: string): boolean => {
      const phoneRegex = /^[+]?[1-9][0-9]{7,14}$/;
      return phoneRegex.test(phone.replace(/\s/g, ''));
    },
  
    // Password validation
    isPassword: (password: string): { valid: boolean; errors: string[] } => {
      const errors: string[] = [];
      
      if (password.length < 6) {
        errors.push('Password must be at least 6 characters');
      }
      
      if (!/[A-Z]/.test(password)) {
        errors.push('Password must contain at least one uppercase letter');
      }
      
      if (!/[a-z]/.test(password)) {
        errors.push('Password must contain at least one lowercase letter');
      }
      
      if (!/\d/.test(password)) {
        errors.push('Password must contain at least one number');
      }
      
      return {
        valid: errors.length === 0,
        errors,
      };
    },
  
    // Name validation
    isName: (name: string): boolean => {
      return name.length >= 2 && name.length <= 50;
    },
  
    // Age validation
    isAge: (age: number): boolean => {
      return age >= 0 && age <= 150;
    },
  
    // Dosage validation
    isDosage: (value: number, unit: string): boolean => {
      if (value <= 0) return false;
      
      const maxValues: Record<string, number> = {
        'mg': 10000,
        'g': 100,
        'ml': 5000,
        'tablet': 20,
        'capsule': 20,
        'drop': 100,
      };
      
      const max = maxValues[unit] || 10000;
      return value <= max;
    },
  
    // Time validation (HH:MM format)
    isTime: (time: string): boolean => {
      const timeRegex = /^([01]?[0-9]|2[0-3]):[0-5][0-9]$/;
      return timeRegex.test(time);
    },
  
    // Date validation (YYYY-MM-DD format)
    isDate: (date: string): boolean => {
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/;
      if (!dateRegex.test(date)) return false;
      
      const d = new Date(date);
      return d instanceof Date && !isNaN(d.getTime());
    },
  
    // URL validation
    isURL: (url: string): boolean => {
      try {
        new URL(url);
        return true;
      } catch {
        return false;
      }
    },
  
    // Number validation
    isNumber: (value: any): boolean => {
      return !isNaN(parseFloat(value)) && isFinite(value);
    },
  
    // Required field validation
    isRequired: (value: any): boolean => {
      if (typeof value === 'string') {
        return value.trim().length > 0;
      }
      if (Array.isArray(value)) {
        return value.length > 0;
      }
      return value !== null && value !== undefined;
    },
  
    // Medication frequency validation
    isValidFrequency: (frequency: string): boolean => {
      const validFrequencies = [
        'once_daily',
        'twice_daily',
        'three_times_daily',
        'four_times_daily',
        'every_4_hours',
        'every_6_hours',
        'every_8_hours',
        'every_12_hours',
        'as_needed',
        'at_bedtime',
      ];
      return validFrequencies.includes(frequency);
    },
  
    // Validate medication object
    validateMedication: (medication: any): { valid: boolean; errors: string[] } => {
      const errors: string[] = [];
  
      if (!validators.isRequired(medication.name)) {
        errors.push('Medication name is required');
      }
  
      if (!medication.dosage || !validators.isNumber(medication.dosage.value)) {
        errors.push('Valid dosage value is required');
      }
  
      if (!medication.dosage || !validators.isRequired(medication.dosage.unit)) {
        errors.push('Dosage unit is required');
      }
  
      if (!validators.isRequired(medication.frequency)) {
        errors.push('Frequency is required');
      }
  
      if (!medication.startDate || !validators.isDate(medication.startDate)) {
        errors.push('Valid start date is required');
      }
  
      return {
        valid: errors.length === 0,
        errors,
      };
    },
  };
  
  export default validators;