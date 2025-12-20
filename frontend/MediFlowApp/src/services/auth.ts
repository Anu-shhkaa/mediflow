import AsyncStorage from '@react-native-async-storage/async-storage';
import { apiService } from './api';
import { STORAGE_KEYS } from '../config/constants';

export interface User {
  _id: string;
  personalInfo: {
    name: string;
    email: string;
    phone: string;
    dateOfBirth?: string;
    bloodGroup?: string;
  };
  preferences: {
    language: string;
    notifications: {
      medicationReminders: boolean;
      interactionAlerts: boolean;
      refillAlerts: boolean;
    };
  };
  subscriptions: {
    currentPlan: string;
  };
  createdAt: string;
}

export interface AuthResponse {
  success: boolean;
  data: {
    user: User;
    token: string;
    expiresIn: string;
  };
}

class AuthService {
  private currentUser: User | null = null;
  private token: string | null = null;

  // Initialize service
  async initialize() {
    try {
      const [token, userData] = await Promise.all([
        AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN),
        AsyncStorage.getItem(STORAGE_KEYS.USER_DATA),
      ]);

      if (token && userData) {
        this.token = token;
        this.currentUser = JSON.parse(userData);
      }
    } catch (error) {
      console.error('Auth initialization error:', error);
    }
  }

  // Login
  async login(email: string, password: string, firebaseToken?: string): Promise<AuthResponse> {
    try {
      const response = await apiService.login({
        email,
        password,
        firebaseToken,
      });

      if (response.data.success) {
        const { user, token } = response.data.data;
        
        // Store data
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token),
          AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user)),
        ]);

        this.currentUser = user;
        this.token = token;

        return response.data;
      }

      throw new Error(response.data.error || 'Login failed');
    } catch (error: any) {
      throw new Error(error.message || 'Login failed');
    }
  }

  // Register
  async register(userData: any): Promise<AuthResponse> {
    try {
      const response = await apiService.register(userData);

      if (response.data.success) {
        const { user, token } = response.data.data;
        
        // Store data
        await Promise.all([
          AsyncStorage.setItem(STORAGE_KEYS.AUTH_TOKEN, token),
          AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user)),
        ]);

        this.currentUser = user;
        this.token = token;

        return response.data;
      }

      throw new Error(response.data.error || 'Registration failed');
    } catch (error: any) {
      throw new Error(error.message || 'Registration failed');
    }
  }

  // Logout
  async logout(): Promise<void> {
    try {
      await apiService.logout();
    } catch (error) {
      console.error('Logout API error:', error);
    } finally {
      // Clear storage regardless of API call
      await AsyncStorage.multiRemove([
        STORAGE_KEYS.AUTH_TOKEN,
        STORAGE_KEYS.USER_DATA,
      ]);
      
      this.currentUser = null;
      this.token = null;
    }
  }

  // Get current user
  getCurrentUser(): User | null {
    return this.currentUser;
  }

  // Get token
  getToken(): string | null {
    return this.token;
  }

  // Check if authenticated
  isAuthenticated(): boolean {
    return !!this.token && !!this.currentUser;
  }

  // Update user data
  async updateUser(user: User): Promise<void> {
    this.currentUser = user;
    await AsyncStorage.setItem(STORAGE_KEYS.USER_DATA, JSON.stringify(user));
  }

  // Validate token
  async validateToken(): Promise<boolean> {
    try {
      if (!this.token) return false;

      const response = await apiService.getProfile();
      return response.data.success;
    } catch (error) {
      return false;
    }
  }

  // Forgot password
  async forgotPassword(email: string): Promise<void> {
    try {
      const response = await apiService.forgotPassword({ email });
      if (!response.data.success) {
        throw new Error(response.data.error);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to send reset email');
    }
  }

  // Reset password
  async resetPassword(token: string, newPassword: string): Promise<void> {
    try {
      const response = await apiService.resetPassword({ token, newPassword });
      if (!response.data.success) {
        throw new Error(response.data.error);
      }
    } catch (error: any) {
      throw new Error(error.message || 'Failed to reset password');
    }
  }
}

export const authService = new AuthService();