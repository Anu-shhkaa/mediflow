import React, { createContext, useState, useEffect, ReactNode } from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';

interface User {
  id: string;
  name: string;
  email: string;
  phone: string;
  age?: number;
  language: string;
  emergencyContact?: {
    name: string;
    phone: string;
  };
}

interface AuthContextType {
  user: User | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (userData: any) => Promise<void>;
  logout: () => Promise<void>;
  updateUser: (userData: Partial<User>) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType | undefined>(undefined);

interface AuthProviderProps {
  children: ReactNode;
}

export const AuthProvider: React.FC<AuthProviderProps> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      // Mock user for testing - replace with AsyncStorage later
      const mockUser: User = {
        id: '1',
        name: 'Test User',
        email: 'test@example.com',
        phone: '1234567890',
        language: 'en',
      };
      setUser(mockUser);
    } catch (error) {
      console.error('Failed to load user:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const login = async (email: string, password: string) => {
    try {
      setIsLoading(true);
      // For testing, simulate API call
      console.log('Attempting login:', email);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      // Mock response - REPLACE WITH ACTUAL API CALL LATER
      const mockUser: User = {
        id: '1',
        name: email.split('@')[0], // Use email prefix as name
        email,
        phone: '1234567890',
        language: 'en',
      };
      
      // Store user data
      await AsyncStorage.setItem('user_data', JSON.stringify(mockUser));
      setUser(mockUser);
      
      console.log('Login successful');
    } catch (error: any) {
      console.error('Login error:', error);
      throw new Error(error.message || 'Login failed');
    } finally {
      setIsLoading(false);
    }
  };

  const register = async (userData: any) => {
    try {
      setIsLoading(true);
      console.log('Attempting registration:', userData);
      
      // Simulate network delay
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // Mock response
      const mockUser: User = {
        id: '2',
        name: `${userData.firstName} ${userData.lastName}`,
        email: userData.email,
        phone: userData.phone || '1234567890',
        language: userData.language || 'en',
      };
      
      // Store user data
      await AsyncStorage.setItem('user_data', JSON.stringify(mockUser));
      setUser(mockUser);
      
      console.log('Registration successful');
    } catch (error: any) {
      console.error('Registration error:', error);
      throw new Error(error.message || 'Registration failed');
    } finally {
      setIsLoading(false);
    }
  };

  const logout = async () => {
    try {
      setIsLoading(true);
      console.log('Logging out...');
      
      // Clear stored data
      await AsyncStorage.removeItem('user_data');
      setUser(null);
      
      console.log('Logout successful');
    } catch (error) {
      console.error('Logout error:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const updateUser = async (userData: Partial<User>) => {
    try {
      setIsLoading(true);
      
      if (!user) {
        throw new Error('No user logged in');
      }
      
      const updatedUser = { ...user, ...userData };
      await AsyncStorage.setItem('user_data', JSON.stringify(updatedUser));
      setUser(updatedUser);
      
      console.log('User updated successfully');
    } catch (error: any) {
      console.error('Update error:', error);
      throw new Error(error.message || 'Update failed');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: !!user,
        isLoading,
        login,
        register,
        logout,
        updateUser,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};