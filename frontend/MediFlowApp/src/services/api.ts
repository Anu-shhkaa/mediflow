import axios from 'axios';
import { API_CONFIG, STORAGE_KEYS } from '../config/constants';
import AsyncStorage from '@react-native-async-storage/async-storage';

const api = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use(
  async (config) => {
    const token = await AsyncStorage.getItem(STORAGE_KEYS.AUTH_TOKEN);
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// API methods
export const apiService = {
  // Health check
  health: () => api.get('/health'),
  
  // Auth
  login: (data: { email: string; password: string; firebaseToken?: string }) =>
    api.post('/auth/login', data),
  
  
  register: (userData: any) => 
    api.post('/auth/register', userData),
  logout: () =>
    api.post('/auth/logout'),
  
  getProfile: () =>
    api.get('/auth/profile'),
  
  forgotPassword: (data: { email: string }) =>
    api.post('/auth/forgot-password', data),
  
  resetPassword: (data: { token: string; newPassword: string }) =>
    api.post('/auth/reset-password', data),
  
  
  // Prescriptions
  uploadPrescription: (data: any) => 
    api.post('/prescriptions/upload', data),
  
  // Medications
  getMedications: () => 
    api.get('/medications'),
  
  addMedication: (data: any) => 
    api.post('/medications', data),
  
  updateMedication: (id: string, data: any) => 
    api.put(`/medications/${id}`, data),
  
  deleteMedication: (id: string) => 
    api.delete(`/medications/${id}`),
  
  // AI
  askQuestion: (question: string) =>
    api.post('/ai/ask', { question }),

  analyzePrescription: (imageData?: any) =>
    api.post('/ai/analyze', { imageData }),
};

export default api;