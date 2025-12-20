import AsyncStorage from '@react-native-async-storage/async-storage';
import { STORAGE_KEYS } from '../config/constants';

export const storage = {
  // Basic operations
  setItem: async (key: string, value: string): Promise<void> => {
    try {
      await AsyncStorage.setItem(key, value);
    } catch (error) {
      console.error('Storage set error:', error);
      throw error;
    }
  },

  getItem: async (key: string): Promise<string | null> => {
    try {
      return await AsyncStorage.getItem(key);
    } catch (error) {
      console.error('Storage get error:', error);
      throw error;
    }
  },

  removeItem: async (key: string): Promise<void> => {
    try {
      await AsyncStorage.removeItem(key);
    } catch (error) {
      console.error('Storage remove error:', error);
      throw error;
    }
  },

  // Object operations
  setObject: async <T>(key: string, value: T): Promise<void> => {
    try {
      const jsonValue = JSON.stringify(value);
      await AsyncStorage.setItem(key, jsonValue);
    } catch (error) {
      console.error('Storage set object error:', error);
      throw error;
    }
  },

  getObject: async <T>(key: string): Promise<T | null> => {
    try {
      const jsonValue = await AsyncStorage.getItem(key);
      return jsonValue ? JSON.parse(jsonValue) : null;
    } catch (error) {
      console.error('Storage get object error:', error);
      throw error;
    }
  },

  // Auth specific
  setAuthToken: async (token: string): Promise<void> => {
    await storage.setItem(STORAGE_KEYS.AUTH_TOKEN, token);
  },

  getAuthToken: async (): Promise<string | null> => {
    return await storage.getItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  clearAuthToken: async (): Promise<void> => {
    await storage.removeItem(STORAGE_KEYS.AUTH_TOKEN);
  },

  setUserData: async (user: any): Promise<void> => {
    await storage.setObject(STORAGE_KEYS.USER_DATA, user);
  },

  getUserData: async (): Promise<any | null> => {
    return await storage.getObject(STORAGE_KEYS.USER_DATA);
  },

  clearUserData: async (): Promise<void> => {
    await storage.removeItem(STORAGE_KEYS.USER_DATA);
  },

  // Medications
  setMedications: async (medications: any[]): Promise<void> => {
    await storage.setObject(STORAGE_KEYS.MEDICATIONS, medications);
  },

  getMedications: async (): Promise<any[] | null> => {
    return await storage.getObject<any[]>(STORAGE_KEYS.MEDICATIONS);
  },

  // Clear all app data
  clearAll: async (): Promise<void> => {
    const keys = Object.values(STORAGE_KEYS);
    await AsyncStorage.multiRemove(keys);
  },

  // Check if exists
  exists: async (key: string): Promise<boolean> => {
    const value = await storage.getItem(key);
    return value !== null;
  },
};