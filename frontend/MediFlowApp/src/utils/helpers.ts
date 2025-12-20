import { Platform } from 'react-native';

export const helpers = {
  // Platform detection
  isIOS: Platform.OS === 'ios',
  isAndroid: Platform.OS === 'android',
  isWeb: Platform.OS === 'web',

  // Device info
  isTablet: () => {
    // Simple tablet detection (can be enhanced)
    const { width, height } = require('react-native').Dimensions.get('window');
    return Math.min(width, height) >= 600;
  },

  // Number formatting
  formatNumber: (num: number, decimals: number = 2): string => {
    return num.toFixed(decimals).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
  },

  // Currency formatting
  formatCurrency: (amount: number, currency: string = '₹'): string => {
    return `${currency}${helpers.formatNumber(amount)}`;
  },

  // Percentage formatting
  formatPercentage: (value: number, decimals: number = 1): string => {
    return `${value.toFixed(decimals)}%`;
  },

  // String manipulation
  capitalizeWords: (str: string): string => {
    return str
      .split(' ')
      .map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(' ');
  },

  truncate: (str: string, maxLength: number, suffix: string = '...'): string => {
    if (str.length <= maxLength) return str;
    return str.substring(0, maxLength - suffix.length) + suffix;
  },

  // Array utilities
  chunkArray: <T>(array: T[], size: number): T[][] => {
    const chunks: T[][] = [];
    for (let i = 0; i < array.length; i += size) {
      chunks.push(array.slice(i, i + size));
    }
    return chunks;
  },

  // Object utilities
  deepClone: <T>(obj: T): T => {
    return JSON.parse(JSON.stringify(obj));
  },

  mergeObjects: <T extends object>(target: T, source: Partial<T>): T => {
    return { ...target, ...source };
  },

  // Date utilities
  getDaysBetween: (startDate: Date, endDate: Date): number => {
    const diffTime = Math.abs(endDate.getTime() - startDate.getTime());
    return Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  },

  addDays: (date: Date, days: number): Date => {
    const result = new Date(date);
    result.setDate(result.getDate() + days);
    return result;
  },

  // Color utilities
  hexToRgba: (hex: string, alpha: number = 1): string => {
    const r = parseInt(hex.slice(1, 3), 16);
    const g = parseInt(hex.slice(3, 5), 16);
    const b = parseInt(hex.slice(5, 7), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  },

  lightenColor: (hex: string, percent: number): string => {
    const num = parseInt(hex.replace('#', ''), 16);
    const amt = Math.round(2.55 * percent);
    const R = (num >> 16) + amt;
    const G = (num >> 8 & 0x00FF) + amt;
    const B = (num & 0x0000FF) + amt;
    
    return '#' + (
      0x1000000 +
      (R < 255 ? R < 1 ? 0 : R : 255) * 0x10000 +
      (G < 255 ? G < 1 ? 0 : G : 255) * 0x100 +
      (B < 255 ? B < 1 ? 0 : B : 255)
    ).toString(16).slice(1);
  },

  // Storage utilities
  generateId: (): string => {
    return 'id_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
  },

  // Network utilities
  isOnline: async (): Promise<boolean> => {
    try {
      const response = await fetch('https://www.google.com', {
        method: 'HEAD',
        cache: 'no-cache',
      });
      return response.ok;
    } catch {
      return false;
    }
  },

  // File utilities
  getFileExtension: (filename: string): string => {
    return filename.slice((filename.lastIndexOf('.') - 1 >>> 0) + 2);
  },

  formatFileSize: (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  },

  // Medication utilities
  calculateNextRefillDate: (
    currentStock: number,
    dailyUsage: number,
    bufferDays: number = 3
  ): Date => {
    const daysRemaining = Math.floor(currentStock / dailyUsage);
    const refillDate = new Date();
    refillDate.setDate(refillDate.getDate() + (daysRemaining - bufferDays));
    return refillDate;
  },

  calculateAdherence: (
    dosesTaken: number,
    dosesScheduled: number
  ): number => {
    if (dosesScheduled === 0) return 100;
    return Math.round((dosesTaken / dosesScheduled) * 100);
  },
};

export default helpers;